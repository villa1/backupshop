/**
 * Cache Debug & Invalidation Utility — Phase 7.3
 *
 * Two responsibilities:
 *   1. Observability: log cache MISS/HIT/INVALIDATION/DURATION events
 *   2. Centralized invalidation: `invalidate()` prevents human error
 *
 * ┌─────────────────────────────────────────────────────────────┐
 * │ Flag                     │ Purpose                         │
 * ├──────────────────────────┼─────────────────────────────────┤
 * │ DEBUG_CACHE=true         │ Shows MISS + INVALIDATE logs    │
 * │ DEBUG_CACHE_VERBOSE=true │ Also shows HIT logs (noisy)     │
 * └─────────────────────────────────────────────────────────────┘
 *
 * How to interpret:
 *   [CACHE MISS]       → function body executed, DB was queried
 *   [CACHE HIT]        → cached value served (verbose mode only)
 *   [CACHE INVALIDATE] → Server Action cleared cache for a tag
 *   [CACHE DURATION]   → how long the cache-miss fetch took (ms)
 *
 * Request correlation ID:
 *   Each log includes a short random ID (6 chars) for tracing
 *   logs that belong to the same request.
 *
 * Enable: Add DEBUG_CACHE=true to .env (dev only — NEVER in production)
 */

import { revalidateTag } from "next/cache";
import type { CacheTag } from "./cache-tags";
import { logger } from "./logger";

const DEBUG_CACHE = process.env.DEBUG_CACHE === "true";
const DEBUG_CACHE_VERBOSE = process.env.DEBUG_CACHE_VERBOSE === "true";

// ══════════════════════════════════════════════════════════════
// OBSERVABILITY — Logging functions
// ══════════════════════════════════════════════════════════════

/**
 * Log cache MISS — call at the top of every 'use cache' function.
 *
 * If this log appears → cache was empty/expired → function body executed.
 * If this log does NOT appear → cache HIT → DB was skipped.
 *
 * @param tag - The cache tag being populated (use CACHE_TAGS constants)
 * @param detail - Optional context (e.g., query params)
 */
export function logCacheMiss(tag: CacheTag, detail?: string): void {
    if (!DEBUG_CACHE) return;
    logger.info("cache", "MISS", {
        tag,
        ...(detail && { detail }),
    });
}

/**
 * Log cache HIT — verbose mode only.
 * In Next.js 'use cache', HITs are implicit (function body doesn't run).
 *
 * @param tag - The cache tag that was hit
 */
export function logCacheHit(tag: CacheTag): void {
    if (!DEBUG_CACHE_VERBOSE) return;
    logger.debug("cache", "HIT", { tag });
}

/**
 * Log cache invalidation — internal, called by `invalidate()`.
 */
function logCacheInvalidation(tag: CacheTag, source: string): void {
    if (!DEBUG_CACHE) return;
    logger.info("cache", "INVALIDATE", { tag, source });
}

// ══════════════════════════════════════════════════════════════
// CENTRALIZED INVALIDATION — Single point of cache clearing
// ══════════════════════════════════════════════════════════════

/**
 * Invalidate a cache tag with automatic observability.
 *
 * USE THIS instead of calling `revalidateTag()` directly.
 * This ensures every invalidation is logged for debugging and
 * prevents the human error of forgetting the log call.
 *
 * Type-safe: only accepts valid CacheTag values (static or dynamic).
 * Passing a raw string that doesn't match CacheTag will cause a compile error.
 *
 * @param tag - The cache tag to invalidate (MUST be from CACHE_TAGS or pageContentTag())
 * @param source - Descriptive name of the caller (action/function name)
 *
 * @example
 * ```ts
 * import { CACHE_TAGS } from "@/shared/lib/cache-tags";
 * invalidate(CACHE_TAGS.PRODUCTS, "createProduct");
 * invalidate(pageContentTag("homepage"), "updatePageSection");
 * ```
 */
export function invalidate(tag: CacheTag, source: string): void {
    logCacheInvalidation(tag, source);
    revalidateTag(tag, "max");
}

// ══════════════════════════════════════════════════════════════
// PERFORMANCE — Duration tracking
// ══════════════════════════════════════════════════════════════

/**
 * Start a timer for measuring cache-miss fetch duration.
 * Call at the start of your 'use cache' function body,
 * and call the returned function when done to log the duration.
 *
 * Only active when DEBUG_CACHE is true.
 *
 * @param tag - The cache tag being populated
 * @param context - Optional query context for diagnosis (e.g., { take: 12, category: "indoor" })
 * @returns A function to call when the fetch is complete
 *
 * @example
 * ```ts
 * const done = startCacheTimer(CACHE_TAGS.PRODUCTS, { take: 12 });
 * const result = await prisma.product.findMany({ ... });
 * done(); // logs: [CACHE DURATION][a3f2k9] products {"take":12} — 42ms
 * ```
 */
export function startCacheTimer(
    tag: CacheTag,
    context?: Record<string, unknown>
): () => void {
    if (!DEBUG_CACHE) return () => { };
    const start = performance.now();
    const ctx = context
        ? ` ${JSON.stringify(context)}`
        : "";
    return () => {
        const duration = Math.round(performance.now() - start);
        logger.info("cache", "DURATION", {
            tag,
            durationMs: duration,
            ...context,
        });
    };
}
