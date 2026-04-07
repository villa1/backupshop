"use server";

import { requireAdmin } from "@/shared/lib/auth/auth-helpers";
import { prisma } from "@/shared/lib/prisma";
import { revalidatePath } from "next/cache";
import { invalidate } from "@/shared/lib/cache-debug";
import { CACHE_TAGS } from "@/shared/lib/cache-tags";
import {
    dalUpdateArticleTx,
    dalDeleteArticleTx,
    dalBulkPublishTx,
    dalBulkUnpublishTx,
    type ArticleUpdateInput,
} from "@/shared/lib/data/article-write";
import { createAuditEntryTx, type AuditAction } from "@/shared/lib/data/audit-log";
import { getRecentAuditEntries, getArticleAuditLog } from "@/shared/lib/data/audit-log";
import {
    getAdminArticleList,
    getAdminArticleById,
    getArticleWriters,
    getArticleZones,
} from "@/shared/lib/data/admin-article-data";
import {
    adminUpdateArticleSchema,
    adminBulkActionSchema,
    adminArticleFilterSchema,
    type AdminArticleFilterInput,
} from "@/shared/lib/schemas/article-admin-schema";

// ══════════════════════════════════════════════════════════════
// Admin Article Actions — Phase 5
// ══════════════════════════════════════════════════════════════
// Auth: requireAdmin() (admin + super_admin)
// Scope: NO ownership filter (admin manages all articles)
// DAL: Delegates ALL writes to article-write.ts (same as writer)
// Audit: EVERY write creates audit log entry via $transaction
//
// INVARIANT (Adjustment #1):
//   Write + AuditLog = SINGLE $transaction (atomic)
//
// INVARIANT (Adjustment #2):
//   Bulk validation happens INSIDE transaction
// ══════════════════════════════════════════════════════════════

type ActionResult = {
    success: boolean;
    error?: string;
    data?: Record<string, unknown>;
};

// ── Helper: Safe admin identity extraction ──
// requireAdmin() guarantees id and role exist at runtime,
// but TS session type has both as optional.

function getActor(admin: { id?: string; role?: string }) {
    return { id: admin.id ?? "", role: admin.role ?? "admin" };
}

// ── Helper: Compute changed fields for audit metadata ──

function computeChangedFields(updated: Record<string, unknown>): string[] {
    return Object.keys(updated).filter((key) => {
        if (key === "articleId" || key === "expectedUpdatedAt") return false;
        return updated[key] !== undefined;
    });
}

// ── Helper: Revalidate article-related paths ──

function revalidateArticlePaths() {
    revalidatePath("/dashboard");
    revalidatePath("/knowledge");
    // Tag-based invalidation — clears 'use cache' data for article fetchers.
    // Without this, getCachedArticles() and getFeaturedArticle() can serve
    // stale data for up to 24 hours after admin publishes/edits an article.
    invalidate(CACHE_TAGS.ARTICLES, "revalidateArticlePaths");
}

// ══════════════════════════════════════════════════════════════
// WRITE ACTIONS (tx-bound with audit)
// ══════════════════════════════════════════════════════════════

export async function adminUpdateArticle(raw: unknown): Promise<ActionResult> {
    const actor = getActor(await requireAdmin());

    const parsed = adminUpdateArticleSchema.safeParse(raw);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message };
    }

    const { articleId, expectedUpdatedAt, ...updateFields } = parsed.data;

    const changedFields = computeChangedFields(updateFields);
    if (changedFields.length === 0) {
        return { success: true, data: { message: "Tidak ada perubahan" } };
    }

    // ALL reads + writes inside single tx to prevent stale read edge case
    try {
        await prisma.$transaction(async (tx) => {
            const existing = await tx.article.findUnique({
                where: { id: articleId },
                select: { id: true, updatedAt: true, title: true },
            });

            if (!existing) {
                throw new Error("Artikel tidak ditemukan");
            }

            // Concurrency guard — inside tx for consistency
            if (expectedUpdatedAt && existing.updatedAt.toISOString() !== expectedUpdatedAt) {
                throw new Error("Artikel telah diubah oleh pengguna lain. Refresh halaman dan coba lagi.");
            }

            await dalUpdateArticleTx(tx, articleId, updateFields as ArticleUpdateInput);
            await createAuditEntryTx(tx, {
                action: "article.update",
                targetType: "Article",
                targetId: articleId,
                actorId: actor.id,
                actorRole: actor.role,
                metadata: { changedFields, articleTitle: existing.title },
            });
        });

        revalidateArticlePaths();
        return { success: true, data: { articleId } };
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Gagal mengupdate artikel";
        return { success: false, error: message };
    }
}

export async function adminPublishArticle(articleId: string): Promise<ActionResult> {
    const actor = getActor(await requireAdmin());

    const article = await prisma.article.findUnique({
        where: { id: articleId },
        select: { id: true, zone: true, isPublished: true, title: true },
    });

    if (!article) return { success: false, error: "Artikel tidak ditemukan" };
    if (article.isPublished) return { success: false, error: "Artikel sudah dipublikasikan" };
    if (!article.zone) return { success: false, error: "Zone wajib diisi sebelum publish" };

    await prisma.$transaction(async (tx) => {
        await dalUpdateArticleTx(tx, articleId, {
            isPublished: true,
            publishedAt: new Date(),
        });
        await createAuditEntryTx(tx, {
            action: "article.publish",
            targetType: "Article",
            targetId: articleId,
            actorId: actor.id,
            actorRole: actor.role,
            metadata: { articleTitle: article.title },
        });
    });

    revalidateArticlePaths();
    return { success: true };
}

export async function adminUnpublishArticle(articleId: string): Promise<ActionResult> {
    const actor = getActor(await requireAdmin());

    const article = await prisma.article.findUnique({
        where: { id: articleId },
        select: { id: true, isPublished: true, title: true },
    });

    if (!article) return { success: false, error: "Artikel tidak ditemukan" };
    if (!article.isPublished) return { success: false, error: "Artikel sudah berstatus draft" };

    await prisma.$transaction(async (tx) => {
        await dalUpdateArticleTx(tx, articleId, { isPublished: false });
        await createAuditEntryTx(tx, {
            action: "article.unpublish",
            targetType: "Article",
            targetId: articleId,
            actorId: actor.id,
            actorRole: actor.role,
            metadata: { articleTitle: article.title },
        });
    });

    revalidateArticlePaths();
    return { success: true };
}

export async function adminDeleteArticle(articleId: string): Promise<ActionResult> {
    const actor = getActor(await requireAdmin());

    const article = await prisma.article.findUnique({
        where: { id: articleId },
        select: { id: true, title: true, author: true, slug: true },
    });

    if (!article) return { success: false, error: "Artikel tidak ditemukan" };

    await prisma.$transaction(async (tx) => {
        await dalDeleteArticleTx(tx, articleId);
        await createAuditEntryTx(tx, {
            action: "article.delete",
            targetType: "Article",
            targetId: articleId,
            actorId: actor.id,
            actorRole: actor.role,
            metadata: {
                articleTitle: article.title,
                articleSlug: article.slug,
                articleAuthor: article.author,
            },
        });
    });

    revalidateArticlePaths();
    return { success: true };
}

// ══════════════════════════════════════════════════════════════
// BULK ACTIONS (in-transaction validation — Adjustment #2)
// ══════════════════════════════════════════════════════════════

export async function adminBulkPublish(raw: unknown): Promise<ActionResult> {
    const actor = getActor(await requireAdmin());

    const parsed = adminBulkActionSchema.safeParse(raw);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message };
    }

    const { ids } = parsed.data;

    try {
        const result = await prisma.$transaction(async (tx) => {
            const articles = await tx.article.findMany({
                where: { id: { in: ids } },
                select: { id: true, zone: true, isPublished: true, title: true },
            });

            if (articles.length !== ids.length) {
                const foundIds = new Set(articles.map((a) => a.id));
                const missing = ids.filter((id) => !foundIds.has(id));
                throw new Error(`Artikel tidak ditemukan: ${missing.join(", ")}`);
            }

            const missingZone = articles.filter((a) => !a.zone);
            if (missingZone.length > 0) {
                const titles = missingZone.map((a) => a.title).join(", ");
                throw new Error(`Zone wajib diisi sebelum publish: ${titles}`);
            }

            const toPublish = articles.filter((a) => !a.isPublished);
            if (toPublish.length === 0) {
                return { skipped: true, count: 0 };
            }

            const now = new Date();
            await dalBulkPublishTx(tx, toPublish.map((a) => a.id), now);

            await createAuditEntryTx(tx, {
                action: "article.bulk_publish",
                targetType: "Article",
                targetId: toPublish[0].id,
                actorId: actor.id,
                actorRole: actor.role,
                metadata: {
                    articleIds: toPublish.map((a) => a.id),
                    count: toPublish.length,
                },
            });

            return { skipped: false, count: toPublish.length };
        });

        revalidateArticlePaths();

        if (result.skipped) {
            return { success: true, data: { message: "Semua artikel sudah dipublikasikan" } };
        }

        return {
            success: true,
            data: { count: result.count, message: `${result.count} artikel berhasil dipublikasikan` },
        };
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Gagal publish artikel";
        return { success: false, error: message };
    }
}

export async function adminBulkUnpublish(raw: unknown): Promise<ActionResult> {
    const actor = getActor(await requireAdmin());

    const parsed = adminBulkActionSchema.safeParse(raw);
    if (!parsed.success) {
        return { success: false, error: parsed.error.issues[0].message };
    }

    const { ids } = parsed.data;

    try {
        const result = await prisma.$transaction(async (tx) => {
            const articles = await tx.article.findMany({
                where: { id: { in: ids } },
                select: { id: true, isPublished: true, title: true },
            });

            if (articles.length !== ids.length) {
                const foundIds = new Set(articles.map((a) => a.id));
                const missing = ids.filter((id) => !foundIds.has(id));
                throw new Error(`Artikel tidak ditemukan: ${missing.join(", ")}`);
            }

            const toUnpublish = articles.filter((a) => a.isPublished);
            if (toUnpublish.length === 0) {
                return { skipped: true, count: 0 };
            }

            await dalBulkUnpublishTx(tx, toUnpublish.map((a) => a.id));

            await createAuditEntryTx(tx, {
                action: "article.bulk_unpublish",
                targetType: "Article",
                targetId: toUnpublish[0].id,
                actorId: actor.id,
                actorRole: actor.role,
                metadata: {
                    articleIds: toUnpublish.map((a) => a.id),
                    count: toUnpublish.length,
                },
            });

            return { skipped: false, count: toUnpublish.length };
        });

        revalidateArticlePaths();

        if (result.skipped) {
            return { success: true, data: { message: "Semua artikel sudah berstatus draft" } };
        }

        return {
            success: true,
            data: { count: result.count, message: `${result.count} artikel berhasil di-unpublish` },
        };
    } catch (err: unknown) {
        const message = err instanceof Error ? err.message : "Gagal unpublish artikel";
        return { success: false, error: message };
    }
}

// ══════════════════════════════════════════════════════════════
// READ ACTIONS (no tx needed)
// ══════════════════════════════════════════════════════════════

export async function fetchAdminArticleList(raw?: unknown) {
    await requireAdmin();

    let opts: AdminArticleFilterInput | undefined;
    if (raw) {
        const parsed = adminArticleFilterSchema.safeParse(raw);
        if (parsed.success) opts = parsed.data;
    }

    const articles = await getAdminArticleList(opts);

    return articles.map((a) => ({
        id: a.id,
        title: a.title,
        slug: a.slug,
        author: a.author,
        writerName: a.authorProfile.shortName,
        authorProfileId: a.authorProfileId,
        category: a.category,
        zone: a.zone,
        status: a.isPublished ? ("published" as const) : ("draft" as const),
        isFeatured: a.isFeatured,
        readTime: a.readTime,
        date: a.createdAt.toISOString(),
        updatedAt: a.updatedAt.toISOString(),
    }));
}

export async function fetchAdminArticleById(articleId: string) {
    await requireAdmin();
    return getAdminArticleById(articleId);
}

export async function fetchRecentAuditLog(take?: number) {
    await requireAdmin();
    const entries = await getRecentAuditEntries({ take: take ?? 50 });

    return entries.map((e) => ({
        id: e.id,
        action: e.action as AuditAction,
        targetType: e.targetType,
        targetId: e.targetId,
        actorId: e.actorId,
        actorRole: e.actorRole,
        metadata: e.metadata as Record<string, unknown> | null,
        createdAt: e.createdAt.toISOString(),
    }));
}

export async function fetchArticleAuditLog(articleId: string) {
    await requireAdmin();
    const entries = await getArticleAuditLog(articleId);

    return entries.map((e) => ({
        id: e.id,
        action: e.action as AuditAction,
        actorId: e.actorId,
        actorRole: e.actorRole,
        metadata: e.metadata as Record<string, unknown> | null,
        createdAt: e.createdAt.toISOString(),
    }));
}

export async function fetchArticleWriters() {
    await requireAdmin();
    return getArticleWriters();
}

export async function fetchArticleZones() {
    await requireAdmin();
    return getArticleZones();
}
