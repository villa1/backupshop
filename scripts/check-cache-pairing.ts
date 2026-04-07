/**
 * Cache Tag Pairing Validator — Phase 7.3
 *
 * CI script to verify that every cache tag defined in CACHE_TAGS
 * has both a cacheTag() usage (read side) and an invalidate() usage (write side).
 *
 * Usage:
 *   npx tsx scripts/check-cache-pairing.ts
 *
 * Exit codes:
 *   0 = all tags paired correctly
 *   1 = orphan tags detected (cacheTag without invalidate, or vice versa)
 *
 * Add to CI:
 *   - name: Cache tag pairing check
 *     run: npx tsx scripts/check-cache-pairing.ts
 */

import { readFileSync, readdirSync, statSync } from "fs";
import { join, extname } from "path";

const SRC_DIR = join(process.cwd(), "src");

// ── Collect all .ts/.tsx files recursively ──
function collectFiles(dir: string, files: string[] = []): string[] {
    for (const entry of readdirSync(dir)) {
        const full = join(dir, entry);
        if (statSync(full).isDirectory()) {
            collectFiles(full, files);
        } else if ([".ts", ".tsx"].includes(extname(full))) {
            files.push(full);
        }
    }
    return files;
}

// ── Scan for patterns ──
function scanForPattern(files: string[], pattern: RegExp): Set<string> {
    const found = new Set<string>();
    for (const file of files) {
        // Skip definitions — we only want usage sites
        if (file.includes("cache-tags.ts") || file.includes("cache-debug.ts")) continue;
        const content = readFileSync(file, "utf-8");
        let match;
        while ((match = pattern.exec(content)) !== null) {
            found.add(match[1]);
        }
    }
    return found;
}

// ── Main ──
const files = collectFiles(SRC_DIR);

// Find all CACHE_TAGS.XYZ usages with cacheTag()
const cacheTagUsages = scanForPattern(files, /cacheTag\(CACHE_TAGS\.(\w+)/g);

// Find all CACHE_TAGS.XYZ usages with invalidate()
const invalidateUsages = scanForPattern(files, /invalidate\(CACHE_TAGS\.(\w+)/g);

// Also count pageContentTag usages
const pageContentCacheTag = scanForPattern(files, /(pageContentTag)\(/g);
const pageContentInvalidate = scanForPattern(files, /invalidate\((pageContentTag)\(/g);

// Tags invalidated via webhook (not via direct CACHE_TAGS.XYZ reference in code).
// These use validateWebhookTag() at runtime in /api/revalidate.
const WEBHOOK_INVALIDATED_TAGS = new Set(["CATEGORIES", "PORTFOLIOS"]);

let hasErrors = false;

console.log("🔍 Cache Tag Pairing Audit\n");
console.log("═══════════════════════════════════════════");

// Check: cacheTag defined but never invalidated
for (const tag of cacheTagUsages) {
    if (tag === "TESTIMONIALS") continue; // sub-tag, shares invalidation with REVIEWS
    if (tag === "PAGE_CONTENT") continue; // parent tag, invalidated via pageContentTag()
    if (WEBHOOK_INVALIDATED_TAGS.has(tag)) continue; // invalidated via /api/revalidate webhook
    if (!invalidateUsages.has(tag)) {
        console.log(`❌ ORPHAN cacheTag: CACHE_TAGS.${tag} — has cacheTag() but NO invalidate()`);
        hasErrors = true;
    }
}

// Check: invalidate called but no cacheTag defined
for (const tag of invalidateUsages) {
    if (!cacheTagUsages.has(tag)) {
        console.log(`❌ ORPHAN invalidate: CACHE_TAGS.${tag} — has invalidate() but NO cacheTag()`);
        hasErrors = true;
    }
}

// Check: pageContentTag pairing
if (pageContentCacheTag.size > 0 && pageContentInvalidate.size === 0) {
    console.log("❌ ORPHAN cacheTag: pageContentTag() used in DAL but never invalidated");
    hasErrors = true;
}

if (!hasErrors) {
    console.log("✅ All cache tags are properly paired\n");

    console.log("  Static tags with cacheTag():");
    for (const tag of [...cacheTagUsages].sort()) {
        const hasInvalidate = invalidateUsages.has(tag) || WEBHOOK_INVALIDATED_TAGS.has(tag);
        const source = WEBHOOK_INVALIDATED_TAGS.has(tag) ? " (webhook)" : "";
        console.log(`    CACHE_TAGS.${tag} — cacheTag ✓ | invalidate ${hasInvalidate ? "✓" : "—"}${source}`);
    }

    if (pageContentCacheTag.size > 0) {
        console.log(`    pageContentTag() — cacheTag ✓ | invalidate ${pageContentInvalidate.size > 0 ? "✓" : "—"}`);
    }
}

console.log("\n═══════════════════════════════════════════");

if (hasErrors) {
    console.log("\n🔴 PAIRING CHECK FAILED — fix orphan tags before merging\n");
    process.exit(1);
} else {
    console.log("\n🟢 PAIRING CHECK PASSED\n");
    process.exit(0);
}
