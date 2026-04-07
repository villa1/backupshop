import "server-only";
import { prisma, type TransactionClient } from "@/shared/lib/prisma";
import { sanitizeHtml } from "@/shared/lib/utils/sanitize";
import { normalizeArticleHtml, logNormalizationDiff } from "@/shared/lib/utils/normalize-html";
import { calculateReadTimeMinutes, formatReadTime } from "@/shared/lib/utils/read-time";

// ══════════════════════════════════════════════════════════════
// Article Write DAL — ENFORCED NORMALIZATION + SANITIZATION BOUNDARY
// ══════════════════════════════════════════════════════════════
// INVARIANT: ALL Article content writes pass through this layer.
//   → normalizeArticleFields() applied first (structure stabilization)
//   → sanitizeArticleFields() applied second (security enforcement)
//   → readTime auto-computed from processed content
//   → No caller bypass possible (writer, admin, script, API)
//
// This is the LOWEST enforcement point before DB.
//
// Pipeline: Tiptap HTML → normalize → sanitize → DB
//
// Phase 5 Extension:
//   → dal*Tx variants accept TransactionClient for atomic
//     operations (admin actions + audit log in single tx).
//   → Shared build helpers ensure ZERO logic divergence.
//
// Phase 6.1 Hardening:
//   → normalizeArticleHtml() stabilizes HTML structure before sanitize
//   → Deterministic: normalize(x) === normalize(normalize(x))
//   → <img> src paths cleaned for reliable orphan detection (Phase 7)
//   → Empty nodes stripped at DAL boundary
// ══════════════════════════════════════════════════════════════

// ── Types ──

type ArticleCreateInput = {
    slug: string;
    title: string;
    subtitle: string;
    content: string;
    category: string;
    zone: string | null;
    author: string;
    authorProfileId: string;
    heroImage: string;
    heroImageAlt: string;
    mobileSpecimenImage?: string | null;
    mobileSpecimenLabel?: string | null;
    specs: unknown; // JSON — Zod-validated upstream
    isPublished: boolean;
    isFeatured: boolean;
    sortOrder: number;
    publishedAt?: Date | null;
};

type ArticleUpdateInput = {
    title?: string;
    subtitle?: string;
    content?: string;
    category?: string;
    zone?: string | null;
    slug?: string;
    heroImage?: string;
    heroImageAlt?: string;
    mobileSpecimenImage?: string | null;
    mobileSpecimenLabel?: string | null;
    specs?: unknown;
    isPublished?: boolean;
    isFeatured?: boolean;
    sortOrder?: number;
    publishedAt?: Date | null;
};

// Re-export types for admin action layer
export type { ArticleCreateInput, ArticleUpdateInput };

// ── Internal: Normalize HTML structure (Phase 6.1) ──
// Runs BEFORE sanitize to stabilize Tiptap output.
// See: normalize-html.ts for full operation list.

function normalizeArticleFields(
    data: Record<string, unknown>,
): Record<string, unknown> {
    const normalized = { ...data };

    // Content: normalize Tiptap HTML structure
    if (typeof normalized.content === "string") {
        const original = normalized.content;
        normalized.content = normalizeArticleHtml(original);
        logNormalizationDiff(original, normalized.content as string);
    }

    return normalized;
}

// ── Internal: Sanitize all text fields that could contain HTML ──

function sanitizeArticleFields(
    data: Record<string, unknown>,
): Record<string, unknown> {
    const sanitized = { ...data };

    // Content: always sanitize (primary XSS vector)
    if (typeof sanitized.content === "string") {
        sanitized.content = sanitizeHtml(sanitized.content);
    }

    // Subtitle: sanitize (could contain HTML from rich text paste)
    if (typeof sanitized.subtitle === "string") {
        sanitized.subtitle = sanitizeHtml(sanitized.subtitle);
    }

    return sanitized;
}

// ── Internal: Compute readTime from sanitized content ──

function computeReadTime(content: string): string {
    const minutes = calculateReadTimeMinutes(content);
    return formatReadTime(minutes);
}

// ══════════════════════════════════════════════════════════════
// Shared Build Helpers — SINGLE SOURCE OF TRUTH
// ══════════════════════════════════════════════════════════════
// Both dal* and dal*Tx call these to guarantee zero divergence.

function buildCreateData(input: ArticleCreateInput) {
    // Pipeline: normalize → sanitize (order matters)
    const normalized = normalizeArticleFields(input as Record<string, unknown>);
    const sanitized = sanitizeArticleFields(normalized);
    const readTime = computeReadTime(sanitized.content as string);

    return {
        slug: sanitized.slug as string,
        title: sanitized.title as string,
        subtitle: sanitized.subtitle as string,
        content: sanitized.content as string,
        category: sanitized.category as string,
        zone: (sanitized.zone as string | null) ?? null,
        author: sanitized.author as string,
        authorProfileId: sanitized.authorProfileId as string,
        heroImage: sanitized.heroImage as string,
        heroImageAlt: sanitized.heroImageAlt as string,
        mobileSpecimenImage: (sanitized.mobileSpecimenImage as string | null) ?? null,
        mobileSpecimenLabel: (sanitized.mobileSpecimenLabel as string | null) ?? null,
        readTime,
        specs: sanitized.specs as Parameters<typeof prisma.article.create>[0]["data"]["specs"],
        isPublished: sanitized.isPublished as boolean,
        isFeatured: sanitized.isFeatured as boolean,
        publishedAt: (sanitized.publishedAt as Date | null) ?? null,
        sortOrder: sanitized.sortOrder as number,
    };
}

function buildUpdateData(input: ArticleUpdateInput) {
    // Pipeline: normalize → sanitize (order matters)
    const normalized = normalizeArticleFields(input as Record<string, unknown>);
    const sanitized = sanitizeArticleFields(normalized);
    const updateData: Record<string, unknown> = { ...sanitized };

    // Auto-recompute readTime when content changes
    if (typeof sanitized.content === "string") {
        updateData.readTime = computeReadTime(sanitized.content);
    }

    return updateData;
}

// ══════════════════════════════════════════════════════════════
// Standard DAL — uses global prisma client
// ══════════════════════════════════════════════════════════════
// Used by: writer-actions.ts (writer's own article operations)

export async function dalCreateArticle(input: ArticleCreateInput) {
    return prisma.article.create({
        data: buildCreateData(input),
        select: { id: true, slug: true },
    });
}

export async function dalUpdateArticle(
    articleId: string,
    input: ArticleUpdateInput,
) {
    return prisma.article.update({
        where: { id: articleId },
        data: buildUpdateData(input),
    });
}

export async function dalDeleteArticle(articleId: string) {
    return prisma.article.delete({
        where: { id: articleId },
    });
}

// ══════════════════════════════════════════════════════════════
// Transaction-Safe DAL — accepts TransactionClient
// ══════════════════════════════════════════════════════════════
// Used by: article-admin-actions.ts (admin ops within $transaction)
// INVARIANT: Same build logic as standard DAL (zero divergence)

export async function dalCreateArticleTx(
    tx: TransactionClient,
    input: ArticleCreateInput,
) {
    return tx.article.create({
        data: buildCreateData(input),
        select: { id: true, slug: true },
    });
}

export async function dalUpdateArticleTx(
    tx: TransactionClient,
    articleId: string,
    input: ArticleUpdateInput,
) {
    return tx.article.update({
        where: { id: articleId },
        data: buildUpdateData(input),
    });
}

export async function dalDeleteArticleTx(
    tx: TransactionClient,
    articleId: string,
) {
    return tx.article.delete({
        where: { id: articleId },
    });
}

// ══════════════════════════════════════════════════════════════
// Bulk Write DAL — Transaction-Safe
// ══════════════════════════════════════════════════════════════
//
// ⚠️  WARNING — RESTRICTED SURFACE AREA
//
// These bulk operations INTENTIONALLY bypass sanitize/build logic.
// They ONLY mutate system-controlled boolean/timestamp fields.
//
// ❌ DO NOT add content fields (title, content, subtitle, etc.)
// ❌ DO NOT add user-supplied fields (slug, heroImage, etc.)
// ❌ DO NOT extend the function signatures with additional data params
//
// If you need to bulk-update content fields, you MUST call
// dalUpdateArticleTx() in a loop inside a single $transaction.
//
// These exist solely to enforce the single-write-gateway invariant —
// even bulk updateMany MUST go through DAL, not raw tx.article.
// ══════════════════════════════════════════════════════════════

/**
 * Bulk publish articles by IDs.
 * ONLY sets isPublished=true + publishedAt. No content fields.
 * Must be called inside a $transaction.
 */
export async function dalBulkPublishTx(
    tx: TransactionClient,
    ids: string[],
    publishedAt: Date,
) {
    return tx.article.updateMany({
        where: {
            id: { in: ids },
            isPublished: false,
        },
        data: {
            isPublished: true,
            publishedAt,
        },
    });
}

/**
 * Bulk unpublish articles by IDs.
 * ONLY sets isPublished=false. No content fields.
 * Must be called inside a $transaction.
 */
export async function dalBulkUnpublishTx(
    tx: TransactionClient,
    ids: string[],
) {
    return tx.article.updateMany({
        where: {
            id: { in: ids },
            isPublished: true,
        },
        data: {
            isPublished: false,
        },
    });
}

