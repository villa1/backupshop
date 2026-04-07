/**
 * Calculate reading time from HTML or plain text content.
 * Uses standard 200 WPM (Words Per Minute) reading speed.
 *
 * Returns the number of minutes (integer, minimum 1).
 */
export function calculateReadTimeMinutes(content: string): number {
    // Strip HTML tags, then count words
    const plainText = content.replace(/<[^>]*>/g, "").trim();
    const wordCount = plainText.split(/\s+/).filter(Boolean).length;
    const minutes = Math.ceil(wordCount / 200);
    return Math.max(1, minutes);
}

/**
 * Format minutes into display string.
 * Keeps format consistent with existing seed data: "X min read"
 */
export function formatReadTime(minutes: number): string {
    return `${minutes} min read`;
}
