/**
 * Prisma Decimal Serializer — Server→Client Boundary Safety
 *
 * Next.js 16 App Router REJECTS non-plain objects crossing the
 * Server Component → Client Component boundary. Prisma's Decimal
 * type is a class instance, not a plain number, so it MUST be
 * converted before any data reaches the UI layer.
 *
 * This file provides per-domain serialization helpers that convert
 * Decimal fields to plain numbers at the DAL boundary.
 *
 * Usage:
 *   return products.map(serializeProduct);     // in DAL cached read
 *   return serializeProductDetail(product);    // in DAL single read
 *
 * ⚠️ DO NOT use JSON.parse(JSON.stringify()) — it silently loses
 *    Decimal precision and masks bugs.
 * ⚠️ DO NOT use Number(field) without null-guard — unsafe for nullable fields.
 *
 * 💰 FINANCIAL PRECISION BOUNDARY:
 *    Decimal→number conversion is ONLY safe for display/UI rendering.
 *    All server-side financial calculations (checkout totals, discount math,
 *    coupon validation) MUST use Prisma Decimal BEFORE serialization.
 *    Rule: "Never do math after serialization."
 *
 * 🔀 DUAL PATTERN (by design):
 *    - Serializer functions (this file) → for data crossing Server→Client boundary
 *    - Inline Number() in DAL logic     → for pure server-side computation (e.g. coupon math)
 *    These are NOT inconsistent — they serve different purposes.
 */

import { Prisma } from "@prisma/client";

type Decimal = Prisma.Decimal;

const IS_DEV = process.env.NODE_ENV === "development";

// ══════════════════════════════════════════════════════════════
// CORE UTILITY
// ══════════════════════════════════════════════════════════════

/**
 * Safely convert Prisma Decimal to plain number. Null-safe.
 *
 * Includes finite-check guard for financial safety — catches Infinity/NaN
 * from corrupt Decimal data before it silently propagates to UI.
 */
function toNumber(value: Decimal | number | null | undefined): number | null {
    if (value == null) return null;
    if (typeof value === "number") return value;

    const num = value.toNumber();

    if (!Number.isFinite(num)) {
        throw new Error(
            `[SERIALIZER] Decimal→number produced non-finite value: ${String(value)}`
        );
    }

    return num;
}

// ══════════════════════════════════════════════════════════════
// DEV-ONLY ENFORCEMENT — Decimal Leak Detector
// ══════════════════════════════════════════════════════════════

/**
 * Recursively assert that an object tree contains NO Decimal instances.
 * Throws immediately if a leak is detected — fail-fast in development.
 *
 * Automatically called by every serializer in dev mode.
 * Zero overhead in production (guarded by NODE_ENV check).
 *
 * Can also be called directly in DAL for custom return shapes:
 *   assertSerializable(result);
 */
export function assertSerializable(obj: unknown, path = "root"): void {
    if (obj == null || typeof obj !== "object") return;

    // Primary threat: Prisma Decimal class instance
    if (obj.constructor && obj.constructor.name === "Decimal") {
        throw new Error(
            `❌ [SERIALIZER LEAK] Prisma Decimal found at "${path}" — ` +
            `add serialization before returning to UI. Value: ${String(obj)}`
        );
    }

    // Secondary: other non-serializable types
    if (obj instanceof Map || obj instanceof Set) {
        throw new Error(
            `❌ [SERIALIZER LEAK] Non-serializable ${obj.constructor.name} at "${path}"`
        );
    }

    // Recurse into arrays
    if (Array.isArray(obj)) {
        for (let i = 0; i < obj.length; i++) {
            assertSerializable(obj[i], `${path}[${i}]`);
        }
        return;
    }

    // Skip Date (handled natively by Next.js serialization)
    if (obj instanceof Date) return;

    // Recurse into plain objects
    for (const [key, value] of Object.entries(obj)) {
        assertSerializable(value, `${path}.${key}`);
    }
}

/**
 * Dev-only post-serialization validator.
 * Returns the input unchanged, but runs assertSerializable in development.
 * Zero-cost passthrough in production.
 */
function devAssert<T>(result: T, label: string): T {
    if (IS_DEV) {
        assertSerializable(result, label);
    }
    return result;
}

// ══════════════════════════════════════════════════════════════
// PRODUCT SERIALIZERS
// ══════════════════════════════════════════════════════════════

/**
 * Serialize product for UI rendering.
 * Converts Decimal fields: price, compareAtPrice
 *
 * Note: discountPct is Int in schema (NOT Decimal) — no conversion needed.
 */
export function serializeProduct<
    T extends { price?: unknown; compareAtPrice?: unknown }
>(product: T): Omit<T, "price" | "compareAtPrice"> & {
    price: number | null;
    compareAtPrice: number | null;
} {
    const result = {
        ...product,
        price: toNumber(product.price as Decimal | null),
        compareAtPrice: toNumber(product.compareAtPrice as Decimal | null),
    };
    return devAssert(result, "serializeProduct");
}

/**
 * Serialize cart/wishlist item that has a nested product with price.
 * Converts: product.price (Decimal)
 */
export function serializeCartItem<
    T extends { product: { price?: unknown;[key: string]: unknown };[key: string]: unknown }
>(item: T): T {
    const result = {
        ...item,
        product: {
            ...item.product,
            price: toNumber(item.product.price as Decimal | null),
        },
    } as T;
    return devAssert(result, "serializeCartItem");
}

// ══════════════════════════════════════════════════════════════
// ORDER SERIALIZERS
// ══════════════════════════════════════════════════════════════

/**
 * Serialize order list item (order history cards).
 * Converts: total (Decimal), items[].unitPrice (Decimal)
 */
export function serializeOrder<
    T extends {
        total?: unknown;
        items?: Array<{ unitPrice?: unknown;[key: string]: unknown }>;
        [key: string]: unknown;
    }
>(order: T): T {
    const result = {
        ...order,
        total: toNumber(order.total as Decimal | null),
        ...(order.items && {
            items: order.items.map((item) => ({
                ...item,
                unitPrice: toNumber(item.unitPrice as Decimal | null),
            })),
        }),
    } as T;
    return devAssert(result, "serializeOrder");
}

/**
 * Serialize full order detail (order detail page / admin view).
 * Converts: subtotal, discount, shippingCost, total (all Decimal),
 *           items[].unitPrice (Decimal)
 */
export function serializeOrderDetail<
    T extends {
        subtotal?: unknown;
        discount?: unknown;
        shippingCost?: unknown;
        total?: unknown;
        items?: Array<{ unitPrice?: unknown;[key: string]: unknown }>;
        [key: string]: unknown;
    }
>(order: T): T {
    const result = {
        ...order,
        subtotal: toNumber(order.subtotal as Decimal | null),
        discount: toNumber(order.discount as Decimal | null),
        shippingCost: toNumber(order.shippingCost as Decimal | null),
        total: toNumber(order.total as Decimal | null),
        ...(order.items && {
            items: order.items.map((item) => ({
                ...item,
                unitPrice: toNumber(item.unitPrice as Decimal | null),
            })),
        }),
    } as T;
    return devAssert(result, "serializeOrderDetail");
}

// ══════════════════════════════════════════════════════════════
// COUPON SERIALIZER
// ══════════════════════════════════════════════════════════════

/**
 * Serialize coupon for admin listing.
 * Converts: value, minOrderAmount, maxDiscount (all Decimal)
 */
export function serializeCoupon<
    T extends { value?: unknown; minOrderAmount?: unknown; maxDiscount?: unknown }
>(coupon: T): Omit<T, "value" | "minOrderAmount" | "maxDiscount"> & {
    value: number | null;
    minOrderAmount: number | null;
    maxDiscount: number | null;
} {
    const result = {
        ...coupon,
        value: toNumber(coupon.value as Decimal | null),
        minOrderAmount: toNumber(coupon.minOrderAmount as Decimal | null),
        maxDiscount: toNumber(coupon.maxDiscount as Decimal | null),
    };
    return devAssert(result, "serializeCoupon");
}
