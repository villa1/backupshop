import "server-only";

// ══════════════════════════════════════════════════════════
// CMS Content Migration Layer
// ══════════════════════════════════════════════════════════
//
// When a page's Zod schema evolves (new fields, renames, restructures),
// existing DB data may not match the new schema. Instead of requiring
// a manual reseed, this module provides explicit migration functions
// that transform old content to the new structure.
//
// HOW TO USE:
//   1. Update the Zod schema in *-sections.ts
//   2. Bump `version` in PAGE_REGISTRY (e.g., 1 → 2)
//   3. Add a migration function below for {pageKey}[oldVersion]
//   4. The read path auto-migrates before Zod validation
//
// RULES:
//   - Migrations are sequential: v1 → v2 → v3 (never skip)
//   - Each migration receives the FULL page content JSON, not just one section
//   - Missing migration function = hard error (by design)
//   - Migrations are idempotent-safe (run multiple times, same result)
//   - Migration functions receive Readonly input — do NOT mutate, return a new object
//   - Input is deep-cloned before migration chain to prevent mutation leaks

type MigrationFn = (data: Readonly<Record<string, unknown>>) => Record<string, unknown>;

/**
 * Registry of migration functions per page.
 *
 * Key format: `migrations[pageKey][fromVersion]`
 * Value: function that transforms content from `fromVersion` to `fromVersion + 1`
 *
 * Example: When knowledge-page schema changes from v1 to v2:
 *
 * ```ts
 * "knowledge-page": {
 *   1: (data) => {
 *     // v1 → v2: rename knowledge_hero.title → knowledge_hero.headingLine1
 *     const hero = data.knowledge_hero as Record<string, unknown> | undefined;
 *     if (hero && "title" in hero) {
 *       hero.headingLine1 = hero.title;
 *       delete hero.title;
 *     }
 *     return data;
 *   },
 * },
 * ```
 */
const migrations: Record<string, Record<number, MigrationFn>> = {
    // All pages currently at v1 — no migrations needed yet.
    // Add entries here when bumping page versions in PAGE_REGISTRY.
};

/**
 * Sequentially migrate page content from `fromVersion` to `toVersion`.
 *
 * @throws Error if a required migration function is missing
 */
export function migratePageContent(
    pageKey: string,
    fromVersion: number,
    toVersion: number,
    data: Record<string, unknown>
): Record<string, unknown> {
    if (fromVersion === toVersion) return data;

    if (fromVersion > toVersion) {
        throw new Error(
            `CMS migration error: page "${pageKey}" has contentVersion ${fromVersion} ` +
            `but registry expects ${toVersion}. DB version is NEWER than code — ` +
            `was a rollback deployed without a data migration?`
        );
    }

    let current = fromVersion;
    let migrated = structuredClone(data); // deep copy to prevent mutation leaks

    while (current < toVersion) {
        const fn = migrations[pageKey]?.[current];
        if (!fn) {
            throw new Error(
                `CMS migration error: page "${pageKey}" needs migration from v${current} → v${current + 1}, ` +
                `but no migration function is registered. Add one to page-content-migrations.ts.`
            );
        }

        migrated = fn(migrated);
        current++;
    }

    return migrated;
}
