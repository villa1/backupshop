import "server-only";
import { prisma } from "@/shared/lib/prisma";
import { logger } from "@/shared/lib/logger";

// ══════════════════════════════════════
// Payment Data Access Layer
// ══════════════════════════════════════

// Re-export from shared constants (single source of truth for the 24h window)
import { ORDER_EXPIRY_MS, isOrderExpired } from "@/shared/lib/constants/checkout";
export { ORDER_EXPIRY_MS, isOrderExpired };

/**
 * Upload payment proof for an order.
 * Validates: ownership, pending status, not expired (24h), and no existing proof.
 * Uses atomic WHERE paymentProof IS NULL to prevent double-upload race.
 */
export async function uploadPaymentProof(orderId: string, userId: string, proofUrl: string) {
  // Verify ownership + status + check existing proof
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId, status: "pending" },
    select: { id: true, createdAt: true, paymentProof: true },
  });

  if (!order) return null;

  // Reject if payment window has closed
  if (isOrderExpired(order.createdAt)) {
    return null;
  }

  // Guard: reject if proof already submitted (pre-check)
  if (order.paymentProof) {
    return null;
  }

  // Atomic: only update if paymentProof is still NULL (race-safe)
  const affected = await prisma.order.updateMany({
    where: { id: orderId, paymentProof: null },
    data: { paymentProof: proofUrl },
  });

  // If no rows affected, another request already set the proof
  if (affected.count === 0) return null;

  // Add timeline entry
  await prisma.orderTimeline.create({
    data: {
      orderId,
      status: "pending",
      note: "Bukti pembayaran diupload",
    },
  });

  return { id: orderId };
}

/**
 * Admin: Get orders awaiting payment confirmation.
 * Returns orders that have a paymentProof but are still "pending".
 */
export async function getOrdersAwaitingPayment() {
  return prisma.order.findMany({
    where: {
      status: "pending",
      paymentProof: { not: null },
    },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      orderNumber: true,
      total: true,
      paymentMethod: true,
      paymentProof: true,
      createdAt: true,
      user: { select: { name: true, email: true } },
    },
  });
}

/**
 * Admin: Confirm payment — move order from pending to processing.
 * Uses atomic updateMany (WHERE status=pending AND proof exists) to prevent
 * double-approve race when two admins click at the same time.
 */
export async function confirmPayment(orderId: string, adminEmail: string) {
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({
      where: {
        id: orderId,
        status: "pending",
        paymentProof: { not: null },
      },
      data: { status: "processing" },
    });

    // Race guard: another admin already processed this order
    if (count === 0) return null;

    await tx.orderTimeline.create({
      data: {
        orderId,
        status: "processing",
        note: `Pembayaran diverifikasi oleh admin (${adminEmail})`,
      },
    });

    // Structured log
    logger.info("payment", "PAYMENT_CONFIRMED", {
      orderId,
      adminEmail,
    });

    return { id: orderId };
  });
}

/**
 * Admin: Reject payment — clear proof so buyer can re-upload.
 * Uses atomic updateMany to prevent two admins from processing simultaneously.
 * Status stays "pending" — only the proof is cleared.
 */
export async function rejectPayment(orderId: string, reason: string, adminEmail: string) {
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({
      where: {
        id: orderId,
        status: "pending",
        paymentProof: { not: null },
      },
      data: { paymentProof: null },
    });

    // Race guard: another admin already processed this
    if (count === 0) return null;

    await tx.orderTimeline.create({
      data: {
        orderId,
        status: "pending",
        note: `Bukti pembayaran ditolak: ${reason} (oleh ${adminEmail})`,
      },
    });

    // Structured log
    logger.info("payment", "PAYMENT_REJECTED", {
      orderId,
      adminEmail,
      reason,
    });

    return { id: orderId };
  });
}
