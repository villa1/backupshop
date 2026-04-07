import "server-only";
import { prisma } from "@/shared/lib/prisma";
import { ARTICLE_FULL_SELECT } from "./article-select";

// ══════════════════════════════════════════════════════════════
// Admin Article Data Access Layer — Phase 5
// ══════════════════════════════════════════════════════════════
// RULE: NO ownership filter. Admin sees ALL articles.
// RULE: Read-only layer. Writes go through article-write.ts DAL.
// ══════════════════════════════════════════════════════════════

// ── Admin Article List (Cross-Writer, with Filters) ──

export async function getAdminArticleList(opts?: {
    status?: "published" | "draft" | "all";
    authorProfileId?: string;
    zone?: string;
}) {
    const where: Record<string, unknown> = {};

    if (opts?.status === "published") where.isPublished = true;
    if (opts?.status === "draft") where.isPublished = false;
    if (opts?.authorProfileId) where.authorProfileId = opts.authorProfileId;
    if (opts?.zone) where.zone = opts.zone;

    return prisma.article.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        select: {
            id: true,
            title: true,
            slug: true,
            author: true,
            authorProfileId: true,
            category: true,
            zone: true,
            isPublished: true,
            isFeatured: true,
            readTime: true,
            createdAt: true,
            updatedAt: true,
            authorProfile: {
                select: {
                    shortName: true,
                },
            },
        },
    });
}

// ── Admin Article Detail (Full Data for Editing, No Ownership Filter) ──

export async function getAdminArticleById(id: string) {
    return prisma.article.findUnique({
        where: { id },
        select: {
            id: true,
            slug: true,
            title: true,
            subtitle: true,
            content: true,
            category: true,
            zone: true,
            author: true,
            authorProfileId: true,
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
            authorProfile: {
                select: {
                    shortName: true,
                    title: true,
                },
            },
        },
    });
}

// ── Admin Preview — Separate DAL (Architect Adjustment #3) ──
// INVARIANT: This is a SEPARATE function from getArticleForPreview.
//   → No ownership filter (admin can preview ALL articles)
//   → No boolean flag reuse
//   → Uses same ARTICLE_FULL_SELECT shape for UI consistency

export async function getArticleForPreviewAdmin(slug: string) {
    return prisma.article.findFirst({
        where: {
            slug,
            // NO authorProfileId filter — admin sees all
            // NO isPublished filter — draft articles visible for preview
        },
        select: ARTICLE_FULL_SELECT,
    });
}

// ── Unique Writers (for filter dropdown) ──

export async function getArticleWriters() {
    const writers = await prisma.article.findMany({
        distinct: ["authorProfileId"],
        select: {
            authorProfileId: true,
            author: true,
        },
        orderBy: { author: "asc" },
    });

    return writers.map((w) => ({
        id: w.authorProfileId,
        name: w.author,
    }));
}

// ── Unique Zones (for filter dropdown) ──

export async function getArticleZones() {
    const zones = await prisma.article.findMany({
        where: { zone: { not: null } },
        distinct: ["zone"],
        select: { zone: true },
        orderBy: { zone: "asc" },
    });

    return zones
        .map((z) => z.zone)
        .filter((z): z is string => z !== null);
}
