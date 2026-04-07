import { z } from "zod";

// ══════════════════════════════════════
// Category Validation Schemas
// ══════════════════════════════════════

export const categoryFormSchema = z.object({
  name: z.string().min(1, "Nama kategori wajib diisi").max(100, "Maksimal 100 karakter"),
  description: z.string().max(500, "Maksimal 500 karakter").optional().default(""),
  sortOrder: z.coerce.number().int().min(0, "Urutan tidak boleh negatif").default(0),
});

export type CategoryFormInput = z.infer<typeof categoryFormSchema>;

export const categoryUpdateSchema = categoryFormSchema.partial();
export type CategoryUpdateInput = z.infer<typeof categoryUpdateSchema>;

/** Schema for bulk sort order update */
export const categoryReorderSchema = z.array(
  z.object({
    id: z.string().min(1),
    sortOrder: z.number().int().min(0),
  })
);

export type CategoryReorderInput = z.infer<typeof categoryReorderSchema>;
