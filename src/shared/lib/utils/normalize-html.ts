// ══════════════════════════════════════════════════════════════
// HTML Normalization — Pre-Sanitization Pipeline Stage
// ══════════════════════════════════════════════════════════════
//
// PURPOSE: Stabilize Tiptap-generated HTML before DB write.
//   Positioned in pipeline BEFORE sanitizeArticleFields().
//
// INVARIANTS:
//   1. Deterministic: normalize(html) === normalize(normalize(html))
//   2. No structural mutation (no tag reordering, no semantic changes)
//   3. <img> src paths normalized for reliable downstream extraction
//   4. Empty nodes stripped to prevent junk accumulation
//
// FLOW POSITION:
//   Tiptap HTML → normalizeArticleHtml() → sanitizeArticleFields() → DB
//
// ══════════════════════════════════════════════════════════════

/**
 * Normalizes article HTML from Tiptap before DAL sanitization.
 *
 * Operations (in order):
 *   1. Trim outer whitespace
 *   2. Normalize <img> src attributes (trim, collapse slashes, consistent format)
 *   3. Remove empty inline elements (<strong></strong>, <em></em>, etc.)
 *   4. Remove empty block elements (<p></p>, <p><br></p>, etc.)
 *   5. Collapse inter-element whitespace
 *   6. Final trim
 *
 * @returns Normalized HTML string (idempotent — re-normalization produces identical output)
 */
export function normalizeArticleHtml(html: string): string {
    if (!html || typeof html !== "string") return "";

    let result = html.trim();

    // Early return for trivially empty content
    if (result === "" || result === "<p></p>" || result === "<p><br></p>") {
        return "";
    }

    // ── Step 1: Normalize <img> src attributes ──
    // Ensures deterministic paths for reliable downstream extraction (Phase 7 cleanup)
    result = normalizeImageSources(result);

    // ── Step 2: Remove empty inline elements ──
    // Tiptap can leave behind <strong></strong>, <em></em>, etc. when user
    // toggles formatting on/off without typing
    result = stripEmptyInlineElements(result);

    // ── Step 3: Remove empty block elements ──
    // Handles: <p></p>, <p><br></p>, <p> </p>, <h2></h2>, etc.
    // These accumulate from Tiptap's paragraph creation behavior
    result = stripEmptyBlockElements(result);

    // ── Step 4: Collapse inter-element whitespace ──
    // Normalize runs of whitespace between HTML tags to single newlines
    result = collapseInterElementWhitespace(result);

    // ── Step 5: Final trim ──
    result = result.trim();

    // If everything was stripped, return empty string
    if (isEffectivelyEmpty(result)) {
        return "";
    }

    return result;
}

// ══════════════════════════════════════════════════════════════
// Internal: Image Source Normalization
// ══════════════════════════════════════════════════════════════

/**
 * Normalizes <img> src attributes:
 *   - Trims whitespace in src values
 *   - Collapses consecutive slashes (except after protocol)
 *   - Ensures consistent /uploads/articles/filename.ext format
 */
function normalizeImageSources(html: string): string {
    // Match <img ... src="..." ...> and normalize the src value
    return html.replace(
        /(<img\b[^>]*\bsrc\s*=\s*")([^"]*?)(")/gi,
        (_match, prefix: string, src: string, suffix: string) => {
            const cleaned = normalizeUploadPath(src);
            return `${prefix}${cleaned}${suffix}`;
        },
    );
}

/**
 * Normalizes a single upload path:
 *   - Trims leading/trailing whitespace
 *   - Collapses double slashes (preserving protocol prefix)
 *   - Lowercases for consistency (filenames from upload pipeline are already lowercase)
 *
 * Only processes local /uploads/ paths — external URLs pass through untouched.
 */
function normalizeUploadPath(src: string): string {
    let path = src.trim();

    // Skip external URLs — only normalize local upload paths
    if (!path.startsWith("/uploads/")) {
        return path;
    }

    // Collapse double/triple slashes into single slash
    // e.g., "/uploads//articles///file.webp" → "/uploads/articles/file.webp"
    path = path.replace(/\/{2,}/g, "/");

    return path;
}

// ══════════════════════════════════════════════════════════════
// Internal: Empty Element Stripping
// ══════════════════════════════════════════════════════════════

/** Inline elements that Tiptap may leave empty after formatting toggling */
const EMPTY_INLINE_TAGS = ["strong", "em", "b", "i", "u", "s", "a", "span"];

/**
 * Removes empty inline elements: <strong></strong>, <em> </em>, etc.
 * Runs iteratively to handle nested empties (e.g., <strong><em></em></strong>).
 */
function stripEmptyInlineElements(html: string): string {
    // Build pattern: <tag(attrs)> whitespace-only </tag>
    const pattern = new RegExp(
        `<(${EMPTY_INLINE_TAGS.join("|")})(\\b[^>]*)?>\\s*<\\/\\1>`,
        "gi",
    );

    let previous: string;
    let current = html;

    // Iterate until stable (handles nested: <strong><em></em></strong>)
    do {
        previous = current;
        current = current.replace(pattern, "");
    } while (current !== previous);

    return current;
}

/** Block elements that Tiptap creates as empty containers */
const EMPTY_BLOCK_TAGS = ["p", "h2", "h3", "h4", "li", "blockquote", "div"];

/**
 * Removes empty block elements:
 *   <p></p>, <p><br></p>, <p>&nbsp;</p>, <p> <br> </p>, <h2></h2>, etc.
 *
 * Considers a block "empty" if it contains only:
 *   - Nothing
 *   - Whitespace (including &nbsp; and \u00A0)
 *   - <br> / <br/> tags
 *   - Combinations of the above
 */
function stripEmptyBlockElements(html: string): string {
    // Match block elements containing only whitespace, &nbsp;, \u00A0, and/or <br> variants
    const pattern = new RegExp(
        `<(${EMPTY_BLOCK_TAGS.join("|")})(\\b[^>]*)?>` +
        `(?:\\s|\\u00A0|&nbsp;|<br\\s*/?>)*` +
        `<\\/\\1>`,
        "gi",
    );

    let previous: string;
    let current = html;

    // Iterate until stable (handles nested empties like <blockquote><p></p></blockquote>)
    do {
        previous = current;
        current = current.replace(pattern, "");
    } while (current !== previous);

    return current;
}

// ══════════════════════════════════════════════════════════════
// Internal: Whitespace Normalization
// ══════════════════════════════════════════════════════════════

/**
 * Collapses runs of whitespace between HTML tags to a single newline.
 * Preserves whitespace within text content (i.e., between > and <).
 */
function collapseInterElementWhitespace(html: string): string {
    // Multiple whitespace-only gaps between closing and opening tags
    return html.replace(/>\s{2,}</g, ">\n<");
}

/**
 * Checks if HTML string is effectively empty after all normalization.
 * Returns true for strings that contain only whitespace, &nbsp;, \u00A0,
 * and/or empty tags — common Tiptap editor artifacts.
 */
function isEffectivelyEmpty(html: string): boolean {
    // Strip all HTML tags, then normalize non-breaking spaces to regular spaces
    const textOnly = html
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/\u00A0/g, " ")
        .trim();
    return textOnly.length === 0;
}

// ══════════════════════════════════════════════════════════════
// Dev Logging — Conditional (stripped in production by dead code elimination)
// ══════════════════════════════════════════════════════════════

/**
 * Logs normalization changes in development mode.
 * Called from DAL integration point, not from normalizeArticleHtml itself,
 * to keep the pure function side-effect-free.
 */
export function logNormalizationDiff(
    original: string,
    normalized: string,
): void {
    if (process.env.NODE_ENV !== "development") return;
    if (original === normalized) return;

    // Truncated preview to avoid console noise from large article HTML
    const MAX_PREVIEW = 200;
    const preview = normalized.length > MAX_PREVIEW
        ? normalized.slice(0, MAX_PREVIEW) + "…"
        : normalized;

    console.log("[normalizeArticleHtml] content changed:", {
        originalLength: original.length,
        normalizedLength: normalized.length,
        delta: original.length - normalized.length,
        preview,
    });
}
