import "server-only";
import { prisma } from "@/shared/lib/prisma";
import { cacheTag, cacheLife } from "next/cache";
import { logCacheMiss } from "@/shared/lib/cache-debug";
import { CACHE_TAGS } from "@/shared/lib/cache-tags";
import { ARTICLE_FULL_SELECT } from "./article-select";

// ══════════════════════════════════════
// Article Data Access Layer
// ══════════════════════════════════════
// Rule #3:  Every query uses explicit `select`.
// Rule #7:  Read-heavy article data cached.
// Rule #14: findUnique for slug lookups.

// ── READS ──

/** Get single article by slug — full content for article detail page */
export async function getArticleBySlug(slug: string) {
  return prisma.article.findUnique({
    where: { slug },
    select: ARTICLE_FULL_SELECT,
  });
}

/** Fast existence check — returns boolean, no full data load.
 *  Used BEFORE Suspense boundaries to enable proper HTTP 404.
 *  See: streaming.mdx line 635 */
export async function checkArticleSlugExists(slug: string): Promise<boolean> {
  const result = await prisma.article.findUnique({
    where: { slug },
    select: { id: true },
  });
  return result !== null;
}

/** Cached article listings — for knowledge page sections */
export async function getCachedArticles(opts?: { zone?: string; take?: number }) {
  "use cache";
  cacheTag(CACHE_TAGS.ARTICLES);
  cacheLife("days");
  logCacheMiss(CACHE_TAGS.ARTICLES, `take=${opts?.take ?? 50}`);

  return prisma.article.findMany({
    where: {
      isPublished: true,
      ...(opts?.zone && { zone: opts.zone }),
    },
    take: opts?.take,
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    select: {
      slug: true,
      title: true,
      subtitle: true,
      category: true,
      author: true,
      readTime: true,
      heroImage: true,
      heroImageAlt: true,
      zone: true,
    },
  });
}

/** All published article slugs — for generateStaticParams */
export async function getAllArticleSlugs() {
  const articles = await prisma.article.findMany({
    where: { isPublished: true },
    select: { slug: true },
  });
  return articles.map((a) => a.slug);
}

/** Featured article — for knowledge page hero */
export async function getFeaturedArticle() {
  "use cache";
  cacheTag(CACHE_TAGS.ARTICLES);
  cacheLife("days");
  logCacheMiss(CACHE_TAGS.ARTICLES, "featured");

  return prisma.article.findFirst({
    where: { isPublished: true, isFeatured: true },
    select: {
      slug: true,
      title: true,
      subtitle: true,
      category: true,
      author: true,
      readTime: true,
      heroImage: true,
      heroImageAlt: true,
    },
  });
}
