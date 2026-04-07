import "server-only";
import { prisma } from "@/shared/lib/prisma";
import type { Prisma } from "@prisma/client";
import { claimCouponInTransaction } from "@/shared/lib/data/coupons";
import { ORDER_EXPIRY_MS } from "@/shared/lib/constants/checkout";
import { serializeOrder, serializeOrderDetail } from "@/shared/lib/serializers/prisma-serializers";

// ══════════════════════════════════════
// Order Data Access Layer
// ══════════════════════════════════════
// Rule #5:  $transaction for multi-step writes.
// Rule #3:  Explicit select on all queries.
// Rule #9:  Decimal for money fields (handled by Prisma schema).
//
// ⚠️ NEXT.JS 16 GOVERNANCE — DO NOT CACHE:
//   This domain is USER-SCOPED (requires getCurrentUser → cookies()).
//   MUST remain fully dynamic — DO NOT add 'use cache' or cacheTag() here.
//   Caching user-specific data risks cross-user data leakage.
//   Order status changes frequently — caching would cause stale UX.

/** Thrown when stock is insufficient during order creation. */
export class InsufficientStockError extends Error {
  constructor(
    public readonly productName: string,
    public readonly available: number,
    public readonly requested: number
  ) {
    super(`Stok "${productName}" tidak mencukupi (tersisa ${available}, diminta ${requested})`);
    this.name = "InsufficientStockError";
  }
}

/** Thrown when coupon claim fails inside order transaction. */
export class CouponClaimError extends Error {
  constructor(public readonly couponCode: string) {
    super(`Kupon "${couponCode}" tidak valid, sudah kedaluwarsa, atau sudah mencapai batas penggunaan`);
    this.name = "CouponClaimError";
  }
}

// ── WRITES ──

/** Create order atomically — Rule #5: $transaction */
export async function createOrderInDb(data: {
  userId: string;
  addressSnapshot: Prisma.InputJsonValue;
  items: Array<{
    productId: string;
    productName: string;
    sku?: string;
    quantity: number;
    unitPrice: number;
    image?: string;
  }>;
  subtotal: number;
  discount?: number;
  shippingCost?: number;
  total: number;
  paymentMethod?: string;
  notes?: string;
  couponCode?: string;
  idempotencyKey?: string;
}) {
  const orderNumber = `ORD-${Date.now()}`;

  return prisma.$transaction(async (tx) => {
    // ── STEP 1: Verify stock with ROW-LEVEL LOCK (SELECT FOR UPDATE) ──
    // DEADLOCK PREVENTION: Sort items by productId before locking.
    // Without sorting, two concurrent orders could deadlock:
    //   Order A: lock product-1 → product-2
    //   Order B: lock product-2 → product-1  ← DEADLOCK
    // Sorted ordering ensures ALL transactions acquire locks in the same
    // sequence, making circular wait (deadlock) impossible.
    const sortedItems = [...data.items].sort((a, b) =>
      a.productId.localeCompare(b.productId)
    );

    for (const item of sortedItems) {
      const products: Array<{ stock: number; name: string }> = await tx.$queryRaw`
        SELECT stock, name FROM products WHERE id = ${item.productId} FOR UPDATE
      `;
      const product = products[0];
      if (!product || product.stock < item.quantity) {
        throw new InsufficientStockError(
          product?.name ?? item.productName,
          product?.stock ?? 0,
          item.quantity
        );
      }
    }

    // ── STEP 2: Create order + items + timeline ──
    const order = await tx.order.create({
      data: {
        orderNumber,
        userId: data.userId,
        addressSnapshot: data.addressSnapshot,
        subtotal: data.subtotal,
        discount: data.discount ?? 0,
        shippingCost: data.shippingCost ?? 0,
        total: data.total,
        paymentMethod: data.paymentMethod,
        notes: data.notes,
        couponCode: data.couponCode,
        idempotencyKey: data.idempotencyKey,
        items: {
          create: data.items.map((item) => ({
            productId: item.productId,
            productName: item.productName,
            sku: item.sku,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            image: item.image,
          })),
        },
        timeline: {
          create: {
            status: "pending",
            note: "Pesanan dibuat",
          },
        },
      },
      select: { id: true, orderNumber: true },
    });

    // ── STEP 3: Atomic conditional stock decrement ──
    // Uses raw SQL with WHERE stock >= qty to guarantee no overselling.
    // If affected rows = 0, the stock was modified between step 1 and 3
    // (ultra-rare but possible under high concurrency).
    for (const item of data.items) {
      const affected = await tx.$executeRaw`
        UPDATE products
        SET stock = stock - ${item.quantity}
        WHERE id = ${item.productId}
        AND stock >= ${item.quantity}
      `;
      if (affected === 0) {
        throw new InsufficientStockError(item.productName, 0, item.quantity);
      }
    }

    // ── STEP 4: Claim coupon inside transaction (if used) ──
    // This runs AFTER order creation because we need order.id for the ledger FK.
    // If claim fails (limit/expiry), entire transaction rolls back (no orphan order).
    if (data.couponCode) {
      const claim = await claimCouponInTransaction(
        tx,
        data.couponCode,
        order.id,
        data.userId,
        data.discount ?? 0
      );
      if (!claim.success) {
        throw new CouponClaimError(data.couponCode);
      }
    }

    return order;
  });
}

// ── READS ──

/** Get orders for a user (list view) */
export async function getOrdersByUser(userId: string) {
  const orders = await prisma.order.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      total: true,
      createdAt: true,
      paymentMethod: true,
      paymentProof: true,
      trackingNumber: true,
      items: {
        select: {
          id: true,
          productName: true,
          quantity: true,
          unitPrice: true,
          image: true,
        },
      },
    },
  });
  return orders.map(serializeOrder);
}

/** Get single order detail with full relations */
export async function getOrderDetail(orderId: string, userId: string) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      subtotal: true,
      discount: true,
      shippingCost: true,
      total: true,
      addressSnapshot: true,
      paymentMethod: true,
      paymentProof: true,
      notes: true,
      couponCode: true,
      trackingCourier: true,
      trackingNumber: true,
      trackingLastUpdate: true,
      createdAt: true,
      items: {
        select: {
          id: true,
          productName: true,
          sku: true,
          quantity: true,
          unitPrice: true,
          image: true,
        },
      },
      timeline: {
        select: { status: true, note: true, createdAt: true },
        orderBy: { createdAt: "asc" },
      },
    },
  });
  return order ? serializeOrderDetail(order) : null;
}

/** Admin: Get all orders */
export async function getAdminOrders(opts?: { status?: string; take?: number }) {
  const orders = await prisma.order.findMany({
    where: opts?.status ? { status: opts.status } : undefined,
    take: opts?.take ?? 50,
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      orderNumber: true,
      status: true,
      total: true,
      createdAt: true,
      paymentMethod: true,
      user: { select: { name: true, email: true } },
      items: { select: { productName: true, quantity: true } },
    },
  });
  return orders.map(serializeOrder);
}

/** Admin: Update order status with timeline entry.
 *  ATOMIC GUARD: Uses WHERE status=fromStatus to prevent race conditions.
 *  If another admin changed the status concurrently, count===0 → reject.
 *
 *  On cancellation: atomically restores stock for all order items.
 *  Only restores stock if the order was in a pre-fulfillment state
 *  (pending/paid/processing) — shipped/delivered orders should not restore.
 *
 *  @returns { updated: true } on success, { updated: false, reason: string } on conflict */
export async function updateOrderStatus(
  orderId: string,
  fromStatus: string,
  toStatus: string,
  note?: string,
  changedBy?: string,
) {
  // Stock-restoring statuses: only cancel unfulfilled orders
  const RESTORABLE_STATUSES = ["pending", "paid", "processing"];

  if (toStatus === "cancelled") {
    // Need order items for potential stock restoration
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        status: true,
        orderNumber: true,
        items: { select: { productId: true, quantity: true } },
      },
    });

    if (!order) return { updated: false, reason: "Order not found" };

    // Verify status hasn't changed since we read it (race condition guard)
    if (order.status !== fromStatus) {
      return { updated: false, reason: "Status sudah berubah oleh proses lain" };
    }

    // Atomic cancellation with stock restoration (if pre-fulfillment)
    if (RESTORABLE_STATUSES.includes(order.status)) {
      return prisma.$transaction(async (tx) => {
        // Atomic WHERE status guard — prevents double-update
        const { count } = await tx.order.updateMany({
          where: { id: orderId, status: fromStatus },
          data: { status: toStatus },
        });

        if (count === 0) {
          return { updated: false, reason: "Status sudah berubah oleh proses lain" };
        }

        // Timeline entry with full audit trail
        await tx.orderTimeline.create({
          data: { orderId, fromStatus, status: toStatus, note, changedBy },
        });

        // Restore stock for each item (atomic increment)
        for (const item of order.items) {
          await tx.$executeRaw`
            UPDATE products
            SET stock = stock + ${item.quantity}
            WHERE id = ${item.productId}
          `;
        }

        // Outbox event (same transaction — guaranteed delivery)
        await tx.orderEventOutbox.create({
          data: {
            idempotencyKey: `${orderId}:${fromStatus}:${toStatus}`,
            orderId,
            eventType: toStatus,
            payload: { fromStatus, toStatus, changedBy, orderNumber: order.orderNumber },
          },
        });

        return { updated: true };
      });
    }
  }

  // ── Non-cancellation status changes (no stock impact) ──
  // Uses atomic updateMany with WHERE status guard
  return prisma.$transaction(async (tx) => {
    const { count } = await tx.order.updateMany({
      where: { id: orderId, status: fromStatus },
      data: { status: toStatus },
    });

    if (count === 0) {
      return { updated: false, reason: "Status sudah berubah oleh proses lain" };
    }

    await tx.orderTimeline.create({
      data: { orderId, fromStatus, status: toStatus, note, changedBy },
    });

    // Outbox event (same transaction — guaranteed delivery)
    const orderRecord = await tx.order.findUnique({
      where: { id: orderId },
      select: { orderNumber: true },
    });

    await tx.orderEventOutbox.create({
      data: {
        idempotencyKey: `${orderId}:${fromStatus}:${toStatus}`,
        orderId,
        eventType: toStatus,
        payload: { fromStatus, toStatus, changedBy, orderNumber: orderRecord?.orderNumber },
      },
    });

    return { updated: true };
  });
}

/**
 * Check if user has purchased a specific product.
 * Returns true only if there is a delivered order containing this product.
 * Used as authorization gate for reviews and review photo uploads.
 */
export async function hasUserPurchasedProduct(userId: string, productId: string): Promise<boolean> {
  const order = await prisma.order.findFirst({
    where: {
      userId,
      status: "delivered",
      items: {
        some: { productId },
      },
    },
    select: { id: true },
  });
  return order !== null;
}

/**
 * Auto-cancel expired orders and restore stock.
 * Designed to be called by a cron job / scheduled task.
 * Finds all pending orders older than ORDER_EXPIRY_MS (24h),
 * cancels them, and atomically restores stock for each item.
 *
 * @returns Number of orders cancelled.
 */
export async function cancelExpiredOrders(): Promise<number> {
  const cutoff = new Date(Date.now() - ORDER_EXPIRY_MS);

  const expiredOrders = await prisma.order.findMany({
    where: {
      status: "pending",
      createdAt: { lt: cutoff },
    },
    select: {
      id: true,
      items: { select: { productId: true, quantity: true } },
    },
  });

  if (expiredOrders.length === 0) return 0;

  // Process each order in its own transaction to avoid
  // one failure blocking all cancellations.
  let cancelled = 0;
  for (const order of expiredOrders) {
    try {
      await prisma.$transaction(async (tx) => {
        const { count } = await tx.order.updateMany({
          where: { id: order.id, status: "pending" },
          data: { status: "cancelled" },
        });

        // ── Idempotency Check ──
        // Jika count === 0, berarti order sudah di-cancel oleh cron/proses lain (race condition),
        // atau statusnya sudah berubah. Kita HENTIKAN proses ini agar stock tidak di-restore 2x.
        if (count === 0) return;

        await tx.orderTimeline.create({
          data: {
            orderId: order.id,
            fromStatus: "pending",
            status: "cancelled",
            note: "Otomatis dibatalkan: batas waktu pembayaran 24 jam terlewat",
            changedBy: "system:cron",
          },
        });
        for (const item of order.items) {
          await tx.$executeRaw`
            UPDATE products
            SET stock = stock + ${item.quantity}
            WHERE id = ${item.productId}
          `;
        }
      });
      cancelled++;
    } catch (err) {
      console.error(`Failed to cancel expired order ${order.id}:`, err);
    }
  }

  return cancelled;
}
