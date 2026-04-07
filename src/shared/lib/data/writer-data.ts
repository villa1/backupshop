import "server-only";
import { prisma } from "@/shared/lib/prisma";
import { ARTICLE_FULL_SELECT } from "./article-select";

// ══════════════════════════════════════════════════════════════
// Writer Data Access Layer — Scoped Queries
// ══════════════════════════════════════════════════════════════
// Rule: Writer sees ONLY own articles (authorProfileId = userId).
// Rule: All queries use explicit `select` for performance.
// Rule: StaffProfile resolution is separate (fail-fast pattern).

// ── Resolve StaffProfile from User ID ──

/**
 * Returns the writer's StaffProfile if it exists.
 * StaffProfile.id === User.id (shared PK).
 * Returns null if writer has no StaffProfile → caller must show error.
 */
export async function resolveStaffProfile(userId: string) {
    return prisma.staffProfile.findUnique({
        where: { id: userId },
        select: {
            id: true,
            shortName: true,
            title: true,
            staffRole: true,
        },
    });
}

// ── User Account Data (for profile view) ──

/**
 * Pure data query — returns account-level fields for profile display.
 * No auth guard — caller (Server Action) handles auth.
 * Phase 4 target: wrap with 'use cache' + cacheTag("user-profile", userId).
 */
export async function getUserAccountData(userId: string) {
    const account = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            name: true,
            email: true,
            phone: true,
        },
    });

    if (!account) return null;

    return {
        name: account.name ?? "",
        email: account.email,
        phone: account.phone ?? "",
    };
}

// ── Staff Profile Detail (for profile view) ──

/**
 * Expanded StaffProfile query — includes bio, avatar, badge for profile UI.
 * Separate from resolveStaffProfile (lean, 4 callers) to avoid overfetch.
 * No auth guard — caller (Server Action) handles auth.
 *
 * Assumes StaffProfile.id === User.id (shared PK, 1:1 mapping).
 * Phase 4 target: wrap with 'use cache' + cacheTag("staff-profile", userId).
 */
export async function getStaffProfileDetail(userId: string) {
    return prisma.staffProfile.findUnique({
        // staffProfile.id === user.id (shared PK — NOT a foreign key)
        where: { id: userId },
        select: {
            shortName: true,
            title: true,
            bio: true,
            avatar: true,
            staffRole: true,
            badge: true,
        },
    });
}

// ── Writer's Own Articles (Scoped) ──

/**
 * Fetch articles owned by this writer only.
 * Admin/super_admin callers should use getAdminArticles() instead.
 */
export async function getWriterArticles(userId: string) {
    const articles = await prisma.article.findMany({
        where: { authorProfileId: userId },
        orderBy: { createdAt: "desc" },
        select: {
            id: true,
            title: true,
            slug: true,
            author: true,
            category: true,
            zone: true,
            isPublished: true,
            isFeatured: true,
            readTime: true,
            createdAt: true,
            updatedAt: true,
        },
    });

    return articles.map((a) => ({
        id: a.id,
        title: a.title,
        slug: a.slug,
        author: a.author,
        category: a.category,
        zone: a.zone,
        status: a.isPublished ? ("published" as const) : ("draft" as const),
        isFeatured: a.isFeatured,
        readTime: a.readTime,
        date: a.createdAt.toISOString(),
        updatedAt: a.updatedAt.toISOString(),
    }));
}

// ── Single Article for Edit (with ownership check) ──

/**
 * Fetch a single article for editing.
 * Returns null if article doesn't exist OR doesn't belong to the writer.
 */
export async function getWriterArticle(articleId: string, userId: string) {
    return prisma.article.findFirst({
        where: {
            id: articleId,
            authorProfileId: userId,
        },
        select: {
            id: true,
            slug: true,
            title: true,
            subtitle: true,
            content: true,
            category: true,
            zone: true,
            author: true,
            heroImage: true,
            heroImageAlt: true,
            mobileSpecimenImage: true,
            mobileSpecimenLabel: true,
            readTime: true,
            specs: true,
            isPublished: true,
            isFeatured: true,
            publishedAt: true,
            sortOrder: true,
            createdAt: true,
            updatedAt: true,
        },
    });
}

// ── Writer Stats (Scoped) ──

/**
 * Article counts scoped to this writer only.
 */
export async function getWriterStats(userId: string) {
    const [total, published, drafts] = await Promise.all([
        prisma.article.count({ where: { authorProfileId: userId } }),
        prisma.article.count({ where: { authorProfileId: userId, isPublished: true } }),
        prisma.article.count({ where: { authorProfileId: userId, isPublished: false } }),
    ]);

    return { total, published, drafts };
}

// ── Slug Existence Check ──

/**
 * Check if a slug already exists in the articles table.
 * Used by generateUniqueSlug() for collision resolution.
 */
export async function slugExists(slug: string): Promise<boolean> {
    const article = await prisma.article.findUnique({
        where: { slug },
        select: { id: true },
    });
    return article !== null;
}

/**
 * Returns the article ID for a given slug, or null if not found.
 * Used by checkSlugAvailable() for the excludeId logic.
 */
export async function getArticleIdBySlug(slug: string): Promise<string | null> {
    const article = await prisma.article.findUnique({
        where: { slug },
        select: { id: true },
    });
    return article?.id ?? null;
}

// ── Preview: Ownership-scoped Article Fetch ──

/**
 * Fetch article for writer preview — ZERO CACHE, ownership-scoped.
 *
 * INVARIANTS:
 *   - NO 'use cache', NO cacheTag, NO cacheLife, NO unstable_cache
 *   - NO isPublished filter (draft articles visible)
 *   - WITH authorProfileId = userId (only owner can preview)
 *   - Uses ARTICLE_FULL_SELECT (shared shape with getArticleBySlug)
 *
 * Returns null if: article doesn't exist, or writer doesn't own it.
 */
export async function getArticleForPreview(slug: string, userId: string) {
    return prisma.article.findFirst({
        where: {
            slug,
            authorProfileId: userId, // OWNERSHIP SCOPED — only owner
            // NO isPublished filter → draft articles visible for preview
        },
        select: ARTICLE_FULL_SELECT,
    });
}
