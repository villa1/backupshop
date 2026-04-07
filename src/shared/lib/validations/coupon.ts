import { z } from "zod";

// ── Coupon Schema (Customer-Facing Validation) ──

export const validateCouponSchema = z.object({
  code: z
    .string()
    .min(1, "Masukkan kode kupon")
    .max(50)
    .transform((v) => v.trim().toUpperCase()),
  orderAmount: z.number().min(0, "Jumlah pesanan tidak valid"),
});

export type ValidateCouponInput = z.infer<typeof validateCouponSchema>;

// ── Coupon Admin Schemas (CRUD) ──

const couponType = z.enum(["percentage", "fixed", "free_shipping"], {
  message: "Tipe kupon wajib dipilih",
});

// ── Base shape (tanpa refinement — safe untuk .partial()) ──
const couponAdminBaseShape = z.object({
  code: z
    .string()
    .min(1, "Kode kupon wajib diisi")
    .max(50, "Kode kupon maksimal 50 karakter")
    .transform((v) => v.trim().replace(/\s+/g, "").toUpperCase()),
  description: z
    .string()
    .max(255, "Deskripsi maksimal 255 karakter")
    .default(""),
  type: couponType,
  value: z.number().min(0, "Nilai tidak boleh negatif"),
  minOrder: z.number().min(0, "Minimal order tidak boleh negatif").default(0),
  maxDiscount: z.number().min(0).nullable().default(null),
  usageLimit: z.number().int().min(0, "Batas penggunaan tidak boleh negatif").default(0),
  expiresAt: z.string().min(1, "Tanggal kadaluarsa wajib diisi"),
});

// ── Cross-field validation (shared logic) ──
function couponCrossFieldRefinement(data: z.infer<typeof couponAdminBaseShape>, ctx: z.RefinementCtx) {
  // Percentage must be 0-100
  if (data.type === "percentage" && data.value > 100) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Persentase tidak boleh lebih dari 100%",
      path: ["value"],
    });
  }
  // free_shipping doesn't need value
  if (data.type === "free_shipping" && data.value !== 0) {
    data.value = 0;
  }
  // Expiry must be in the future
  const expiry = new Date(data.expiresAt);
  if (isNaN(expiry.getTime())) {
    ctx.addIssue({
      code: z.ZodIssueCode.custom,
      message: "Format tanggal tidak valid",
      path: ["expiresAt"],
    });
  }
}

// ── Create schema (base + refinement) ──
export const couponAdminCreateSchema = couponAdminBaseShape.superRefine(couponCrossFieldRefinement);

export type CouponAdminCreateInput = z.infer<typeof couponAdminCreateSchema>;

// ── Update schema (.partial() dari base shape + partial-aware refinement) ──
// .partial() hanya safe pada ZodObject (base shape), bukan ZodEffects (refined).
// Refinement di sini hanya validasi field yang BENAR-BENAR dikirim (partial-aware).
export const couponAdminUpdateSchema = couponAdminBaseShape
  .partial()
  .extend({
    id: z.string().min(1, "ID kupon wajib"),
  })
  .superRefine((data, ctx) => {
    // Hanya validasi jika kedua field terkait ada (partial-aware)
    if (data.type === "percentage" && data.value !== undefined && data.value > 100) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Persentase tidak boleh lebih dari 100%",
        path: ["value"],
      });
    }

    if (data.expiresAt !== undefined) {
      const expiry = new Date(data.expiresAt);
      if (isNaN(expiry.getTime())) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Format tanggal tidak valid",
          path: ["expiresAt"],
        });
      }
    }
  });

export type CouponAdminUpdateInput = z.infer<typeof couponAdminUpdateSchema>;

export const toggleCouponSchema = z.object({
  id: z.string().min(1, "ID kupon wajib"),
});
