import { z } from "zod";

// ══════════════════════════════════════════════════════════════
// Admin Article Schemas — Phase 5
// ══════════════════════════════════════════════════════════════
// Zod validation for admin article operations.
// Reuses same field constraints as writer schemas where applicable.

const ZONE_VALUES = ["mengenal", "memilih", "merawat", "menggunakan", "tren"] as const;

/**
 * Admin update article — partial fields + required article ID.
 * Admin can update any article (no ownership check needed at schema level).
 */
export const adminUpdateArticleSchema = z.object({
    articleId: z.string().min(1, "Article ID wajib"),
    title: z.string().min(3, "Judul minimal 3 karakter").max(300).optional(),
    subtitle: z.string().min(10, "Subtitle minimal 10 karakter").optional(),
    content: z.string().min(50, "Konten minimal 50 karakter").optional(),
    category: z.string().min(1).max(100).optional(),
    zone: z.enum(ZONE_VALUES).nullable().optional(),
    slug: z.string().min(3).max(200).optional(),
    heroImage: z.string().url("URL gambar tidak valid").optional(),
    heroImageAlt: z.string().min(5, "Alt text minimal 5 karakter").max(300).optional(),
    mobileSpecimenImage: z.string().url().nullable().optional(),
    mobileSpecimenLabel: z.string().max(200).nullable().optional(),
    specs: z.unknown().optional(),
    isPublished: z.boolean().optional(),
    isFeatured: z.boolean().optional(),
    sortOrder: z.number().int().min(0).optional(),
    publishedAt: z.coerce.date().nullable().optional(),
    // Concurrency guard
    expectedUpdatedAt: z.string().optional(),
});

export type AdminUpdateArticleInput = z.infer<typeof adminUpdateArticleSchema>;

/**
 * Admin bulk action — array of article IDs.
 */
export const adminBulkActionSchema = z.object({
    ids: z.array(z.string().min(1)).min(1, "Pilih minimal 1 artikel").max(100, "Maksimal 100 artikel"),
});

export type AdminBulkActionInput = z.infer<typeof adminBulkActionSchema>;

/**
 * Admin article list filter options.
 */
export const adminArticleFilterSchema = z.object({
    status: z.enum(["published", "draft", "all"]).optional().default("all"),
    authorProfileId: z.string().optional(),
    zone: z.string().optional(),
});

export type AdminArticleFilterInput = z.infer<typeof adminArticleFilterSchema>;
