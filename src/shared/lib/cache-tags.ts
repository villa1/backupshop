/**
 * Typed Cache Tag Registry — Phase 7.3
 *
 * SINGLE SOURCE OF TRUTH for all cache tags in the system.
 *
 * Rules:
 *   1. Every cacheTag() call MUST use a constant from this file
 *   2. Every invalidate() call MUST use a constant from this file
 *   3. Adding a new tag here requires BOTH a cacheTag() and invalidate() counterpart
 *   4. page-content uses dynamic keys via `pageContentTag(key)`
 *
 * DO NOT use raw string literals for cache tags anywhere else.
 */

// ══════════════════════════════════════════════════════════════
// STATIC TAGS — Fixed domain-level cache tags
// ══════════════════════════════════════════════════════════════

export const CACHE_TAGS = {
    /** Product catalog — invalidated by product CRUD in products.ts */
    PRODUCTS: "products",

    /** Article/knowledge base — invalidated by admin in article-admin-actions.ts */
    ARTICLES: "articles",

    /** Staff/team profiles — invalidated by admin in staff-actions.ts */
    STAFF: "staff",

    /** Customer reviews (includes testimonials) — invalidated by review-actions + review-admin-actions */
    REVIEWS: "reviews",

    /** Review sub-tag for testimonial filtering */
    TESTIMONIALS: "testimonials",

    /** Product categories — invalidated by external CMS webhook */
    CATEGORIES: "categories",

    /** Portfolio entries — invalidated by external CMS webhook */
    PORTFOLIOS: "portfolios",

    /** Page content parent tag — used alongside dynamic page-content-${key} */
    PAGE_CONTENT: "page-content",

    /** Coupons — invalidated by admin CRUD in coupon-admin-actions.ts */
    COUPONS: "coupons",

    /** Site settings — parent tag, invalidated by admin in settings-actions.ts */
    SETTINGS: "settings",

    /** Per-key settings — for granular cache invalidation */
    SETTINGS_SHOP: "settings-shop",
    SETTINGS_SHIPPING: "settings-shipping",
    SETTINGS_PAYMENT: "settings-payment",
} as const;

/** Union type of all valid static cache tags */
export type StaticCacheTag = (typeof CACHE_TAGS)[keyof typeof CACHE_TAGS];

// ══════════════════════════════════════════════════════════════
// DYNAMIC TAGS — Template literal types for per-entity granularity
// ══════════════════════════════════════════════════════════════

/** Branded type for page-content dynamic tags */
export type PageContentTag = `page-content-${string}`;

/** Branded type for per-product dynamic tags (Phase 3.1 — granular PDP cache) */
export type ProductTag = `product:${string}`;

/**
 * Union of ALL valid cache tags (static + dynamic).
 * Used as the parameter type for `invalidate()` and `logCacheMiss()`.
 */
export type CacheTag = StaticCacheTag | PageContentTag | ProductTag;

/**
 * Generate a page-content cache tag for a specific page key.
 *
 * @param key - The page key (e.g., "homepage", "about")
 * @returns Typed tag like "page-content-homepage"
 *
 * Used in:
 *   cacheTag(CACHE_TAGS.PAGE_CONTENT, pageContentTag("homepage"))
 *   invalidate(pageContentTag("homepage"), "updatePageSection")
 */
export function pageContentTag(key: string): PageContentTag {
    return `${CACHE_TAGS.PAGE_CONTENT}-${key}`;
}

/**
 * Generate a per-product cache tag for granular PDP invalidation.
 *
 * @param slug - The product slug
 * @returns Typed tag like "product:monstera-deliciosa"
 *
 * Used in:
 *   cacheTag(CACHE_TAGS.PRODUCTS, productTag(slug))   // dual-tag
 *   invalidate(productTag(slug), "updateProduct")      // single product
 *   invalidate(CACHE_TAGS.PRODUCTS, "bulkImport")      // bulk fallback
 */
export function productTag(slug: string): ProductTag {
    return `product:${slug}`;
}

// ══════════════════════════════════════════════════════════════
// WEBHOOK VALIDATION — Runtime guard for untrusted input
// ══════════════════════════════════════════════════════════════

/** Set of all valid static tag values — for runtime validation */
const VALID_STATIC_TAGS: ReadonlySet<string> = new Set(Object.values(CACHE_TAGS));

/**
 * Validate an untrusted tag string (e.g., from webhook request body).
 * Returns the tag as a typed CacheTag if valid, or null if invalid.
 *
 * @param tag - Untrusted string from external source
 * @returns Typed CacheTag or null
 *
 * @example
 * ```ts
 * const validated = validateWebhookTag(body.tag);
 * if (!validated) return NextResponse.json({ error: "Invalid tag" }, { status: 400 });
 * invalidate(validated, "cmsWebhook");
 * ```
 */
export function validateWebhookTag(tag: string): CacheTag | null {
    // Static tags: exact match
    if (VALID_STATIC_TAGS.has(tag)) {
        return tag as StaticCacheTag;
    }
    // Dynamic page-content tags: prefix match
    if (tag.startsWith(`${CACHE_TAGS.PAGE_CONTENT}-`)) {
        return tag as PageContentTag;
    }
    // Dynamic per-product tags: prefix match
    if (tag.startsWith("product:")) {
        return tag as ProductTag;
    }
    return null;
}
