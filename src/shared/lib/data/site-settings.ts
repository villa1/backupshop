import "server-only";
import { prisma } from "@/shared/lib/prisma";
import type { SettingKey } from "@/shared/lib/validations/settings";
import { SETTING_DEFAULTS, SETTING_VALUE_SCHEMAS } from "@/shared/lib/validations/settings";
import { logger } from "@/shared/lib/logger";

// ══════════════════════════════════════════════════════════════
// Site Settings DAL — Data Access Layer (Phase 7.3 Hardened)
// ══════════════════════════════════════════════════════════════
// Key-value store for business configuration.
// Separate domain from PageContent (CMS) — see schema.prisma comments.
//
// Invariants:
//   1. Explicit select (no select *)
//   2. server-only import guard
//   3. Optimistic locking via updatedAt comparison
//   4. Audit trail via SiteSettingHistory on every mutation
//   5. Read-layer validation: safeParse DB values, fallback to defaults on corruption
//   6. Schema migration engine: migrateValue() for backward-compatible schema evolution

const CURRENT_SCHEMA_VERSION = 1;

/**
 * Schema migration engine.
 * When CURRENT_SCHEMA_VERSION is bumped, add migration cases here.
 *
 * Example: adding 'instagram' field to shop settings in version 2:
 *   if (key === "shop" && fromVersion < 2) {
 *     migrated = { ...migrated, instagram: "" };
 *   }
 */
function migrateValue(
    key: SettingKey,
    value: Record<string, string>,
    fromVersion: number
): Record<string, string> {
    let migrated = { ...value };

    // ── Migration cases (add new cases as CURRENT_SCHEMA_VERSION increases) ──
    // if (key === "shop" && fromVersion < 2) {
    //   migrated = { ...migrated, instagram: "" };
    // }

    if (fromVersion < CURRENT_SCHEMA_VERSION) {
        logger.info("settings", "SCHEMA_MIGRATED", { key, fromVersion, toVersion: CURRENT_SCHEMA_VERSION });
    }

    return migrated;
}

/**
 * Self-healing read: migrate old versions, then validate against Zod schema.
 * If corrupted/legacy → return defaults silently (no crash in production).
 */
function safeParseValue(key: SettingKey, rawValue: unknown, version: number = CURRENT_SCHEMA_VERSION): Record<string, string> {
    const schema = SETTING_VALUE_SCHEMAS[key];
    if (!schema) return SETTING_DEFAULTS[key];

    // Step 1: Apply schema migrations if version is outdated
    let value = rawValue as Record<string, string>;
    if (version < CURRENT_SCHEMA_VERSION) {
        value = migrateValue(key, value, version);
    }

    // Step 2: Validate migrated value against current schema
    const result = schema.safeParse(value);
    if (result.success) return value;

    // Log warning but don't crash — return safe defaults
    logger.warn("settings", "CORRUPTED_VALUE", { key });
    return SETTING_DEFAULTS[key];
}

export type SettingRecord = {
    key: string;
    value: Record<string, string>;
    version: number;
    updatedAt: string; // ISO string for serialization across server→client boundary
};

/** Fetch all site settings — returns defaults merged with DB values */
export async function getAllSiteSettings(): Promise<Record<string, SettingRecord>> {
    const rows = await prisma.siteSetting.findMany({
        select: { key: true, value: true, version: true, updatedAt: true },
    });

    const result: Record<string, SettingRecord> = {};

    for (const key of Object.keys(SETTING_DEFAULTS) as SettingKey[]) {
        const dbRow = rows.find((r) => r.key === key);
        result[key] = {
            key,
            value: dbRow ? safeParseValue(key, dbRow.value, dbRow.version) : SETTING_DEFAULTS[key],
            version: dbRow?.version ?? 1,
            updatedAt: (dbRow?.updatedAt ?? new Date()).toISOString(),
        };
    }

    return result;
}

/** Fetch a single setting by key — returns default if not in DB */
export async function getSiteSettingByKey(key: SettingKey): Promise<SettingRecord> {
    const row = await prisma.siteSetting.findUnique({
        where: { key },
        select: { key: true, value: true, version: true, updatedAt: true },
    });

    return {
        key,
        value: row ? safeParseValue(key, row.value, row.version) : SETTING_DEFAULTS[key],
        version: row?.version ?? 1,
        updatedAt: (row?.updatedAt ?? new Date()).toISOString(),
    };
}

/**
 * Upsert a setting with optimistic locking + audit trail.
 *
 * @param key - Setting key (shop, shipping, payment)
 * @param value - New value object
 * @param expectedUpdatedAt - ISO string from client (optimistic lock check)
 * @param actor - { id, role } of admin performing the change
 * @returns { key, version } on success, null if stale
 */
export async function upsertSiteSetting(
    key: SettingKey,
    value: Record<string, string>,
    expectedUpdatedAt: string | null,
    actor: { id: string; role: string }
): Promise<{ key: string; version: number } | null> {
    return prisma.$transaction(async (tx) => {
        // Step 1: Read current row (if exists)
        const current = await tx.siteSetting.findUnique({
            where: { key },
            select: { value: true, version: true, updatedAt: true },
        });

        // Step 2: Optimistic lock check (only if row exists and caller sent expectedUpdatedAt)
        if (current && expectedUpdatedAt) {
            const currentIso = current.updatedAt.toISOString();
            if (currentIso !== expectedUpdatedAt) {
                return null; // Stale — another admin modified this setting
            }
        }

        const newVersion = current ? current.version + 1 : 1;
        const previousValue = current?.value ?? SETTING_DEFAULTS[key];

        // Step 3: Upsert the setting
        await tx.siteSetting.upsert({
            where: { key },
            create: { key, value, version: newVersion },
            update: { value, version: newVersion },
        });

        // Step 4: Write audit trail
        await tx.siteSettingHistory.create({
            data: {
                settingKey: key,
                previousValue: previousValue,
                newValue: value,
                actorId: actor.id,
                actorRole: actor.role,
            },
        });

        return { key, version: newVersion };
    });
}
