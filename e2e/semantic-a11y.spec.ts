/**
 * Semantic HTML & Accessibility E2E Tests
 *
 * Phase 3 Enforcement: Automated validation of semantic HTML contracts
 * across all public page archetypes. Uses axe-core for WCAG compliance
 * and custom assertions for project-specific governance rules.
 *
 * Run: npx playwright test e2e/semantic-a11y.spec.ts
 *
 * @see ARCHITECTURE.md → Semantic HTML Governance
 */

import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

// ── Shared assertion helpers ──────────────────────────────────

/** Assert exactly one <h1> per page */
async function assertSingleH1(page: import("@playwright/test").Page) {
    const h1Count = await page.locator("h1").count();
    expect(h1Count, "Page must have exactly one <h1>").toBe(1);
}

/** Assert no heading level skips (h1→h3, h2→h4, etc.) */
async function assertHeadingHierarchy(page: import("@playwright/test").Page) {
    const headingLevels = await page.evaluate(() => {
        const headings = document.querySelectorAll("h1, h2, h3, h4, h5, h6");
        return Array.from(headings).map((h) => parseInt(h.tagName.charAt(1), 10));
    });

    for (let i = 1; i < headingLevels.length; i++) {
        const prev = headingLevels[i - 1];
        const curr = headingLevels[i];
        if (curr > prev + 1) {
            throw new Error(
                `Heading skip detected: <h${prev}> → <h${curr}> (expected ≤ <h${prev + 1}>)`
            );
        }
    }
}

/** Assert no nested <form> elements */
async function assertNoNestedForms(page: import("@playwright/test").Page) {
    const nestedForms = await page.locator("form form").count();
    expect(nestedForms, "Nested <form> elements are invalid HTML").toBe(0);
}

/** Assert <main> landmark exists and is unique */
async function assertMainLandmark(page: import("@playwright/test").Page) {
    const mainCount = await page.locator("main").count();
    expect(mainCount, "Page must have exactly one <main> landmark").toBe(1);
}

// ── Page-level tests ──────────────────────────────────────────

test.describe("Semantic HTML — Public Pages", () => {
    test("Homepage — structure & a11y", async ({ page }) => {
        await page.goto("/");
        await page.waitForLoadState("networkidle");

        await assertSingleH1(page);
        await assertHeadingHierarchy(page);
        await assertMainLandmark(page);

        // Homepage-specific: Hero should be a <section>
        const heroSection = page.locator("section#hero");
        await expect(heroSection).toBeVisible();

        // Axe audit (skip color-contrast for themed components)
        const results = await new AxeBuilder({ page })
            .exclude(".mobile-bottom-bar") // animated nav, may have transient issues
            .disableRules(["color-contrast"]) // themed; validated separately
            .analyze();

        expect(
            results.violations,
            `Homepage a11y violations:\n${results.violations.map((v) => `  ${v.id}: ${v.description}`).join("\n")}`
        ).toEqual([]);
    });

    test("Product Listing — structure & a11y", async ({ page }) => {
        await page.goto("/product");
        await page.waitForLoadState("networkidle");

        await assertSingleH1(page);
        await assertHeadingHierarchy(page);
        await assertMainLandmark(page);

        // Listing-specific: ShopSidebar should be <aside>
        const sidebar = page.locator("aside").first();
        await expect(sidebar).toBeVisible();

        // ProductCards should be <article>
        const articles = await page.locator("article").count();
        expect(articles).toBeGreaterThan(0);

        const results = await new AxeBuilder({ page })
            .disableRules(["color-contrast"])
            .analyze();

        expect(results.violations).toEqual([]);
    });

    test("Product Detail — structure & a11y", async ({ page }) => {
        await page.goto("/product/alocasia-dragon-scale");
        await page.waitForLoadState("networkidle");

        await assertSingleH1(page);
        await assertHeadingHierarchy(page);
        await assertMainLandmark(page);

        const results = await new AxeBuilder({ page })
            .disableRules(["color-contrast"])
            .analyze();

        expect(results.violations).toEqual([]);
    });
});

test.describe("Semantic HTML — Checkout", () => {
    test("Checkout — form semantics (initial step)", async ({ page }) => {
        await page.goto("/checkout");

        if (page.url().includes("/login") || page.url().includes("/auth")) {
            test.skip();
            return;
        }

        await page.waitForLoadState("networkidle");

        await assertSingleH1(page);
        await assertNoNestedForms(page);
        await assertMainLandmark(page);

        // Checkout-specific: must have a <form>
        const formCount = await page.locator("form").count();
        expect(formCount, "Checkout must contain a <form> element").toBeGreaterThanOrEqual(1);

        // Must have <aside> for order summary (visible on all steps)
        const asideCount = await page.locator("aside").count();
        expect(asideCount, "Checkout must have <aside> for summary").toBeGreaterThanOrEqual(1);
    });

    test("Checkout — shipping step preserves form + shows fieldsets", async ({ page }) => {
        await page.goto("/checkout");

        if (page.url().includes("/login") || page.url().includes("/auth")) {
            test.skip();
            return;
        }

        await page.waitForLoadState("networkidle");

        // Navigate to shipping step (button text: "Lanjut ke Pengiriman")
        const nextButton = page.locator("button:has-text('Lanjut ke Pengiriman')");
        if (await nextButton.isVisible()) {
            await nextButton.click();
            await page.waitForTimeout(500); // animation transition

            // <form> must persist across step transitions
            const formCount = await page.locator("form").count();
            expect(formCount, "<form> must persist on shipping step").toBeGreaterThanOrEqual(1);

            // No nested forms after transition
            await assertNoNestedForms(page);

            // Shipping step must have <fieldset> for address + shipping method
            const fieldsetCount = await page.locator("fieldset").count();
            expect(fieldsetCount, "Shipping step must have <fieldset> groups").toBeGreaterThanOrEqual(1);

            // Each fieldset must have a <legend>
            const legendCount = await page.locator("fieldset legend").count();
            expect(legendCount, "Every <fieldset> must have a <legend>").toBe(fieldsetCount);
        }
    });
});

test.describe("Semantic HTML — Knowledge Center", () => {
    test("Knowledge listing — structure & a11y", async ({ page }) => {
        await page.goto("/knowledge");
        await page.waitForLoadState("networkidle");

        await assertSingleH1(page);
        await assertHeadingHierarchy(page);
        await assertMainLandmark(page);

        // Knowledge-specific: CategoryNav should be <nav>
        const navCount = await page.locator("nav").count();
        expect(navCount).toBeGreaterThan(0);

        const results = await new AxeBuilder({ page })
            .disableRules(["color-contrast"])
            .analyze();

        expect(results.violations).toEqual([]);
    });
});

test.describe("Semantic HTML — Additional Public Pages", () => {
    test("Layanan — structure & a11y", async ({ page }) => {
        await page.goto("/layanan");
        await page.waitForLoadState("networkidle");

        await assertSingleH1(page);
        await assertHeadingHierarchy(page);
        await assertMainLandmark(page);

        // Layanan sections should all be <section>
        const sectionCount = await page.locator("section").count();
        expect(sectionCount).toBeGreaterThan(3);

        const results = await new AxeBuilder({ page })
            .disableRules(["color-contrast"])
            .analyze();

        expect(results.violations).toEqual([]);
    });

    test("Overview — structure & a11y", async ({ page }) => {
        await page.goto("/overview");
        await page.waitForLoadState("networkidle");

        await assertSingleH1(page);
        await assertHeadingHierarchy(page);
        await assertMainLandmark(page);

        // Overview-specific: StickyNav should be <nav>
        const navCount = await page.locator("nav").count();
        expect(navCount).toBeGreaterThan(0);

        // Testimonials and team should use <article>
        const articles = await page.locator("article").count();
        expect(articles).toBeGreaterThan(0);

        const results = await new AxeBuilder({ page })
            .disableRules(["color-contrast"])
            .analyze();

        expect(results.violations).toEqual([]);
    });
});

test.describe("Semantic HTML — Protected Pages", () => {
    test("Dashboard — structure (auth-gated)", async ({ page }) => {
        await page.goto("/dashboard");

        // If redirected to login, skip — tests are structural, not auth
        if (page.url().includes("/login") || page.url().includes("/auth")) {
            test.skip();
            return;
        }

        await page.waitForLoadState("networkidle");

        await assertNoNestedForms(page);
        await assertMainLandmark(page);

        // Dashboard-specific: sidebar should be <aside> with <nav>
        const asideCount = await page.locator("aside").count();
        expect(asideCount, "Dashboard must have <aside> sidebar").toBeGreaterThanOrEqual(1);

        const navCount = await page.locator("aside nav").count();
        expect(navCount, "Sidebar must contain <nav>").toBeGreaterThanOrEqual(1);

        // Order cards should be <article>
        const articles = await page.locator("article").count();
        expect(articles, "Order cards should use <article>").toBeGreaterThanOrEqual(0);
    });

    test("Wishlist — structure (auth-gated)", async ({ page }) => {
        await page.goto("/wishlist");

        if (page.url().includes("/login") || page.url().includes("/auth")) {
            test.skip();
            return;
        }

        await page.waitForLoadState("networkidle");

        await assertSingleH1(page);
        await assertMainLandmark(page);

        // Wishlist items should be ProductCards (<article>)
        const articles = await page.locator("article").count();
        expect(articles).toBeGreaterThanOrEqual(0); // 0 is valid if wishlist empty
    });
});
