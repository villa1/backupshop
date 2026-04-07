"use server";

import { requireAdmin } from "@/shared/lib/auth/auth-helpers";
import { getPageContentForAdmin, updatePageContent } from "@/shared/lib/data/page-content";
import { getSectionSchema, PAGE_REGISTRY, type PageKey } from "@/shared/lib/schemas/page-registry";
import { stripDefaults } from "@/shared/lib/schemas/strip-defaults";
import { updatePageSectionSchema } from "@/shared/lib/validations/page-content";
import { invalidate } from "@/shared/lib/cache-debug";
import { pageContentTag } from "@/shared/lib/cache-tags";

/**
 * Fetch page content for admin editor (uncached — always fresh).
 */
export async function fetchPageContentForAdmin(pageKey: string) {
  await requireAdmin();

  const page = PAGE_REGISTRY[pageKey as PageKey];
  if (!page) return { success: false as const, error: "Page tidak ditemukan" };

  const result = await getPageContentForAdmin(page.dbKey);
  return {
    success: true as const,
    content: (result?.content ?? {}) as Record<string, unknown>,
    updatedAt: result?.updatedAt?.toISOString() ?? null,
  };
}

/**
 * Update a single section within a page's content.
 *
 * Write-path validation (Phase 5 + 5.1 hardening):
 *   1. Empty payload guard — reject {} and null
 *   2. Safe JSON.parse + object type guard
 *   3. Envelope validation — pageKey, sectionKey, data structure
 *   4. Section schema resolution from registry
 *   5. stripDefaults(schema) — removes all .default() wrappers recursively
 *   6. Validate against write schema (no defaults = all fields required)
 *   7. Optimistic lock check via expectedUpdatedAt (concurrency safety)
 *   8. Only validated output is written to DB
 *
 * Invariant: No invalid, partial, default-injected, or stale-overwrite data
 * can reach the page_contents table through this action.
 */
export async function updatePageSection(formData: FormData) {
  const admin = await requireAdmin();

  const pageKey = formData.get("pageKey") as string;
  const sectionKey = formData.get("sectionKey") as string;
  const rawData = formData.get("data") as string;
  const rawExpectedUpdatedAt = formData.get("expectedUpdatedAt") as string | null;

  // ── 0. Payload size guard ──────────────────────────────
  // Prevent oversized JSON from hitting Prisma/MySQL (memory + parse cost).
  // Uses Buffer.byteLength for accurate UTF-8 measurement (emoji = 4 bytes, not 1).
  const MAX_PAYLOAD_BYTES = 100_000; // 100KB — generous for CMS section data
  if (rawData) {
    const payloadBytes = Buffer.byteLength(rawData, "utf8");
    if (payloadBytes > MAX_PAYLOAD_BYTES) {
      return {
        success: false,
        error: `Payload terlalu besar (${Math.round(payloadBytes / 1024)}KB). Maksimum: ${MAX_PAYLOAD_BYTES / 1000}KB.`,
      };
    }
  }

  // ── 1. Reject null/empty raw data ──────────────────────
  // Prevent JSON.parse("{}") from generating a "valid" object via Zod defaults.
  if (!rawData || rawData.trim() === "" || rawData.trim() === "{}") {
    return {
      success: false,
      error: "Data section tidak boleh kosong. Kirim data lengkap, bukan object kosong.",
    };
  }

  // ── 2. Parse JSON safely ──────────────────────────────
  let parsedJson: unknown;
  try {
    parsedJson = JSON.parse(rawData);
  } catch {
    return {
      success: false,
      error: "Format JSON tidak valid. Periksa kembali data yang dikirim.",
    };
  }

  // ── 2b. Ensure parsed value is a plain object ─────────
  // Reject strings ("hello"), numbers (123), arrays ([1,2]), null, etc.
  // CMS section data MUST be a plain object.
  if (typeof parsedJson !== "object" || parsedJson === null || Array.isArray(parsedJson)) {
    return {
      success: false,
      error: "Data harus berupa object JSON, bukan string, array, atau null.",
    };
  }
  const parsedData = parsedJson as Record<string, unknown>;

  // ── 3. Validate envelope (pageKey, sectionKey, data structure) ──
  const envelope = updatePageSectionSchema.safeParse({
    pageKey,
    sectionKey,
    data: parsedData,
  });

  if (!envelope.success) {
    return { success: false, error: envelope.error.issues[0].message };
  }

  // ── 4. Resolve page from registry ─────────────────────
  const page = PAGE_REGISTRY[pageKey as PageKey];
  if (!page) {
    return { success: false, error: `Page "${pageKey}" tidak ditemukan di registry.` };
  }

  // ── 5. Find section-specific schema ───────────────────
  const sectionSchema = getSectionSchema(pageKey, sectionKey);
  if (!sectionSchema) {
    return {
      success: false,
      error: `Section "${sectionKey}" tidak ditemukan di page "${pageKey}". Periksa section key.`,
    };
  }

  // ── 6. Strict write validation (no defaults allowed) ──
  // Strip all .default() wrappers recursively so every field that had a
  // default now becomes REQUIRED. This prevents:
  //   - Partial updates from injecting defaults into nested objects
  //   - Array-level defaults (e.g., items.default([]))
  //   - Deep nested defaults within array items
  const writeSchema = stripDefaults(sectionSchema);
  const sectionParsed = writeSchema.safeParse(envelope.data.data);
  if (!sectionParsed.success) {
    const issues = sectionParsed.error.issues
      .map((i) => `[${i.path.join(".")}] ${i.message}`)
      .join("; ");
    return {
      success: false,
      error: `Validasi write section "${sectionKey}" gagal: ${issues}`,
    };
  }

  // ── 7. Write validated data to DB with optimistic lock ──
  // Only sectionParsed.data (Zod-validated output) reaches the database.
  // Raw admin input is never written directly.
  // expectedUpdatedAt enables concurrency conflict detection.
  const validatedData = sectionParsed.data as Record<string, unknown>;
  const expectedUpdatedAt = rawExpectedUpdatedAt
    ? new Date(rawExpectedUpdatedAt)
    : null;

  let writeResult;
  try {
    writeResult = await updatePageContent(
      page.dbKey,
      sectionKey,
      validatedData,
      expectedUpdatedAt,
      page.version,
      admin.id ?? null
    );
  } catch (err) {
    // Handle optimistic lock conflict
    if (err instanceof Error && err.message.startsWith("CONFLICT:")) {
      return {
        success: false,
        error: err.message,
      };
    }
    throw err; // Re-throw unexpected errors
  }

  // ── 8. Bust cache — surgical per-page invalidation only ──
  // Only invalidate the affected page's cache, not all pages.
  invalidate(pageContentTag(page.dbKey), "updatePageSection");

  // Return new updatedAt so editor can track the latest version
  return {
    success: true,
    updatedAt: writeResult.updatedAt.toISOString(),
  };
}

/**
 * Rollback a section to a previous state from audit history.
 *
 * IMPORTANT: This goes through the FULL write pipeline (guards + audit)
 * so the rollback itself is also audited. Never use raw SQL — it bypasses
 * validation, versioning, and creates an unaudited gap.
 *
 * Flow: fetch history snapshot → write via updatePageContent → new audit entry created
 */
export async function rollbackPageSection(
  historyId: string,
  expectedUpdatedAt: string | null
) {
  const admin = await requireAdmin();

  // 1. Fetch the history snapshot
  const { getPageContentHistoryById } = await import("@/shared/lib/data/page-content");
  const snapshot = await getPageContentHistoryById(historyId);

  if (!snapshot) {
    return { success: false, error: "History record tidak ditemukan." };
  }

  // 2. Resolve page from registry
  const page = PAGE_REGISTRY[snapshot.pageKey as PageKey];
  if (!page) {
    return { success: false, error: `Page "${snapshot.pageKey}" tidak ditemukan di registry.` };
  }

  // 3. Validate section exists in registry
  const sectionSchema = getSectionSchema(snapshot.pageKey, snapshot.sectionKey);
  if (!sectionSchema) {
    return {
      success: false,
      error: `Section "${snapshot.sectionKey}" tidak ditemukan di page "${snapshot.pageKey}".`,
    };
  }

  // 4. Validate snapshot data against current schema (it might be outdated)
  const snapshotData = snapshot.content as Record<string, unknown>;
  const writeSchema = stripDefaults(sectionSchema);
  const parsed = writeSchema.safeParse(snapshotData);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `[${i.path.join(".")}] ${i.message}`).join("; ");
    return {
      success: false,
      error: `Snapshot tidak compatible dengan schema terbaru: ${issues}. ` +
        `Rollback manual mungkin diperlukan.`,
    };
  }

  // 5. Write through the DAL (creates new audit entry for the rollback itself)
  const lockToken = expectedUpdatedAt ? new Date(expectedUpdatedAt) : null;

  let writeResult;
  try {
    writeResult = await updatePageContent(
      page.dbKey,
      snapshot.sectionKey,
      parsed.data as Record<string, unknown>,
      lockToken,
      page.version,
      admin.id ?? null
    );
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("CONFLICT:")) {
      return { success: false, error: err.message };
    }
    throw err;
  }

  invalidate(pageContentTag(page.dbKey), "rollbackPageSection");

  return {
    success: true,
    updatedAt: writeResult.updatedAt.toISOString(),
    message: `Section "${snapshot.sectionKey}" berhasil di-rollback ke snapshot ${snapshot.createdAt.toISOString()}.`,
  };
}
