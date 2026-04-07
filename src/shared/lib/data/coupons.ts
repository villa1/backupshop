import "server-only";
import { prisma, type TransactionClient } from "@/shared/lib/prisma";
import { serializeCoupon } from "@/shared/lib/serializers/prisma-serializers";

// ══════════════════════════════════════
// Coupon Data Access Layer
// ══════════════════════════════════════
// Replaces mock-coupons.ts validateCoupon logic with real DB queries.

/** Validate a coupon code against the database */
export async function validateCouponInDb(code: string, orderAmount: number) {
  const coupon = await prisma.coupon.findUnique({
    where: { code },
    select: {
      id: true,
      code: true,
      description: true,
      type: true,
      value: true,
      minOrderAmount: true,
      maxDiscount: true,
      usageCount: true,
      usageLimit: true,
      isActive: true,
      validUntil: true,
    },
  });

  if (!coupon) return { valid: false as const, error: "Kode kupon tidak ditemukan" };
  if (!coupon.isActive) return { valid: false as const, error: "Kupon sudah tidak aktif" };
  if (new Date() > coupon.validUntil)
    return { valid: false as const, error: "Kupon sudah kedaluwarsa" };
  if (coupon.usageLimit > 0 && coupon.usageCount >= coupon.usageLimit) {
    return { valid: false as const, error: "Kupon sudah mencapai batas penggunaan" };
  }
  if (orderAmount < Number(coupon.minOrderAmount)) {
    return {
      valid: false as const,
      error: `Minimal belanja Rp ${Number(coupon.minOrderAmount).toLocaleString("id-ID")}`,
    };
  }

  // Calculate discount
  let discount = 0;
  const couponValue = Number(coupon.value);
  if (coupon.type === "percentage") {
    discount = Math.round((orderAmount * couponValue) / 100);
    if (coupon.maxDiscount && discount > Number(coupon.maxDiscount)) {
      discount = Number(coupon.maxDiscount);
    }
  } else if (coupon.type === "fixed") {
    discount = couponValue;
  }
  // free_shipping: discount stays 0, caller handles shipping logic

  return {
    valid: true as const,
    coupon: {
      code: coupon.code,
      description: coupon.description,
      type: coupon.type,
      value: couponValue,
      discount,
    },
  };
}

/**
 * Claim a coupon inside an existing transaction: atomic increment + ledger write.
 * This MUST be called inside a $transaction block (e.g., createOrderInDb).
 *
 * Returns { success: true, couponId } if claimed, { success: false } if limit/expiry/inactive.
 */
export async function claimCouponInTransaction(
  tx: TransactionClient,
  code: string,
  orderId: string,
  userId: string,
  discountAmount: number
): Promise<{ success: true; couponId: string } | { success: false }> {
  // Step 1: Resolve couponId FIRST (safe read — no mutation yet)
  // This eliminates the micro-race window of needing SELECT after UPDATE.
  const coupon = await tx.coupon.findUnique({
    where: { code },
    select: { id: true },
  });

  if (!coupon) return { success: false };

  // Step 2: Atomic increment with DB-level guard (using id, not code)
  // Uses known coupon.id — no ambiguity, no second lookup needed.
  const affected: number = await tx.$executeRaw`
    UPDATE coupons
    SET usageCount = usageCount + 1
    WHERE id = ${coupon.id}
    AND isActive = true
    AND validUntil > NOW()
    AND (usageLimit = 0 OR usageCount < usageLimit)
  `;

  if (affected === 0) return { success: false };

  // Step 3: Write immutable redemption ledger entry
  // @@unique([couponId, orderId]) makes this idempotent at DB level
  await tx.couponRedemption.create({
    data: {
      couponId: coupon.id,
      orderId,
      userId,
      discount: discountAmount,
    },
  });

  return { success: true, couponId: coupon.id };
}

/**
 * Standalone wrapper — for use OUTSIDE a transaction context.
 * @deprecated Prefer claimCouponInTransaction inside createOrderInDb.
 */
export async function incrementCouponUsage(code: string): Promise<boolean> {
  const affected: number = await prisma.$executeRaw`
    UPDATE coupons
    SET usageCount = usageCount + 1
    WHERE code = ${code}
    AND isActive = true
    AND validUntil > NOW()
    AND (usageLimit = 0 OR usageCount < usageLimit)
  `;
  return affected > 0;
}

/** Admin: list all coupons */
export async function getAllCoupons() {
  const coupons = await prisma.coupon.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      code: true,
      description: true,
      type: true,
      value: true,
      minOrderAmount: true,
      maxDiscount: true,
      usageCount: true,
      usageLimit: true,
      isActive: true,
      validUntil: true,
    },
  });
  return coupons.map(serializeCoupon);
}

/** Admin: toggle coupon isActive status — Rule #2: all Prisma calls in /lib/data/ */
export async function toggleCouponActiveInDb(id: string) {
  const coupon = await prisma.coupon.findUnique({
    where: { id },
    select: { isActive: true },
  });
  if (!coupon) return null;

  await prisma.coupon.update({
    where: { id },
    data: { isActive: !coupon.isActive },
  });

  return { toggled: true };
}

/** Admin: create new coupon — returns created record or throws on duplicate code */
export async function createCouponInDb(data: {
  code: string;
  description: string;
  type: string;
  value: number;
  minOrder: number;
  maxDiscount: number | null;
  usageLimit: number;
  expiresAt: string;
}) {
  return prisma.coupon.create({
    data: {
      code: data.code,
      description: data.description || data.code,
      type: data.type,
      value: data.value,
      minOrderAmount: data.minOrder,
      maxDiscount: data.maxDiscount,
      usageLimit: data.usageLimit,
      isActive: true,
      validUntil: new Date(data.expiresAt),
    },
    select: { id: true, code: true },
  });
}

/** Admin: update existing coupon — returns null if not found */
export async function updateCouponInDb(
  id: string,
  data: {
    code?: string;
    description?: string;
    type?: string;
    value?: number;
    minOrder?: number;
    maxDiscount?: number | null;
    usageLimit?: number;
    expiresAt?: string;
  }
) {
  const existing = await prisma.coupon.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) return null;

  return prisma.coupon.update({
    where: { id },
    data: {
      ...(data.code !== undefined && { code: data.code }),
      ...(data.description !== undefined && { description: data.description }),
      ...(data.type !== undefined && { type: data.type }),
      ...(data.value !== undefined && { value: data.value }),
      ...(data.minOrder !== undefined && { minOrderAmount: data.minOrder }),
      ...(data.maxDiscount !== undefined && { maxDiscount: data.maxDiscount }),
      ...(data.usageLimit !== undefined && { usageLimit: data.usageLimit }),
      ...(data.expiresAt !== undefined && { validUntil: new Date(data.expiresAt) }),
    },
    select: { id: true, code: true },
  });
}

/** Admin: delete coupon — returns null if not found */
export async function deleteCouponInDb(id: string) {
  const existing = await prisma.coupon.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!existing) return null;

  await prisma.coupon.delete({ where: { id } });
  return { deleted: true };
}

