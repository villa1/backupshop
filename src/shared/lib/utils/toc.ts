import { parse as parseHtml } from "node-html-parser";

// ══════════════════════════════════════════════════════════════
// TOC + Heading ID Engine — Phase 7 (Content Structure Layer)
// ══════════════════════════════════════════════════════════════
//
// PURPOSE: Extract Table of Contents and inject deterministic
// heading IDs at server render time. Replaces regex-based
// implementations from Phase 1 with proper DOM parsing.
//
// ARCHITECTURAL CONSTRAINTS:
//   1. IDs are NEVER stored in DB (render-time only)
//   2. IDs are deterministic: same input → same output, always
//   3. No random(), uuid(), or timestamp in ID generation
//   4. IDs from extractTOC() and injectHeadingIds() MUST match
//      (same algorithm used in both, enforced by shared internals)
//   5. DOM parser (node-html-parser), NOT regex
//   6. h2 + h3 + h4 support (matches Tiptap Phase 6 C1)
//
// FLOW POSITION:
//   DB content (no IDs) → page.tsx:transformArticle()
//     └─ processArticleContent(html)  → { html, toc } (SINGLE PARSE)
//
// PRIMARY API: processArticleContent() — single-pass, preferred
// SECONDARY:   extractTOC() / injectHeadingIds() — standalone use
//
// INVARIANT: All three functions use slugifyHeading() + ensureUniqueId()
//   internally, so IDs are always consistent.
//
// ══════════════════════════════════════════════════════════════

// ── Types ──

export type TocItem = {
    /** Deterministic slug ID (matches injected heading id attribute) */
    id: string;
    /** Clean text content of the heading (HTML tags stripped) */
    text: string;
    /** Heading level: 2, 3, or 4 */
    level: 2 | 3 | 4;
};

/** Heading levels that participate in TOC generation */
const TOC_HEADING_TAGS = new Set(["H2", "H3", "H4"]);

// ══════════════════════════════════════════════════════════════
// Public API
// ══════════════════════════════════════════════════════════════

/**
 * Extracts a Table of Contents from article HTML.
 *
 * Parses h2, h3, h4 elements and generates deterministic IDs
 * that match 1:1 with IDs injected by `injectHeadingIds()`.
 *
 * @param html - Article HTML content (from DB, no heading IDs)
 * @returns Array of TocItem with id, text, and level
 */
export function extractTOC(html: string): TocItem[] {
    if (!html) return [];

    const root = parseHtml(html, { blockTextElements: {} });
    const headings = root.querySelectorAll("h2, h3, h4");

    if (headings.length === 0) return [];

    const usedIds = new Set<string>();
    const items: TocItem[] = [];

    for (const heading of headings) {
        const tagName = heading.tagName.toUpperCase();
        if (!TOC_HEADING_TAGS.has(tagName)) continue;

        const level = parseInt(tagName[1]) as 2 | 3 | 4;
        const text = heading.textContent.trim();

        // Skip empty headings (shouldn't exist after normalization, but defensive)
        if (!text) continue;

        // Check for existing id attribute (respect pre-set IDs)
        const existingId = heading.getAttribute("id");
        if (existingId) {
            usedIds.add(existingId);
            items.push({ id: existingId, text, level });
            continue;
        }

        // Generate deterministic ID
        const baseId = slugifyHeading(text);
        const id = ensureUniqueId(baseId, usedIds);

        items.push({ id, text, level });
    }

    return items;
}

/**
 * Injects deterministic `id` attributes into heading elements.
 *
 * Uses the SAME slug algorithm as extractTOC to guarantee
 * 1:1 ID matching between TOC navigation and heading anchors.
 *
 * @param html - Article HTML content (from DB, no heading IDs)
 * @returns HTML string with id attributes added to h2/h3/h4
 */
export function injectHeadingIds(html: string): string {
    if (!html) return "";

    const root = parseHtml(html, { blockTextElements: {} });
    const headings = root.querySelectorAll("h2, h3, h4");

    if (headings.length === 0) return html;

    const usedIds = new Set<string>();

    for (const heading of headings) {
        const tagName = heading.tagName.toUpperCase();
        if (!TOC_HEADING_TAGS.has(tagName)) continue;

        // Respect existing id attributes (don't overwrite)
        const existingId = heading.getAttribute("id");
        if (existingId) {
            usedIds.add(existingId);
            continue;
        }

        const text = heading.textContent.trim();
        if (!text) continue;

        // Generate deterministic ID (same algorithm as extractTOC)
        const baseId = slugifyHeading(text);
        const id = ensureUniqueId(baseId, usedIds);

        heading.setAttribute("id", id);
    }

    return root.toString();
}

/**
 * Single-pass content processing: extracts TOC AND injects heading IDs
 * in one DOM parse. Preferred over calling extractTOC + injectHeadingIds
 * separately (avoids double parse).
 *
 * @param html - Article HTML content (from DB, no heading IDs)
 * @returns Object with processed HTML and TOC items
 */
export function processArticleContent(html: string): { html: string; toc: TocItem[] } {
    if (!html) return { html: "", toc: [] };

    const root = parseHtml(html, { blockTextElements: {} });
    const headings = root.querySelectorAll("h2, h3, h4");

    if (headings.length === 0) return { html, toc: [] };

    const usedIds = new Set<string>();
    const toc: TocItem[] = [];

    for (const heading of headings) {
        const tagName = heading.tagName.toUpperCase();
        if (!TOC_HEADING_TAGS.has(tagName)) continue;

        const level = parseInt(tagName[1]) as 2 | 3 | 4;
        const text = heading.textContent.trim();
        if (!text) continue;

        // Check for existing id attribute
        const existingId = heading.getAttribute("id");
        if (existingId) {
            usedIds.add(existingId);
            toc.push({ id: existingId, text, level });
            continue;
        }

        // Generate deterministic ID and inject
        const baseId = slugifyHeading(text);
        const id = ensureUniqueId(baseId, usedIds);

        heading.setAttribute("id", id);
        toc.push({ id, text, level });
    }

    return { html: root.toString(), toc };
}

// ══════════════════════════════════════════════════════════════
// Internal: Shared slug generation (SINGLE SOURCE OF TRUTH)
// ══════════════════════════════════════════════════════════════
// Both extractTOC and injectHeadingIds use these functions
// to guarantee ID consistency.

/**
 * Converts heading text to a URL-safe slug.
 *
 * Rules:
 *   - Decode common HTML entities (&amp;nbsp;, &amp;amp;, etc.)
 *   - Normalize all whitespace (including \u00A0) to single space
 *   - Lowercase all characters
 *   - Replace non-alphanumeric sequences with hyphens
 *   - Strip leading/trailing hyphens
 *   - Fallback to "section" for non-Latin text that collapses entirely
 *
 * Examples:
 *   "Manfaat Tanaman Hias"         → "manfaat-tanaman-hias"
 *   "Tips &amp; Trik Perawatan"        → "tips-trik-perawatan"
 *   "Tips &nbsp; &nbsp; Tanaman"   → "tips-tanaman"
 *   "🌱 Growing Guide"             → "growing-guide"
 *   ""                              → "section"
 */
function slugifyHeading(text: string): string {
    const slug = text
        // Decode common HTML entities that may survive textContent extraction
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/&quot;/gi, '"')
        // Normalize all whitespace (including \u00A0 non-breaking space) to single space
        .replace(/[\s\u00A0]+/g, " ")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");

    return slug || "section";
}

/**
 * Ensures ID uniqueness by appending a counter suffix on collision.
 *
 * Algorithm:
 *   - Try baseId as-is
 *   - If taken, try baseId-2, baseId-3, ...
 *   - Register the final ID in usedIds
 *
 * INVARIANT: This function MUST be called in the same order
 * by both extractTOC and injectHeadingIds (both iterate
 * headings in document order → same sequence → same IDs).
 */
function ensureUniqueId(baseId: string, usedIds: Set<string>): string {
    let id = baseId;
    let counter = 2;

    while (usedIds.has(id)) {
        id = `${baseId}-${counter++}`;
    }

    usedIds.add(id);
    return id;
}
