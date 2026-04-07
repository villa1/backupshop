"use server";

import { requireWriter } from "@/shared/lib/auth/auth-helpers";
import { generateUniqueSlug } from "@/shared/lib/utils/slug-utils";
import { createArticleSchema, updateArticleSchema } from "@/shared/lib/schemas/article-schema";
import {
  resolveStaffProfile,
  getWriterArticles,
  getWriterArticle,
  getWriterStats,
  slugExists,
  getUserAccountData,
  getStaffProfileDetail,
} from "@/shared/lib/data/writer-data";
import { dalCreateArticle, dalUpdateArticle, dalDeleteArticle } from "@/shared/lib/data/article-write";
import { logger } from "@/shared/lib/logger";

// ══════════════════════════════════════════════════════════════
// Writer Server Actions — Article CRUD
// ══════════════════════════════════════════════════════════════
// Bridge: Writer Dashboard → Server Action → DAL → Prisma → MySQL
//
// SECURITY:
//   Layer 3: requireWriter() on every action
//   Layer 4: Ownership filter (authorProfileId = user.id) on mutations
//   Layer 5: Sanitization enforced at DAL boundary (article-write.ts)
//
// REVISIONS (Senior Architect):
//   #1 Slug: Immutable after publish
//   #2 Zone: Enforced via Zod enum (application layer)
//   #3 Author: Auto-snapshot from StaffProfile.shortName (not editable)
//   #4 ReadTime: Auto-calculated at DAL layer
//   #5 Sanitization: Enforced at DAL layer (not action layer)
// ══════════════════════════════════════════════════════════════

type ActionResult = {
  success: boolean;
  error?: string;
  data?: Record<string, unknown>;
  /** Returned when slug update was blocked because article is published */
  slugLocked?: boolean;
};

// ── Fetch Writer Articles (Scoped) ──

export async function fetchWriterArticles() {
  const user = await requireWriter();
  return getWriterArticles(user.id!);
}

// ── Fetch Single Article for Edit ──

export async function fetchWriterArticle(articleId: string) {
  const user = await requireWriter();
  return getWriterArticle(articleId, user.id!);
}

// ── Fetch Writer Stats (Scoped) ──

export async function fetchWriterStats() {
  const user = await requireWriter();
  const stats = await getWriterStats(user.id!);
  const profile = await resolveStaffProfile(user.id!);

  return {
    ...stats,
    authorName: profile?.shortName ?? user.name ?? "Writer",
    hasStaffProfile: profile !== null,
  };
}

// ── Resolve Staff Profile (for form pre-check) ──

export async function fetchStaffProfile() {
  const user = await requireWriter();
  const profile = await resolveStaffProfile(user.id!);

  if (!profile) {
    return {
      exists: false as const,
      message: "Profil staf belum tersedia. Silakan hubungi admin untuk membuat profil staf Anda.",
    };
  }

  return {
    exists: true as const,
    profile,
  };
}

// ── Fetch Writer Profile View (aggregated view-model for profile tab) ──
// Auth boundary only — data queries delegated to DAL (writer-data.ts).
// Phase 4: DAL functions get 'use cache', this action stays unchanged.

export async function fetchWriterProfileView() {
  const user = await requireWriter();

  const [account, staff] = await Promise.all([
    getUserAccountData(user.id!),
    getStaffProfileDetail(user.id!),
  ]);

  // Auth passed → user MUST exist in DB. If missing, data integrity issue.
  if (!account) {
    throw new Error(`Account data not found for authenticated user (userId=${user.id})`);
  }

  return { account, staff };
}

// ── Create Article ──

export async function createArticle(raw: unknown): Promise<ActionResult> {
  const user = await requireWriter();

  // 1. Resolve StaffProfile (FAIL-FAST)
  const profile = await resolveStaffProfile(user.id!);
  if (!profile) {
    return {
      success: false,
      error: "Profil staf belum tersedia. Hubungi admin untuk membuat profil staf Anda.",
    };
  }

  // 2. Validate input with Zod
  const parsed = createArticleSchema.safeParse(raw);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0];
    return {
      success: false,
      error: firstError?.message ?? "Data tidak valid",
    };
  }

  const input = parsed.data;

  // 3. ZONE REQUIRED ON PUBLISH (Fix B)
  if (input.isPublished && !input.zone) {
    return {
      success: false,
      error: "Zone wajib dipilih sebelum publish. Artikel tanpa zone tidak muncul di Knowledge Hub.",
    };
  }

  // 4. Generate unique slug (REVISION #1: slug generated at create time)
  const slug = await generateUniqueSlug(input.slug || input.title, slugExists);

  // 5. Write via DAL (sanitization + readTime enforced at DAL boundary)
  try {
    const article = await dalCreateArticle({
      slug,
      title: input.title,
      subtitle: input.subtitle,
      content: input.content,
      category: input.category,
      zone: input.zone ?? null,
      // REVISION #3: Author auto-snapshot from StaffProfile
      author: profile.shortName,
      authorProfileId: profile.id,
      heroImage: input.heroImage,
      heroImageAlt: input.heroImageAlt,
      mobileSpecimenImage: input.mobileSpecimenImage ?? null,
      mobileSpecimenLabel: input.mobileSpecimenLabel ?? null,
      specs: input.specs,
      isPublished: input.isPublished,
      isFeatured: input.isFeatured,
      publishedAt: input.isPublished ? new Date() : null,
      sortOrder: input.sortOrder,
    });

    return {
      success: true,
      data: { id: article.id, slug: article.slug },
    };
  } catch (err: unknown) {
    // Handle unique constraint violation (slug collision race condition)
    if (
      err &&
      typeof err === "object" &&
      "code" in err &&
      (err as { code: string }).code === "P2002"
    ) {
      return {
        success: false,
        error: "Slug sudah digunakan. Coba ubah judul atau slug artikel.",
      };
    }
    logger.error("writer", "CREATE_ARTICLE_FAILED", { error: err instanceof Error ? err.message : "Unknown" });
    return { success: false, error: "Gagal membuat artikel. Silakan coba lagi." };
  }
}

// ── Update Article ──

export async function updateArticle(raw: unknown): Promise<ActionResult> {
  const user = await requireWriter();

  // 1. Validate input
  const parsed = updateArticleSchema.safeParse(raw);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0];
    return {
      success: false,
      error: firstError?.message ?? "Data tidak valid",
    };
  }

  const { id, expectedUpdatedAt, ...input } = parsed.data;

  // 2. Ownership check (Layer 4)
  const existing = await getWriterArticle(id, user.id!);
  if (!existing) {
    return {
      success: false,
      error: "Artikel tidak ditemukan atau Anda tidak memiliki akses.",
    };
  }

  // 2b. Concurrency guard (Fix E: optimistic locking via updatedAt)
  if (expectedUpdatedAt && existing.updatedAt) {
    const expectedTs = new Date(expectedUpdatedAt).getTime();
    const actualTs = new Date(existing.updatedAt).getTime();
    if (expectedTs !== actualTs) {
      return {
        success: false,
        error: "Artikel sudah diubah oleh pengguna lain. Muat ulang halaman dan coba lagi.",
      };
    }
  }

  // 3. ZONE REQUIRED ON PUBLISH (Fix B)
  //    Check both: already published OR transitioning to published
  const willBePublished = input.isPublished ?? existing.isPublished;
  const effectiveZone = input.zone !== undefined ? input.zone : existing.zone;
  if (willBePublished && !effectiveZone) {
    return {
      success: false,
      error: "Zone wajib dipilih sebelum publish. Artikel tanpa zone tidak muncul di Knowledge Hub.",
    };
  }

  // 4. REVISION #1: Slug IMMUTABLE after publish (Fix A — no silent fail)
  let slugLocked = false;
  const slugUpdate: Record<string, unknown> = {};
  if (input.slug && input.slug !== existing.slug) {
    if (existing.isPublished) {
      // Slug is locked — return explicit flag so UI can notify writer
      slugLocked = true;
    } else {
      // Draft slug can change — verify uniqueness
      const taken = await slugExists(input.slug);
      if (taken && input.slug !== existing.slug) {
        return {
          success: false,
          error: "Slug sudah digunakan oleh artikel lain.",
        };
      }
      slugUpdate.slug = input.slug;
    }
  }

  // 5. Build update data (sanitization + readTime handled by DAL)
  const updateData: Record<string, unknown> = { ...slugUpdate };

  if (input.title !== undefined) updateData.title = input.title;
  if (input.subtitle !== undefined) updateData.subtitle = input.subtitle;
  if (input.content !== undefined) updateData.content = input.content;
  if (input.category !== undefined) updateData.category = input.category;
  if (input.zone !== undefined) updateData.zone = input.zone ?? null;
  if (input.heroImage !== undefined) updateData.heroImage = input.heroImage;
  if (input.heroImageAlt !== undefined) updateData.heroImageAlt = input.heroImageAlt;
  if (input.mobileSpecimenImage !== undefined) updateData.mobileSpecimenImage = input.mobileSpecimenImage ?? null;
  if (input.mobileSpecimenLabel !== undefined) updateData.mobileSpecimenLabel = input.mobileSpecimenLabel ?? null;
  if (input.specs !== undefined) updateData.specs = input.specs;
  if (input.isPublished !== undefined) updateData.isPublished = input.isPublished;
  if (input.isFeatured !== undefined) updateData.isFeatured = input.isFeatured;
  if (input.sortOrder !== undefined) updateData.sortOrder = input.sortOrder;

  // Handle publish transition: set publishedAt on first publish
  if (input.isPublished && !existing.publishedAt) {
    updateData.publishedAt = new Date();
  }

  try {
    await dalUpdateArticle(id, updateData);

    return { success: true, slugLocked };
  } catch (err) {
    logger.error("writer", "UPDATE_ARTICLE_FAILED", { error: err instanceof Error ? err.message : "Unknown" });
    return { success: false, error: "Gagal menyimpan perubahan." };
  }
}

// ── Delete Article ──

export async function deleteArticle(articleId: string): Promise<ActionResult> {
  const user = await requireWriter();

  // Ownership check
  const existing = await getWriterArticle(articleId, user.id!);
  if (!existing) {
    return {
      success: false,
      error: "Artikel tidak ditemukan atau Anda tidak memiliki akses.",
    };
  }

  try {
    await dalDeleteArticle(articleId);
    return { success: true };
  } catch (err) {
    logger.error("writer", "DELETE_ARTICLE_FAILED", { error: err instanceof Error ? err.message : "Unknown" });
    return { success: false, error: "Gagal menghapus artikel." };
  }
}

// ── Toggle Publish Status (quick action) ──

export async function toggleArticlePublished(articleId: string): Promise<ActionResult> {
  const user = await requireWriter();

  // Ownership check
  const existing = await getWriterArticle(articleId, user.id!);
  if (!existing) {
    return {
      success: false,
      error: "Artikel tidak ditemukan atau Anda tidak memiliki akses.",
    };
  }

  const newPublished = !existing.isPublished;

  const updateData: Record<string, unknown> = {
    isPublished: newPublished,
  };

  // Set publishedAt on first publish
  if (newPublished && !existing.publishedAt) {
    updateData.publishedAt = new Date();
  }

  try {
    await dalUpdateArticle(articleId, updateData);
    return { success: true };
  } catch (err) {
    logger.error("writer", "TOGGLE_PUBLISH_FAILED", { error: err instanceof Error ? err.message : "Unknown" });
    return { success: false, error: "Gagal mengubah status publikasi." };
  }
}

// ── Check Slug Availability (for form UX) ──

export async function checkSlugAvailable(
  slug: string,
  excludeId?: string,
): Promise<{ available: boolean }> {
  await requireWriter();

  // Use DAL's slugExists — if no article with this slug, it's available
  const taken = await slugExists(slug);
  if (!taken) return { available: true };

  // If slug is taken but it's the article being edited, it's still available
  if (excludeId) {
    const { getArticleIdBySlug } = await import("@/shared/lib/data/writer-data");
    const existingId = await getArticleIdBySlug(slug);
    if (existingId === excludeId) return { available: true };
  }

  return { available: false };
}
