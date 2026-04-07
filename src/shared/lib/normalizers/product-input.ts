/**
 * Product Input Normalizer
 *
 * Single source of truth untuk normalisasi input produk sebelum validasi.
 * Dipakai di:
 *  - Server Action boundary (product-admin-actions.ts) — wajib
 *  - Client pre-submit (opsional, defense-in-depth)
 *
 * ⛔ JANGAN duplikasi logic normalisasi di tempat lain.
 *    Semua normalisasi produk HARUS melewati file ini.
 */

import { logger } from "@/shared/lib/logger";

// ── Sentinel yang dipakai UI layer ──
const UI_SENTINEL_NONE = "__NONE__";

/**
 * Normalisasi nullable string ID dari client.
 * Menangani semua variasi "kosong" yang bisa datang dari form/network:
 *  - "" (empty string)
 *  - "   " (whitespace only)
 *  - "__NONE__" (UI sentinel dari Radix Select)
 *  - null / undefined
 *
 * @returns string ID yang valid, atau undefined (= null di DB)
 */
export function normalizeOptionalId(value: unknown, fieldName?: string): string | undefined {
  if (value == null) return undefined;
  if (typeof value !== "string") return undefined;

  const trimmed = value.trim();

  if (!trimmed || trimmed === UI_SENTINEL_NONE) {
    // Observability: log saat sentinel/empty terdeteksi di boundary
    if (value === UI_SENTINEL_NONE) {
      logger.debug("normalize", "SENTINEL_STRIPPED", {
        field: fieldName ?? "unknown",
        originalValue: UI_SENTINEL_NONE,
      });
    } else if (value !== "" && value !== undefined) {
      // Whitespace-only atau unusual empty — worth logging
      logger.debug("normalize", "EMPTY_VALUE_STRIPPED", {
        field: fieldName ?? "unknown",
        originalLength: value.length,
      });
    }
    return undefined;
  }

  return trimmed;
}

/**
 * Normalisasi seluruh input produk sebelum Zod parse.
 * Saat ini menangani curatorId, tapi bisa diperluas
 * untuk field nullable lain di masa depan.
 */
export function normalizeProductInput(input: unknown): unknown {
  if (typeof input !== "object" || input === null) return input;

  const raw = input as Record<string, unknown>;

  return {
    ...raw,
    curatorId: normalizeOptionalId(raw.curatorId, "curatorId"),
  };
}
