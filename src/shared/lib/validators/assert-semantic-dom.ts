/**
 * assertSemanticDOM — Dev-only DOM semantic validator.
 *
 * Runs after hydration to catch structural violations that ESLint cannot
 * detect (because they span multiple components / are runtime-dependent).
 *
 * COST: Zero in production (entire module tree-shaken via process.env check).
 *
 * Detects:
 * 1. Multiple <h1> elements per page
 * 2. Nested <form> elements (invalid HTML)
 * 3. Nested <article> inside <article> (same entity)
 * 4. Missing <main> landmark
 * 5. Heading level skips (h1 → h3, h2 → h4)
 * 6. Unlabeled <section> (no heading child or aria-label)
 *
 * @see ARCHITECTURE.md — Semantic HTML Governance
 */

type SemanticViolation = {
    rule: string;
    message: string;
    elements?: string[];
};

function collectViolations(): SemanticViolation[] {
    if (typeof document === "undefined") return [];

    const violations: SemanticViolation[] = [];

    // 1. Multiple <h1>
    const h1s = document.querySelectorAll("h1");
    if (h1s.length > 1) {
        violations.push({
            rule: "SINGLE_H1",
            message: `Found ${h1s.length} <h1> elements — only 1 allowed per page`,
            elements: Array.from(h1s).map((el) => el.textContent?.slice(0, 60) || "(empty)"),
        });
    }

    // 2. Nested <form>
    const nestedForms = document.querySelectorAll("form form");
    if (nestedForms.length > 0) {
        violations.push({
            rule: "NO_NESTED_FORM",
            message: `Found ${nestedForms.length} nested <form> element(s) — HTML spec violation`,
        });
    }

    // 3. Direct <article> inside <article>
    const nestedArticles = document.querySelectorAll("article article");
    if (nestedArticles.length > 0) {
        violations.push({
            rule: "NO_NESTED_ARTICLE",
            message: `Found ${nestedArticles.length} nested <article> — check semantic ownership`,
        });
    }

    // 4. Missing <main>
    const mains = document.querySelectorAll("main");
    if (mains.length === 0) {
        violations.push({
            rule: "REQUIRE_MAIN",
            message: "No <main> landmark found — page must have exactly one <main>",
        });
    } else if (mains.length > 1) {
        violations.push({
            rule: "SINGLE_MAIN",
            message: `Found ${mains.length} <main> elements — only 1 allowed`,
        });
    }

    // 5. Heading level skips
    const headings = document.querySelectorAll("h1, h2, h3, h4, h5, h6");
    let prevLevel = 0;
    for (const heading of headings) {
        const level = parseInt(heading.tagName.charAt(1), 10);
        if (prevLevel > 0 && level > prevLevel + 1) {
            violations.push({
                rule: "HEADING_HIERARCHY",
                message: `Heading skip: <h${prevLevel}> → <h${level}> (expected <h${prevLevel + 1}>)`,
                elements: [heading.textContent?.slice(0, 60) || "(empty)"],
            });
            break; // report first skip only to avoid spam
        }
        prevLevel = level;
    }

    // 6. Unlabeled <section> — must have heading child or aria-label
    const sections = document.querySelectorAll("section");
    const unlabeled: string[] = [];
    for (const section of sections) {
        const hasAriaLabel = section.hasAttribute("aria-label") || section.hasAttribute("aria-labelledby");
        const hasHeading = section.querySelector(":scope > h1, :scope > h2, :scope > h3, :scope > h4, :scope > h5, :scope > h6") !== null;
        if (!hasAriaLabel && !hasHeading) {
            const id = section.id ? `#${section.id}` : section.className?.split(" ")[0] || "(anonymous)";
            unlabeled.push(id);
        }
    }
    if (unlabeled.length > 0) {
        violations.push({
            rule: "SECTION_LABEL",
            message: `Found ${unlabeled.length} <section> without accessible name (needs heading child or aria-label)`,
            elements: unlabeled.slice(0, 3), // limit to first 3 to avoid spam
        });
    }

    return violations;
}

/**
 * Run semantic validation in development mode only.
 * Call this in a useEffect at the app layout level.
 *
 * Modes:
 * - Default (dev): console.warn — non-blocking, informational
 * - Strict (NEXT_PUBLIC_STRICT_SEMANTIC=true): throws Error — blocks CI/staging
 *
 * @example
 * useEffect(() => { assertSemanticDOM(); }, []);
 */
export function assertSemanticDOM(): void {
    if (process.env.NODE_ENV !== "development") return;

    const isStrict =
        typeof process !== "undefined" &&
        process.env.NEXT_PUBLIC_STRICT_SEMANTIC === "true";

    // Run after browser is idle (hydration complete, no pending work).
    // requestIdleCallback is more deterministic than a fixed setTimeout —
    // it waits until the browser's main thread is free, which naturally
    // happens after React hydration and layout settle.
    // Fallback: setTimeout(500) for Safari < 17 (no rIC support).
    const run = () => {
        const violations = collectViolations();

        if (violations.length === 0) return;

        const report =
            "\n🚨 SEMANTIC HTML VIOLATIONS DETECTED\n" +
            "────────────────────────────────────\n" +
            violations
                .map(
                    (v) =>
                        `❌ [${v.rule}] ${v.message}` +
                        (v.elements ? `\n   → ${v.elements.join(", ")}` : "")
                )
                .join("\n\n") +
            "\n\n📋 See: ARCHITECTURE.md → Semantic HTML Governance\n";

        if (isStrict) {
            throw new Error(report);
        }

        console.warn(report);
    };

    if (typeof window !== "undefined" && "requestIdleCallback" in window) {
        requestIdleCallback(run);
    } else {
        setTimeout(run, 500);
    }
}
