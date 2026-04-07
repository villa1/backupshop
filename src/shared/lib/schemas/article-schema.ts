import { z } from "zod";

// ══════════════════════════════════════════════════════════════
// Article Validation Schemas — Zod
// ══════════════════════════════════════════════════════════════
// Used by: writer-actions.ts (server-side) + WriterArticleForm.tsx (client-side)
// Revision: Zone enforced as const enum (type-safe, no typos)
//           ReadTime auto-calculated (not user input)
//           Author auto-resolved from StaffProfile (not editable)

// ── Zone Enum (Application-Layer Type Safety) ──
// DB stores as String for migration safety, but app enforces valid values.

export const ARTICLE_ZONES = [
    "mengenal",
    "memilih",
    "merawat",
    "menggunakan",
    "tren",
] as const;

export type ArticleZone = (typeof ARTICLE_ZONES)[number];

export const ZONE_LABELS: Record<ArticleZone, string> = {
    mengenal: "Mengenal — Identifikasi & taksonomi",
    memilih: "Memilih — Seleksi & investasi",
    merawat: "Merawat — Perawatan & propagasi",
    menggunakan: "Menggunakan — Interior & landscape",
    tren: "Tren — Market report & koleksi",
};

// ── Category Constants ──

export const ARTICLE_CATEGORIES = [
    "Identifikasi Spesies",
    "Panduan Perawatan",
    "Market Intelligence",
    "Regulasi & Sertifikasi",
    "Teknik Propagasi",
    "Tren & Koleksi",
] as const;

export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

// ── Spec Item Schema ──

export const specItemSchema = z.object({
    icon: z.string().min(1, "Icon wajib diisi"),
    label: z.string().min(1, "Label wajib diisi"),
    value: z.string().min(1, "Value wajib diisi"),
});

export type SpecItem = z.infer<typeof specItemSchema>;

// ── Create Article Schema ──

export const createArticleSchema = z.object({
    title: z
        .string()
        .min(5, "Judul minimal 5 karakter")
        .max(300, "Judul maksimal 300 karakter"),
    slug: z
        .string()
        .min(3, "Slug minimal 3 karakter")
        .regex(/^[a-z0-9-]+$/, "Slug hanya boleh huruf kecil, angka, dan strip"),
    subtitle: z
        .string()
        .min(10, "Subtitle minimal 10 karakter"),
    content: z
        .string()
        .min(100, "Konten minimal 100 karakter"),
    category: z.string().min(1, "Pilih kategori"),
    zone: z
        .enum(["mengenal", "memilih", "merawat", "menggunakan", "tren"])
        .nullable()
        .optional(),
    heroImage: z
        .string()
        .min(1, "URL hero image wajib diisi"),
    heroImageAlt: z
        .string()
        .min(1, "Alt text wajib diisi")
        .max(300, "Alt text maksimal 300 karakter"),
    mobileSpecimenImage: z.string().optional().nullable(),
    mobileSpecimenLabel: z.string().optional().nullable(),
    specs: z
        .array(specItemSchema)
        .min(1, "Minimal 1 spesifikasi"),
    isPublished: z.boolean().default(false),
    isFeatured: z.boolean().default(false),
    sortOrder: z.number().int().min(0).default(0),
});

export type CreateArticleInput = z.infer<typeof createArticleSchema>;

// ── Update Article Schema ──
// Same as create but all fields optional (partial update).
// Slug is IMMUTABLE after publish — enforced at server action layer.

export const updateArticleSchema = createArticleSchema.partial().extend({
    id: z.string().min(1, "Article ID wajib"),
    /** ISO timestamp from when the form was loaded — used for concurrency detection */
    expectedUpdatedAt: z.string().optional(),
});

export type UpdateArticleInput = z.infer<typeof updateArticleSchema>;
