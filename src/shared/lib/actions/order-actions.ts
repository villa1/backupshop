"use server";
import { getCurrentUser } from "@/shared/lib/auth/auth-helpers";
import {
  createOrderInDb,
  getOrdersByUser,
  getOrderDetail as getOrderDetailFromDb,
  InsufficientStockError,
  CouponClaimError,
} from "@/shared/lib/data/orders";
import { prisma } from "@/shared/lib/prisma";
import { getAddressesByUser } from "@/shared/lib/data/addresses";
import { getCartItemsForCheckout, clearCart } from "@/shared/lib/data/cart";
import { createOrderSchema } from "@/shared/lib/validations/order";
import { sendOrderConfirmationEmail } from "@/shared/lib/email/send";
import { isOrderExpired } from "@/shared/lib/constants/checkout";
import { logger } from "@/shared/lib/logger";
import { rateLimit } from "@/shared/lib/rate-limit";
import type { ActionState } from "./types";

// Rate limiter: max 3 checkout attempts per user per 10 minutes
const checkoutLimiter = rateLimit("checkout", {
  maxAttempts: 3,
  windowMs: 10 * 60 * 1000, // 10 minutes
});

// ── MUTATIONS ──

/**
 * Create an order from the user's DB cart.
 * SERVER-SIDE TRUTH: items and prices come from DB, never from client.
 * Clears the DB cart after successful order creation.
 */
export async function createOrder(data: {
  addressId: string;
  paymentMethod: string;
  shippingMethod?: string;
  shippingCost?: number;
  note?: string;
  notes?: string;
  couponCode?: string;
  discount?: number;
  idempotencyKey?: string; // Client-generated UUID — prevents duplicate orders
}): Promise<
  ActionState<{ orderId: string; orderNumber: string }> & { orderId?: string; orderNumber?: string }
> {
  const user = await getCurrentUser();
  if (!user) return { success: false, error: "Anda harus login terlebih dahulu" };

  // ── RATE LIMIT: Prevent checkout spam ──
  const rateLimitResult = checkoutLimiter.check(user.id!);
  if (!rateLimitResult.success) {
    logger.warn("rate-limit", "CHECKOUT_THROTTLED", { userId: user.id });
    return { success: false, error: "Terlalu banyak percobaan. Silakan coba lagi nanti." };
  }

  const parsed = createOrderSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0].message };
  }

  // ── Payment method whitelist validation ──
  const validMethods = ["bca", "mandiri", "bni"];
  if (!validMethods.includes(parsed.data.paymentMethod)) {
    return { success: false, error: "Metode pembayaran tidak valid" };
  }

  try {
    // Get address for snapshot
    const addresses = await getAddressesByUser(user.id!);
    const selectedAddress = addresses.find((a) => a.id === parsed.data.addressId);
    if (!selectedAddress) return { success: false, error: "Alamat tidak ditemukan" };

    // ── IDEMPOTENCY: Key-based deduplication (Stripe pattern) ──
    // Client sends a UUID that represents one logical checkout intention.
    // Same key + same user = return existing order (idempotent).
    // Falls back to 30s time-window if no key provided (backward compat).
    if (parsed.data.idempotencyKey) {
      const existingByKey = await prisma.order.findUnique({
        where: {
          userId_idempotencyKey: {
            userId: user.id!,
            idempotencyKey: parsed.data.idempotencyKey,
          },
        },
        select: { id: true, orderNumber: true, createdAt: true },
      });
      // Only honor idempotency key if order is less than 24h old
      // Older keys are treated as expired — allows fresh checkout
      if (existingByKey && existingByKey.createdAt > new Date(Date.now() - 24 * 60 * 60 * 1000)) {
        const result = { orderId: existingByKey.id, orderNumber: existingByKey.orderNumber };
        return { success: true, data: result, ...result };
      }
    } else {
      // Fallback: time-window dedup for clients without idempotency key
      const recentOrder = await prisma.order.findFirst({
        where: {
          userId: user.id!,
          createdAt: { gte: new Date(Date.now() - 30_000) },
          paymentMethod: parsed.data.paymentMethod,
        },
        orderBy: { createdAt: "desc" },
        select: { id: true, orderNumber: true },
      });
      if (recentOrder) {
        const result = { orderId: recentOrder.id, orderNumber: recentOrder.orderNumber };
        return { success: true, data: result, ...result };
      }
    }

    // ── SERVER-SIDE CART TRUTH ──
    // Read items from DB cart — NEVER trust client-supplied prices
    const cartData = await getCartItemsForCheckout(user.id!);
    if (!cartData || cartData.length === 0) {
      return { success: false, error: "Keranjang kosong" };
    }

    // Filter: active products with stock, cap quantity at stock
    const items = cartData
      .filter((item) => item.product.isActive && item.product.stock > 0)
      .map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        sku: item.product.sku ?? undefined,
        quantity: Math.min(item.quantity, item.product.stock),
        unitPrice: Number(item.product.price),
        image: item.product.images[0]?.url ?? undefined,
      }));

    if (items.length === 0) {
      return { success: false, error: "Tidak ada produk yang tersedia di keranjang" };
    }

    const subtotal = items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);
    const discount = parsed.data.discount || 0;
    const shippingCost = parsed.data.shippingCost || 0;
    const total = subtotal - discount + shippingCost;

    // NOTE: Coupon enforcement is now inside createOrderInDb's $transaction.
    // This ensures coupon claim + order creation + stock decrement are all atomic.
    // If coupon claim fails, entire transaction rolls back.

    const order = await createOrderInDb({
      userId: user.id!,
      addressSnapshot: selectedAddress as any,
      items,
      subtotal,
      discount,
      shippingCost,
      total,
      paymentMethod: parsed.data.paymentMethod,
      notes: parsed.data.notes || parsed.data.note,
      couponCode: parsed.data.couponCode,
      idempotencyKey: parsed.data.idempotencyKey,
    });

    // Clear the DB cart after successful order
    await clearCart(user.id!);

    // ── Structured Log: ORDER_CREATED ──
    logger.info("order", "ORDER_CREATED", {
      orderId: order.id,
      orderNumber: order.orderNumber,
      userId: user.id,
      total,
      itemCount: items.length,
      paymentMethod: parsed.data.paymentMethod,
    });

    // Fire-and-forget: send order confirmation email
    // Email failure must NOT block order response
    if (user.email) {
      sendOrderConfirmationEmail({
        to: user.email,
        customerName: user.name || "Customer",
        orderNumber: order.orderNumber,
        items: items.map((i) => ({
          productName: i.productName,
          quantity: i.quantity,
          unitPrice: i.unitPrice,
        })),
        subtotal,
        shippingCost,
        discount,
        total,
        paymentMethod: parsed.data.paymentMethod,
      }).catch(() => {
        /* logged inside sendOrderConfirmationEmail */
      });
    }

    const result = { orderId: order.id, orderNumber: order.orderNumber };
    return { success: true, data: result, ...result };
  } catch (error) {
    // Surface stock errors with product-specific messages
    if (error instanceof InsufficientStockError) {
      // ── Structured Log: STOCK_FAILED ──
      logger.error("order", "STOCK_FAILED", {
        userId: user.id,
        message: error.message,
      });
      return { success: false, error: error.message };
    }
    // Surface coupon claim errors (limit reached, expired, inactive)
    if (error instanceof CouponClaimError) {
      logger.error("coupon", "CLAIM_FAILED", {
        userId: user.id,
        couponCode: error.couponCode,
      });
      return { success: false, error: error.message };
    }
    logger.error("order", "ORDER_ERROR", {
      userId: user.id,
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return { success: false, error: "Gagal membuat pesanan. Silakan coba lagi." };
  }
}

// ── READS ──

export async function getOrders() {
  const user = await getCurrentUser();
  if (!user) return [];

  const orders = await getOrdersByUser(user.id!);
  return orders.map((order) => {
    // Read-time consistency: if cron hasn't run yet, UI still shows correct state
    const expired = order.status === "pending" && isOrderExpired(order.createdAt);
    const effectiveStatus = expired ? "expired" : order.status;

    return {
      id: order.id,
      orderNumber: order.orderNumber,
      status: effectiveStatus,
      paymentStatus: order.paymentProof ? "paid" : "unpaid",
      paymentMethod: order.paymentMethod,
      paymentProof: order.paymentProof,
      trackingNumber: order.trackingNumber ?? null,
      shippingMethod: order.paymentMethod,
      totalAmount: Number(order.total),
      createdAt: order.createdAt.toISOString(),
      items: order.items.map((item) => ({
        id: item.id,
        plantName: item.productName,
        quantity: item.quantity,
        price: Number(item.unitPrice),
        image: item.image,
      })),
    };
  });
}

export async function getOrderDetail(id: string) {
  if (!id) return null;
  const user = await getCurrentUser();
  if (!user) return null;

  const order = await getOrderDetailFromDb(id, user.id!);
  if (!order) return null;

  // Read-time consistency: expired orders show correct state even if cron hasn't run
  const expired = order.status === "pending" && isOrderExpired(order.createdAt);
  const effectiveStatus = expired ? "expired" : order.status;

  // Align field names to match OrderDetailContent interface exactly.
  // Action layer is the adapter between DAL shape and UI shape.
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: effectiveStatus,
    paymentStatus: order.paymentProof ? "paid" : "pending",
    paymentMethod: order.paymentMethod,
    paymentProof: order.paymentProof,
    shippingMethod: order.paymentMethod,
    totalAmount: Number(order.total),
    subtotal: Number(order.subtotal),
    discount: Number(order.discount),
    shippingCost: Number(order.shippingCost),
    createdAt: order.createdAt.toISOString(),
    notes: order.notes,
    couponCode: order.couponCode,
    trackingCourier: order.trackingCourier,
    trackingNumber: order.trackingNumber,
    // Rename: DAL "addressSnapshot" → UI "address"
    address: order.addressSnapshot as OrderDetailAddress | null,
    // Rename: DAL item fields → UI item fields
    items: order.items.map((item) => ({
      id: item.id,
      plantId: null as string | null,
      plantName: item.productName,
      plantImage: item.image,
      quantity: item.quantity,
      unitPrice: Number(item.unitPrice),
      subtotal: Number(item.unitPrice) * item.quantity,
    })),
    // Rename: DAL "timeline" → UI "statusHistory"
    statusHistory: order.timeline.map((t, i) => ({
      id: `timeline-${i}`,
      status: t.status,
      notes: t.note,
      createdAt: t.createdAt.toISOString(),
    })),
  };
}

// Type for address snapshot (matches OrderDetailContent interface)
type OrderDetailAddress = {
  label: string;
  recipientName: string;
  phone: string;
  addressLine1: string;
  addressLine2: string | null;
  city: string;
  province: string;
  postalCode: string;
};
