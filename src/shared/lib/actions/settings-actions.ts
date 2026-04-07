"use server";

import { requireAdmin } from "@/shared/lib/auth/auth-helpers";
import { getAllSiteSettings, upsertSiteSetting } from "@/shared/lib/data/site-settings";
import {
    updateSettingSchema,
    SETTING_VALUE_SCHEMAS,
    type SettingKey,
} from "@/shared/lib/validations/settings";
import { invalidate } from "@/shared/lib/cache-debug";
import { CACHE_TAGS, type StaticCacheTag } from "@/shared/lib/cache-tags";
import { logger } from "@/shared/lib/logger";
import { z } from "zod";

// Map setting keys to their granular cache tags
const SETTING_KEY_TO_TAG: Record<string, StaticCacheTag> = {
    shop: CACHE_TAGS.SETTINGS_SHOP,
    shipping: CACHE_TAGS.SETTINGS_SHIPPING,
    payment: CACHE_TAGS.SETTINGS_PAYMENT,
};

// ══════════════════════════════════════════════════════════════
// Settings Admin Server Actions — Phase 7.3 (Hardened)
// ══════════════════════════════════════════════════════════════
// Invariants:
//   1. requireAdmin() — RBAC gate on every action
//   2. 2-step Zod validation (envelope + per-key value schema)
//   3. Optimistic locking via expectedUpdatedAt
//   4. Audit trail written atomically in same transaction
//   5. Cache invalidation after successful write

type ActionResult =
    | { success: true }
    | { success: false; error: string };

/** Fetch all settings — returns merged defaults + DB overrides */
export async function fetchSettingsAction() {
    await requireAdmin();
    return getAllSiteSettings();
}

/** Extended schema with optimistic lock field */
const updateSettingWithLockSchema = updateSettingSchema.extend({
    expectedUpdatedAt: z.string().nullable().default(null),
});

/** Update a single setting group with optimistic locking + audit trail */
export async function updateSettingAction(
    data: Record<string, unknown>
): Promise<ActionResult> {
    await requireAdmin();

    // Step 1: Validate envelope (key + value + expectedUpdatedAt)
    const parsed = updateSettingWithLockSchema.safeParse(data);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message };
    }

    const { key, value, expectedUpdatedAt } = parsed.data;

    // Step 2: Validate value shape against per-key schema
    const valueSchema = SETTING_VALUE_SCHEMAS[key as SettingKey];
    if (!valueSchema) {
        return { success: false, error: `Key pengaturan "${key}" tidak dikenali` };
    }

    const valueResult = valueSchema.safeParse(value);
    if (!valueResult.success) {
        const issue = (valueResult as { success: false; error: { issues: { message: string }[] } }).error.issues[0];
        return { success: false, error: issue?.message ?? "Nilai tidak valid" };
    }

    // Step 3: Get current admin user for audit trail
    const adminUser = await requireAdmin();
    const actorId = adminUser.id ?? "unknown";
    const actorRole = adminUser.role ?? "admin";

    // Step 4: Persist with optimistic lock check + audit trail
    try {
        const result = await upsertSiteSetting(
            key as SettingKey,
            value,
            expectedUpdatedAt,
            { id: actorId, role: actorRole }
        );

        if (!result) {
            return {
                success: false,
                error: "Data sudah diubah oleh admin lain. Silakan refresh halaman dan coba lagi.",
            };
        }

        // Granular: only bust the specific setting key's cache
        const keyTag = SETTING_KEY_TO_TAG[key];
        if (keyTag) invalidate(keyTag, `updateSettingAction:${key}`);
        // Parent: also bust the "all settings" cache (for getPublicSettings)
        invalidate(CACHE_TAGS.SETTINGS, "updateSettingAction");

        logger.info("settings", "SETTING_UPDATED", { key, version: result.version });
        return { success: true };
    } catch (error) {
        logger.error("settings", "UPDATE_FAILED", {
            key,
            error: error instanceof Error ? error.message : "Unknown error",
        });
        return { success: false, error: "Gagal menyimpan pengaturan" };
    }
}
