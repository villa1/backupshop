"use server";

import {
  getAdminDashboardStats,
  getTopProducts,
  getInventoryList,
  getCustomerList,
  getAdminArticles,
  getAdminOrderDetail,
  getOrderIdByNumber,
  getOrderWithStatus,
} from "@/shared/lib/data/admin-stats";
import { getAdminOrders, updateOrderStatus } from "@/shared/lib/data/orders";
import { getAllCoupons, toggleCouponActiveInDb } from "@/shared/lib/data/coupons";
import { requireAdmin } from "@/shared/lib/auth/auth-helpers";
import { updateOrderStatusSchema, toggleCouponSchema } from "@/shared/lib/validations/admin";
import type { AdminOrderDetail } from "@/shared/lib/data/types/order";
import type { OrderStatus } from "@/shared/lib/constants/order-status";
import { ORDER_STATUS_NOTES, ORDER_STATUS_CONFIG } from "@/shared/lib/constants/order-status";
import { canTransition } from "@/shared/lib/constants/order-transitions";
import { processOutboxEvents } from "@/shared/lib/domain/outbox-worker";
import type { AdminCoupon } from "@/shared/lib/data/types/coupon";
import { productSpecsSchema } from "@/shared/lib/validations/product";
import { z } from "zod";
import type { ProductSpecs } from "@/shared/lib/data/types/product";
import { logger } from "@/shared/lib/logger";

// ══════════════════════════════════════
// Admin Server Actions
// ══════════════════════════════════════
// Bridge: "use client" Component → Server Action → DAL → Prisma → MySQL
// All return values are JSON-serializable (no Date objects, no Decimal).

// ── Dashboard Stats ──

export async function fetchDashboardStats() {
  await requireAdmin();
  return getAdminDashboardStats();
}

// ── Top Products ──

export async function fetchTopProducts() {
  await requireAdmin();
  return getTopProducts();
}

// ── Admin Orders ──

/** Returns admin order list mapped to the shape expected by StaffDashboardPage */
export async function fetchAdminOrders(opts?: { status?: string }) {
  await requireAdmin();
  const orders = await getAdminOrders(opts);
  return orders.map((o) => ({
    id: o.orderNumber,
    customer: o.user.name ?? "Tanpa Nama",
    date: o.createdAt.toISOString(),
    status: o.status as OrderStatus,
    total: Number(o.total),
    items: o.items.reduce((sum, item) => sum + item.quantity, 0),
  }));
}

// ── Inventory ──

export async function fetchInventory() {
  await requireAdmin();
  return getInventoryList();
}

// ── Customers ──

export async function fetchCustomers(opts?: { search?: string; tier?: string }) {
  await requireAdmin();
  return getCustomerList(opts);
}

// ── Articles ──

export async function fetchArticles() {
  await requireAdmin();
  return getAdminArticles();
}

// ── Order Detail (for OrderSlideOver) ──

/** Fetch order detail by orderNumber, returning AdminOrderDetail shape */
export async function fetchOrderDetail(orderNumber: string): Promise<AdminOrderDetail | null> {
  await requireAdmin();
  const orderId = await getOrderIdByNumber(orderNumber);
  if (!orderId) return null;

  const order = await getAdminOrderDetail(orderId);
  if (!order) return null;

  // Parse addressSnapshot from JSON
  const addr = order.addressSnapshot as Record<string, string> | null;

  return {
    id: order.orderNumber,
    customer: order.user.name ?? "Tanpa Nama",
    email: order.user.email,
    phone: order.user.phone ?? "",
    date: order.createdAt.toISOString(),
    status: order.status as OrderStatus,
    total: Number(order.total),
    subtotal: Number(order.subtotal),
    shippingCost: Number(order.shippingCost),
    discount: Number(order.discount),
    items: order.items.map((item) => ({
      name: item.productName,
      sku: item.sku ?? "",
      qty: item.quantity,
      price: Number(item.unitPrice),
      image: item.image ?? "/placeholder.svg",
    })),
    address: {
      recipient: addr?.recipientName ?? addr?.recipient ?? "",
      address: addr?.streetAddress ?? addr?.address ?? "",
      city: addr?.city ?? "",
      province: addr?.province ?? "",
      postal: addr?.postalCode ?? addr?.postal ?? "",
    },
    tracking: order.trackingNumber
      ? {
        courier: order.trackingCourier ?? "",
        resi: order.trackingNumber,
        lastUpdate: order.trackingLastUpdate ?? "",
      }
      : null,
    notes: order.notes ?? "",
    paymentMethod: order.paymentMethod ?? "",
    paymentProof: order.paymentProof ?? null,
    timeline: order.timeline.map((t) => ({
      status: t.status,
      date: t.createdAt.toISOString(),
      note: t.note ?? "",
    })),
  };
}

// ── Coupon Actions ──

/** Fetch all coupons mapped to AdminCoupon shape */
export async function fetchCoupons(): Promise<AdminCoupon[]> {
  await requireAdmin();
  const coupons = await getAllCoupons();
  return coupons.map((c) => ({
    id: c.id,
    code: c.code,
    type: c.type as AdminCoupon["type"],
    value: Number(c.value),
    minOrder: Number(c.minOrderAmount),
    maxDiscount: c.maxDiscount ? Number(c.maxDiscount) : null,
    usageCount: c.usageCount,
    usageLimit: c.usageLimit,
    expiresAt: c.validUntil.toISOString(),
    isActive: c.isActive,
  }));
}

/** Toggle coupon isActive status — delegates to DAL per Rule #2 */
export async function toggleCouponActive(id: string) {
  await requireAdmin();

  const parsed = toggleCouponSchema.safeParse({ id });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const result = await toggleCouponActiveInDb(parsed.data.id);
  if (!result) return { success: false, error: "Kupon tidak ditemukan" };
  return { success: true };
}

// ── Order Status Update ──

/** Update order status by orderNumber + create timeline entry.
 *  Enforces domain state machine — rejects invalid transitions.
 *  Uses atomic WHERE guard — rejects concurrent mutations. */
export async function updateAdminOrderStatus(orderNumber: string, newStatus: OrderStatus) {
  const admin = await requireAdmin();

  const parsed = updateOrderStatusSchema.safeParse({ orderNumber, newStatus });
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const order = await getOrderWithStatus(parsed.data.orderNumber);
  if (!order) return { success: false, error: "Pesanan tidak ditemukan" };

  // ── Domain State Machine Guard ──
  const currentStatus = order.status as OrderStatus;
  const targetStatus = parsed.data.newStatus as OrderStatus;

  if (!canTransition(currentStatus, targetStatus)) {
    return {
      success: false,
      error: `Transisi status tidak valid: ${ORDER_STATUS_CONFIG[currentStatus].label} → ${ORDER_STATUS_CONFIG[targetStatus].label}`,
    };
  }

  // ── Atomic Mutation with Audit Trail ──
  const result = await updateOrderStatus(
    order.id,
    currentStatus,             // fromStatus — for WHERE guard + audit
    targetStatus,              // toStatus
    ORDER_STATUS_NOTES[targetStatus],
    admin.email ?? admin.id,   // changedBy — admin accountability
  );

  if (!result || !result.updated) {
    return {
      success: false,
      error: result?.reason ?? "Status sudah berubah oleh admin lain. Silakan refresh.",
    };
  }

  // ── Process Outbox (inline convenience — cron is the safety net) ──
  // Event was already written to outbox INSIDE the transaction.
  // This just processes it immediately. If it fails, cron picks it up.
  processOutboxEvents().catch((err) =>
    logger.error("outbox", "INLINE_PROCESS_FAILED", {
      error: err instanceof Error ? err.message : String(err),
    }),
  );

  return { success: true };
}

// ── Product Form Data ──

import { getCachedCategories } from "@/shared/lib/data/categories";
import { getStaffProfiles, getProductForEdit } from "@/shared/lib/data/products";
import type { ProductEditData } from "@/shared/lib/data/types/product";

/** Load dropdown data needed by ProductForm: categories + staff profiles */
export async function fetchProductFormData() {
  await requireAdmin();
  const [categories, staffProfiles] = await Promise.all([
    getCachedCategories(),
    getStaffProfiles(),
  ]);
  return { categories, experts: staffProfiles }; // Keep 'experts' key for UI compatibility
}

/** Load a single product for editing (all fields).
 *  EXPLICIT CONTRACT MAPPING — Prisma result → ProductEditData.
 *  DOCTRINE D3: boundary must validate data shape, not trust upstream. */
export async function fetchProductForEdit(id: string): Promise<ProductEditData | null> {
  await requireAdmin();
  const product = await getProductForEdit(id);
  if (!product) return null;

  // Defensive Decimal→Number conversion with NaN guard
  const price = Number(product.price ?? 0);
  const compareAtPrice = product.compareAtPrice != null ? Number(product.compareAtPrice) : null;

  if (!Number.isFinite(price)) {
    logger.error("product", "BOUNDARY_INVALID_PRICE", {
      productId: id,
      rawValue: String(product.price),
    });
    return null; // Reject corrupt data at boundary
  }
  if (compareAtPrice !== null && !Number.isFinite(compareAtPrice)) {
    logger.error("product", "BOUNDARY_INVALID_COMPARE_PRICE", {
      productId: id,
      rawValue: String(product.compareAtPrice),
    });
    return null;
  }

  // ── Safe JSON field parsing (Phase 4 — Doctrine D3) ──
  // Don't trust DB JSON blindly. Parse with fallbacks.
  const rawSizeOptions = Array.isArray(product.sizeOptions)
    ? (product.sizeOptions as unknown[]).filter((s): s is string => typeof s === "string")
    : [];
  const rawLabels = Array.isArray(product.labels)
    ? (product.labels as unknown[]).filter((s): s is string => typeof s === "string")
    : [];

  // Specs: validate via Zod schema, fallback to defaults on corruption
  const specsResult = productSpecsSchema.safeParse(product.specs ?? {});
  const specs: ProductSpecs = specsResult.success
    ? specsResult.data
    : { light: "Indirect", water: "Moderate", soil: "Well-draining", humidity: "50% - 70%", temperature: "18°C - 28°C", toxicity: "Non-toxic" };
  if (!specsResult.success) {
    logger.warn("product", "SPECS_PARSE_FALLBACK", {
      productId: id,
      issues: specsResult.error.issues.map((i) => i.message),
    });
  }

  // FAQs: validate array of {q, a} objects
  const faqSchema = z.array(z.object({ q: z.string(), a: z.string() }));
  const faqsResult = faqSchema.safeParse(product.faqs ?? []);
  const faqs = faqsResult.success ? faqsResult.data : [];
  if (!faqsResult.success) {
    logger.warn("product", "FAQS_PARSE_FALLBACK", {
      productId: id,
      issues: faqsResult.error.issues.map((i) => i.message),
    });
  }

  // Field-by-field mapping — explicit contract, no spread
  return {
    id: product.id,
    slug: product.slug,
    sku: product.sku ?? null,
    name: product.name,
    scientificName: product.scientificName ?? null,
    description: product.description,
    price,
    compareAtPrice,
    discountPct: product.discountPct,
    stock: product.stock,
    careDifficulty: product.careDifficulty,
    sizeOptions: rawSizeOptions,
    labels: rawLabels,
    specs,
    faqs,
    isActive: product.isActive,
    categoryId: product.categoryId,
    curatorId: product.curatorId ?? null,
    images: product.images,
    category: product.category,
    curator: product.curator,
  };
}
