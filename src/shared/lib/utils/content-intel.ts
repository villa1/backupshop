import { parse as parseHtml } from "node-html-parser";
import type { TocItem } from "./toc";

// ══════════════════════════════════════════════════════════════
// Content Intelligence Engine — Phase 8
// ══════════════════════════════════════════════════════════════
//
// PURPOSE: Analyze article content to produce structured insights
// for UI enhancement, analytics, and SEO optimization.
//
// ARCHITECTURAL CONSTRAINTS:
//   1. Zero mutation to write pipeline (normalize → sanitize → DB)
//   2. Render-time only — no results stored in DB
//   3. Deterministic & idempotent: analyze(x) === analyze(x)
//   4. Pure functions — no external state, no async, no random
//   5. Builds ON TOP of Phase 7 output ({ html, toc })
//   6. Does NOT re-parse raw content — uses processed HTML + TOC
//
// FLOW POSITION:
//   processArticleContent(html)  → { html, toc }       (Phase 7)
//   analyzeContent(html, toc)    → ContentIntel         (Phase 8)
//     └─ UI / analytics layer
//
// ══════════════════════════════════════════════════════════════

// ── Constants ──

/** Words per minute — must match read-time.ts (200 WPM) */
const WPM = 200;

// ══════════════════════════════════════════════════════════════
// Types — Public Contract
// ══════════════════════════════════════════════════════════════

/** Individual section extracted from article content */
export type Section = {
    /** Deterministic slug ID (from Phase 7 slugifyHeading) */
    id: string;
    /** Clean heading text */
    heading: string;
    /** Heading level: 2, 3, or 4 */
    level: 2 | 3 | 4;
    /** Number of words in this section's body content */
    wordCount: number;
    /** Estimated read time in minutes for this section */
    estimatedReadTime: number;
    /** Importance score (0–100) — rule-based heuristic */
    importanceScore: number;
    /** Child sections (nested headings under this one) */
    children: Section[];
};

/** Aggregate reading statistics for the entire article */
export type ReadingStats = {
    /** Total word count across all sections */
    totalWords: number;
    /** Total estimated read time in minutes */
    totalReadTime: number;
    /** Average word count per section */
    averageSectionLength: number;
    /** ID of the section with the most words (null if no sections) */
    longestSectionId: string | null;
    /** ID of the section with the highest importance score */
    mostImportantSectionId: string | null;
};

/** Structural analysis of the article's heading hierarchy */
export type ContentStructure = {
    /** Maximum heading depth used (2, 3, or 4) */
    depth: 2 | 3 | 4;
    /** Total number of sections */
    sectionCount: number;
    /** Count of headings by level */
    distribution: {
        h2: number;
        h3: number;
        h4: number;
    };
};

/** Complete intelligence output — Phase 8 contract */
export type ContentIntel = {
    sections: Section[];
    stats: ReadingStats;
    structure: ContentStructure;
};

// ══════════════════════════════════════════════════════════════
// Public API
// ══════════════════════════════════════════════════════════════

/**
 * Main entry point: Analyze article content and produce structured
 * intelligence. Composes all analyzer modules in a single call.
 *
 * @param html  - Processed HTML (with heading IDs from Phase 7)
 * @param toc   - TocItem[] from Phase 7 processArticleContent()
 * @returns ContentIntel with sections, stats, and structure
 */
export function analyzeContent(html: string, toc: TocItem[]): ContentIntel {
    if (!html || toc.length === 0) {
        return {
            sections: [],
            stats: emptyStats(),
            structure: emptyStructure(),
        };
    }

    const flatSections = extractSections(html, toc);
    const scored = scoreHeadings(flatSections);
    const tree = buildContentMap(scored);
    const stats = computeReadingStats(scored);
    const structure = computeStructure(toc);

    return {
        sections: tree,
        stats,
        structure,
    };
}

// ══════════════════════════════════════════════════════════════
// Analyzer Modules — Pure Functions
// ══════════════════════════════════════════════════════════════

/**
 * Extract sections by splitting HTML at heading boundaries.
 * Maps each TocItem to the content between its heading and the
 * next heading of the same or higher level.
 *
 * Uses DOM parser to accurately extract text content per section
 * (avoids regex-based word counting on raw HTML).
 */
function extractSections(
    html: string,
    toc: TocItem[],
): Omit<Section, "importanceScore" | "children">[] {
    const root = parseHtml(html, { blockTextElements: {} });
    const allHeadings = root.querySelectorAll("h2, h3, h4");

    // Build a map of heading element index → TocItem for fast lookup
    const headingElements: { element: ReturnType<typeof root.querySelector>; tocItem: TocItem }[] = [];
    for (const heading of allHeadings) {
        const id = heading.getAttribute("id");
        if (!id) continue;
        const tocItem = toc.find((t) => t.id === id);
        if (tocItem) {
            headingElements.push({ element: heading, tocItem });
        }
    }

    const sections: Omit<Section, "importanceScore" | "children">[] = [];

    for (let i = 0; i < headingElements.length; i++) {
        const { element: currentHeading, tocItem } = headingElements[i];
        const nextHeading = i + 1 < headingElements.length
            ? headingElements[i + 1].element
            : null;

        // Collect text content between current heading and next heading
        const bodyWords = collectTextBetween(root, currentHeading!, nextHeading);
        const wordCount = bodyWords;
        const estimatedReadTime = Math.max(1, Math.ceil(wordCount / WPM));

        sections.push({
            id: tocItem.id,
            heading: tocItem.text,
            level: tocItem.level,
            wordCount,
            estimatedReadTime,
        });
    }

    return sections;
}

/**
 * Count words in the content between two heading elements.
 * Walks sibling nodes from the current heading to the next heading
 * (or end of content), extracting and counting text.
 */
function collectTextBetween(
    root: ReturnType<typeof parseHtml>,
    currentHeading: NonNullable<ReturnType<typeof root.querySelector>>,
    nextHeading: ReturnType<typeof root.querySelector> | null,
): number {
    const allChildren = root.childNodes;
    let collecting = false;
    let textContent = "";

    for (const child of allChildren) {
        // Start collecting after current heading
        if (child === currentHeading) {
            collecting = true;
            continue;
        }
        // Stop collecting at next heading
        if (nextHeading && child === nextHeading) {
            break;
        }

        if (collecting) {
            textContent += ("textContent" in child ? (child as unknown as { textContent: string }).textContent : "") + " ";
        }
    }

    return countWords(textContent);
}

/**
 * Count words in plain text.
 * Strips extra whitespace and counts word boundaries.
 */
function countWords(text: string): number {
    const cleaned = text
        .replace(/[\s\u00A0]+/g, " ")
        .trim();
    if (!cleaned) return 0;
    return cleaned.split(/\s+/).filter(Boolean).length;
}

/**
 * Score headings by importance using a deterministic, rule-based
 * heuristic. No AI, no external data — pure computation.
 *
 * Scoring formula:
 *   score = levelWeight + contentWeight + positionBias
 *
 * - levelWeight: h2 = 40, h3 = 25, h4 = 15
 * - contentWeight: normalized word count (0–40 points)
 * - positionBias: first 30% of sections get +10, last 10% get +5
 */
function scoreHeadings(
    sections: Omit<Section, "importanceScore" | "children">[],
): Omit<Section, "children">[] {
    if (sections.length === 0) return [];

    // Find max word count for normalization
    const maxWords = Math.max(...sections.map((s) => s.wordCount), 1);

    return sections.map((section, index) => {
        // Level weight (h2 is more important than h3, h3 than h4)
        const levelWeight = section.level === 2 ? 40 : section.level === 3 ? 25 : 15;

        // Content weight (longer sections → more substantial content)
        // Normalized to 0–40 range
        const contentWeight = Math.round((section.wordCount / maxWords) * 40);

        // Position bias (intro sections and conclusion get mild boost)
        const positionRatio = index / sections.length;
        const positionBias = positionRatio < 0.3 ? 10 : positionRatio > 0.9 ? 5 : 0;

        const importanceScore = Math.min(100, levelWeight + contentWeight + positionBias);

        return {
            ...section,
            importanceScore,
        };
    });
}

/**
 * Build a hierarchical tree from flat scored sections.
 * h2 sections contain nested h3 children, which contain h4 children.
 *
 * Algorithm: stack-based nesting
 *   - h2 starts a new top-level node
 *   - h3 nests under the last h2
 *   - h4 nests under the last h3
 */
function buildContentMap(
    flat: Omit<Section, "children">[],
): Section[] {
    const tree: Section[] = [];
    let currentH2: Section | null = null;
    let currentH3: Section | null = null;

    for (const section of flat) {
        const node: Section = { ...section, children: [] };

        if (section.level === 2) {
            tree.push(node);
            currentH2 = node;
            currentH3 = null; // Reset h3 context
        } else if (section.level === 3) {
            if (currentH2) {
                currentH2.children.push(node);
            } else {
                // h3 without parent h2 → top-level (edge case)
                tree.push(node);
            }
            currentH3 = node;
        } else if (section.level === 4) {
            if (currentH3) {
                currentH3.children.push(node);
            } else if (currentH2) {
                currentH2.children.push(node);
            } else {
                tree.push(node);
            }
        }
    }

    return tree;
}

/**
 * Compute aggregate reading statistics from scored sections.
 */
function computeReadingStats(
    sections: Omit<Section, "children">[],
): ReadingStats {
    if (sections.length === 0) return emptyStats();

    const totalWords = sections.reduce((sum, s) => sum + s.wordCount, 0);
    const totalReadTime = Math.max(1, Math.ceil(totalWords / WPM));
    const averageSectionLength = Math.round(totalWords / sections.length);

    let longestId: string | null = null;
    let longestWords = 0;
    let mostImportantId: string | null = null;
    let highestScore = 0;

    for (const section of sections) {
        if (section.wordCount > longestWords) {
            longestWords = section.wordCount;
            longestId = section.id;
        }
        if (section.importanceScore > highestScore) {
            highestScore = section.importanceScore;
            mostImportantId = section.id;
        }
    }

    return {
        totalWords,
        totalReadTime,
        averageSectionLength,
        longestSectionId: longestId,
        mostImportantSectionId: mostImportantId,
    };
}

/**
 * Compute structural analysis from TOC items.
 */
function computeStructure(toc: TocItem[]): ContentStructure {
    const distribution = { h2: 0, h3: 0, h4: 0 };
    let maxDepth: 2 | 3 | 4 = 2;

    for (const item of toc) {
        if (item.level === 2) distribution.h2++;
        else if (item.level === 3) distribution.h3++;
        else if (item.level === 4) distribution.h4++;

        if (item.level > maxDepth) {
            maxDepth = item.level as 2 | 3 | 4;
        }
    }

    return {
        depth: maxDepth,
        sectionCount: toc.length,
        distribution,
    };
}

// ══════════════════════════════════════════════════════════════
// Helpers
// ══════════════════════════════════════════════════════════════

function emptyStats(): ReadingStats {
    return {
        totalWords: 0,
        totalReadTime: 0,
        averageSectionLength: 0,
        longestSectionId: null,
        mostImportantSectionId: null,
    };
}

function emptyStructure(): ContentStructure {
    return {
        depth: 2,
        sectionCount: 0,
        distribution: { h2: 0, h3: 0, h4: 0 },
    };
}
