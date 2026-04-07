/**
 * Slug utilities for article creation.
 *
 * INVARIANT: Once an article is published, its slug is IMMUTABLE.
 * Slug is a public contract (SEO URLs, backlinks, social shares).
 */

/**
 * Generate a URL-safe slug from a title string.
 * Handles Indonesian characters and common punctuation.
 */
export function generateSlug(title: string): string {
    return title
        .toLowerCase()
        .trim()
        .replace(/[àáâãäå]/g, "a")
        .replace(/[èéêë]/g, "e")
        .replace(/[ìíîï]/g, "i")
        .replace(/[òóôõö]/g, "o")
        .replace(/[ùúûü]/g, "u")
        .replace(/[ñ]/g, "n")
        .replace(/[^a-z0-9\s-]/g, "") // strip non-alphanumeric
        .replace(/\s+/g, "-")          // spaces → hyphens
        .replace(/-+/g, "-")           // collapse multiple hyphens
        .replace(/^-|-$/g, "");        // trim leading/trailing hyphens
}

/**
 * Generate a unique slug by appending a counter suffix if needed.
 * Requires a checker function that returns true if slug already exists.
 */
export async function generateUniqueSlug(
    title: string,
    slugExists: (slug: string) => Promise<boolean>,
): Promise<string> {
    const baseSlug = generateSlug(title);
    if (!baseSlug) return `article-${Date.now()}`;

    // Check base slug first
    if (!(await slugExists(baseSlug))) return baseSlug;

    // Append counter until unique
    let counter = 2;
    while (counter <= 100) {
        const candidate = `${baseSlug}-${counter}`;
        if (!(await slugExists(candidate))) return candidate;
        counter++;
    }

    // Fallback with timestamp (extremely unlikely)
    return `${baseSlug}-${Date.now()}`;
}
