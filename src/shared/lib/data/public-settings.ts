import "server-only";
import { getSiteSettingByKey, getAllSiteSettings } from "@/shared/lib/data/site-settings";
import { cacheTag, cacheLife } from "next/cache";
import { logCacheMiss } from "@/shared/lib/cache-debug";
import { CACHE_TAGS } from "@/shared/lib/cache-tags";
import type { ShopSettings, ShippingSettings, PaymentSettings } from "@/shared/lib/validations/settings";

// ══════════════════════════════════════════════════════════════
// Public Settings — Cached, Typed, Read-Only Access
// ══════════════════════════════════════════════════════════════
// Use these functions in:
//   → <Header /> (shop name, phone)
//   → <Footer /> (shop address, email)
//   → SEO metadata (shop name)
//   → Checkout (payment methods, shipping couriers)
//
// CACHE: Uses 'use cache' directive (Next.js 16+).
//   → Granular per-key tags prevent over-invalidation:
//     → SETTINGS_SHOP    — only busted when shop config changes
//     → SETTINGS_SHIPPING — only busted when shipping config changes
//     → SETTINGS_PAYMENT — only busted when payment config changes
//   → Parent tag SETTINGS busts ALL settings at once (admin uses this).
//   → Self-healing: underlying DAL validates + migrates + falls back to defaults.
//
// ⚠️ This is READ-ONLY. Mutations go through settings-actions.ts.

/**
 * Get all settings at once — useful for layout components.
 * Tagged with parent SETTINGS — busted when ANY setting changes.
 */
export async function getPublicSettings(): Promise<{
    shop: ShopSettings;
    shipping: ShippingSettings;
    payment: PaymentSettings;
}> {
    "use cache";
    cacheTag(CACHE_TAGS.SETTINGS);
    cacheLife("hours");
    logCacheMiss(CACHE_TAGS.SETTINGS, "public-settings-all");

    const all = await getAllSiteSettings();
    return {
        shop: all.shop.value as ShopSettings,
        shipping: all.shipping.value as ShippingSettings,
        payment: all.payment.value as PaymentSettings,
    };
}

/**
 * Get typed shop settings (name, email, phone, address).
 * Granular tag: only busted when shop settings change.
 */
export async function getShopSettings(): Promise<ShopSettings> {
    "use cache";
    cacheTag(CACHE_TAGS.SETTINGS, CACHE_TAGS.SETTINGS_SHOP);
    cacheLife("hours");
    logCacheMiss(CACHE_TAGS.SETTINGS_SHOP, "public-settings-shop");

    const record = await getSiteSettingByKey("shop");
    return record.value as ShopSettings;
}

/**
 * Get typed shipping settings (couriers, freeThreshold, insurance).
 * Granular tag: only busted when shipping settings change.
 */
export async function getShippingSettings(): Promise<ShippingSettings> {
    "use cache";
    cacheTag(CACHE_TAGS.SETTINGS, CACHE_TAGS.SETTINGS_SHIPPING);
    cacheLife("hours");
    logCacheMiss(CACHE_TAGS.SETTINGS_SHIPPING, "public-settings-shipping");

    const record = await getSiteSettingByKey("shipping");
    return record.value as ShippingSettings;
}

/**
 * Get typed payment settings (banks, ewallets).
 * Granular tag: only busted when payment settings change.
 */
export async function getPaymentSettings(): Promise<PaymentSettings> {
    "use cache";
    cacheTag(CACHE_TAGS.SETTINGS, CACHE_TAGS.SETTINGS_PAYMENT);
    cacheLife("hours");
    logCacheMiss(CACHE_TAGS.SETTINGS_PAYMENT, "public-settings-payment");

    const record = await getSiteSettingByKey("payment");
    return record.value as PaymentSettings;
}
