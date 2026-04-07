import type { Prisma } from "@prisma/client";

// ══════════════════════════════════════════════════════════════
// Article Select Shapes — SINGLE SOURCE OF TRUTH
// ══════════════════════════════════════════════════════════════
// Used by:
//   - articles.ts (getArticleBySlug) — public read
//   - writer-data.ts (getArticleForPreview) — writer preview
//
// INVARIANT: Both functions return the SAME shape.
// If this shape changes, it changes EVERYWHERE atomically.
// ══════════════════════════════════════════════════════════════

/**
 * Full article select — includes content, author profile, and related articles.
 * Used for article detail rendering (public + preview).
 */
export const ARTICLE_FULL_SELECT = {
    id: true,
    slug: true,
    title: true,
    subtitle: true,
    content: true,
    category: true,
    author: true,
    heroImage: true,
    heroImageAlt: true,
    mobileSpecimenImage: true,
    mobileSpecimenLabel: true,
    readTime: true,
    specs: true,
    zone: true,
    isPublished: true,
    publishedAt: true,
    createdAt: true,
    sortOrder: true,
    authorProfile: {
        select: {
            id: true,
            shortName: true,
            title: true,
            avatar: true,
            bio: true,
            badge: true,
            verificationNote: true,
            user: { select: { name: true } },
        },
    },
    relatedFrom: {
        select: {
            relatedArticle: {
                select: {
                    slug: true,
                    title: true,
                    subtitle: true,
                    heroImage: true,
                    category: true,
                    readTime: true,
                },
            },
        },
    },
} satisfies Prisma.ArticleSelect;
