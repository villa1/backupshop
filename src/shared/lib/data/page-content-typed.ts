import "server-only";
import { z } from "zod";
import { getPageContent } from "./page-content";
import { migratePageContent } from "./page-content-migrations";
import { PAGE_REGISTRY } from "../schemas/page-registry";
import { sectionSchemaRegistry } from "../schemas/homepage-sections";
import { productsSectionSchemaRegistry } from "../schemas/products-sections";
import { layananSectionSchemaRegistry } from "../schemas/layanan-sections";
import { overviewSectionSchemaRegistry } from "../schemas/overview-sections";
import { knowledgeSectionSchemaRegistry } from "../schemas/knowledge-sections";
import { portfolioSectionSchemaRegistry } from "../schemas/portfolio-sections";
import { globalSectionSchemaRegistry } from "../schemas/global-sections";

// ══════════════════════════════════════════════════════════
// Typed Page Content — Strict Contract Enforcement
// ══════════════════════════════════════════════════════════
//
// This module provides type-safe, runtime-validated page content fetchers.
// Each function:
//   1. Fetches raw JSON from DB via getPageContent()
//   2. Validates every section strictly via Zod schema.parse()
//   3. Throws on missing page OR missing section (hard fail)
//   4. Returns fully typed data (no `as any`, no fallbacks)
//
// Rule: DB = single source of truth.
//   - Missing page → CRASH
//   - Missing section → CRASH
//   - Invalid section data → CRASH
//   - No schema.parse({}) fallback. Ever.

// ── Helper: validate all sections of a page against its registry ──

function validateSections<T extends Record<string, z.ZodTypeAny>>(
    raw: Record<string, unknown>,
    registry: T,
    pageKey: string
): { [K in keyof T]: z.infer<T[K]> } {
    const result = {} as Record<string, unknown>;

    for (const [sectionKey, schema] of Object.entries(registry)) {
        const sectionData = raw[sectionKey];

        // Section missing from DB → HARD CRASH.
        // DB is the source of truth. If a section is in the registry,
        // it MUST exist in the DB. Fix the seed, not the runtime.
        if (sectionData === undefined || sectionData === null) {
            throw new Error(
                `CMS contract violation: page "${pageKey}", section "${sectionKey}" — ` +
                `section missing from DB. Run "npx prisma db seed" to populate.`
            );
        }

        // Data exists in DB → validate strictly. Invalid data = HARD CRASH.
        try {
            result[sectionKey] = schema.parse(sectionData);
        } catch (err) {
            console.error(
                `[CMS] FATAL: Section "${sectionKey}" in page "${pageKey}" — DB data does not match schema.`,
                err instanceof z.ZodError ? err.flatten() : err
            );
            throw new Error(
                `CMS contract violation: page "${pageKey}", section "${sectionKey}" — ` +
                `DB data fails schema validation. Fix seed data or CMS content.`
            );
        }
    }

    return result as { [K in keyof T]: z.infer<T[K]> };
}

// ── Hard-fail fetcher (no silent fallback) ──

async function getValidatedPageContent<T extends Record<string, z.ZodTypeAny>>(
    pageKey: string,
    registry: T,
    targetVersion: number
): Promise<{ [K in keyof T]: z.infer<T[K]> }> {
    const raw = await getPageContent(pageKey);

    if (!raw) {
        throw new Error(
            `CMS data missing: page "${pageKey}" not found in database. Run "npx prisma db seed" to populate.`
        );
    }

    // Auto-migrate if DB content version is behind registry version
    let content = raw.content;
    const dbVersion = raw.contentVersion;

    if (dbVersion !== targetVersion) {
        content = migratePageContent(pageKey, dbVersion, targetVersion, content);
    }

    return validateSections(content, registry, pageKey);
}

// ══════════════════════════════════════════════════════════
// PUBLIC API — one typed fetcher per page
// ══════════════════════════════════════════════════════════

/** Homepage — 12 sections, fully typed */
export function getHomepageContent() {
    return getValidatedPageContent("homepage", sectionSchemaRegistry, PAGE_REGISTRY.homepage.version);
}
export type HomepageSections = Awaited<ReturnType<typeof getHomepageContent>>;

/** Products — 2 sections */
export function getProductsContent() {
    return getValidatedPageContent("products", productsSectionSchemaRegistry, PAGE_REGISTRY.products.version);
}
export type ProductsSections = Awaited<ReturnType<typeof getProductsContent>>;

/** Layanan — 11 sections */
export function getLayananContent() {
    return getValidatedPageContent("layanan", layananSectionSchemaRegistry, PAGE_REGISTRY.layanan.version);
}
export type LayananSections = Awaited<ReturnType<typeof getLayananContent>>;

/** Overview — 12 sections */
export function getOverviewContent() {
    return getValidatedPageContent("overview", overviewSectionSchemaRegistry, PAGE_REGISTRY.overview.version);
}
export type OverviewSections = Awaited<ReturnType<typeof getOverviewContent>>;

/** Knowledge — 9 sections */
export function getKnowledgeContent() {
    return getValidatedPageContent("knowledge-page", knowledgeSectionSchemaRegistry, PAGE_REGISTRY["knowledge-page"].version);
}
export type KnowledgeSections = Awaited<ReturnType<typeof getKnowledgeContent>>;

/** Portfolio — 6 sections */
export function getPortfolioContent() {
    return getValidatedPageContent("portfolio-page", portfolioSectionSchemaRegistry, PAGE_REGISTRY["portfolio-page"].version);
}
export type PortfolioSections = Awaited<ReturnType<typeof getPortfolioContent>>;

/** Navbar (global) — 1 section */
export function getNavbarContent() {
    return getValidatedPageContent("navbar", globalSectionSchemaRegistry, PAGE_REGISTRY.navbar.version);
}
export type NavbarSections = Awaited<ReturnType<typeof getNavbarContent>>;
