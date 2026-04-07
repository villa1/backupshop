"use server";

import { requireAdmin } from "@/shared/lib/auth/auth-helpers";
import {
    createCouponInDb,
    updateCouponInDb,
    deleteCouponInDb,
} from "@/shared/lib/data/coupons";
import {
    couponAdminCreateSchema,
    couponAdminUpdateSchema,
} from "@/shared/lib/validations/coupon";
import { invalidate } from "@/shared/lib/cache-debug";
import { CACHE_TAGS } from "@/shared/lib/cache-tags";
import { Prisma } from "@prisma/client";
import { logger } from "@/shared/lib/logger";

// ══════════════════════════════════════
// Coupon Admin Server Actions
// ══════════════════════════════════════
// Bridge: CouponManager (Client) → Server Action → DAL → Prisma → MySQL
//
// Pattern follows: staff-actions.ts, review-admin-actions.ts
// All mutations: requireAdmin() → Zod parse → DAL call → cache invalidation

type ActionResult =
    | { success: true; data?: { id: string; code: string } }
    | { success: false; error: string };

/** Create a new coupon */
export async function createCouponAction(
    data: Record<string, unknown>
): Promise<ActionResult> {
    await requireAdmin();

    const parsed = couponAdminCreateSchema.safeParse(data);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message };
    }

    try {
        const result = await createCouponInDb(parsed.data);
        invalidate(CACHE_TAGS.COUPONS, "createCouponAction");
        return { success: true, data: result };
    } catch (error) {
        // P2002 = unique constraint (duplicate code)
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            return { success: false, error: `Kode kupon "${parsed.data.code}" sudah digunakan` };
        }
        logger.error("coupon", "CREATE_FAILED", { error: error instanceof Error ? error.message : "Unknown" });
        return { success: false, error: "Gagal membuat kupon" };
    }
}

/** Update an existing coupon */
export async function updateCouponAction(
    data: Record<string, unknown>
): Promise<ActionResult> {
    await requireAdmin();

    const parsed = couponAdminUpdateSchema.safeParse(data);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message };
    }

    const { id, ...updateData } = parsed.data;

    try {
        const result = await updateCouponInDb(id, updateData);
        if (!result) {
            return { success: false, error: "Kupon tidak ditemukan" };
        }
        invalidate(CACHE_TAGS.COUPONS, "updateCouponAction");
        return { success: true, data: result };
    } catch (error) {
        if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
            return { success: false, error: "Kode kupon sudah digunakan oleh kupon lain" };
        }
        logger.error("coupon", "UPDATE_FAILED", { error: error instanceof Error ? error.message : "Unknown" });
        return { success: false, error: "Gagal mengupdate kupon" };
    }
}

/** Delete a coupon */
export async function deleteCouponAction(id: string): Promise<ActionResult> {
    await requireAdmin();

    if (!id || typeof id !== "string") {
        return { success: false, error: "ID kupon tidak valid" };
    }

    const result = await deleteCouponInDb(id);
    if (!result) {
        return { success: false, error: "Kupon tidak ditemukan" };
    }

    invalidate(CACHE_TAGS.COUPONS, "deleteCouponAction");
    return { success: true };
}
