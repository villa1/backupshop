// Server Component — article lookup + SEO metadata at server level
import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import {
  checkArticleSlugExists,
  getArticleBySlug,
  getAllArticleSlugs,
} from "@/shared/lib/data/articles";
import { getCurrentUser } from "@/shared/lib/auth/auth-helpers";
import { isWriterRole } from "@/shared/lib/constants/roles";
import { getArticleForPreview } from "@/shared/lib/data/writer-data";
import ArticleDetailClient from "@/shared/components/storefront/knowledge/article/ArticleDetailClient";
import { PreviewBanner } from "@/shared/components/writer/PreviewBanner";
import { BreadcrumbJsonLd } from "@/shared/components/seo/BreadcrumbJsonLd";
import { processArticleContent } from "@/shared/lib/utils/toc";
import { analyzeContent } from "@/shared/lib/utils/content-intel";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ preview?: string }>;
};

export async function generateStaticParams() {
  const slugs = await getAllArticleSlugs();
  return slugs.map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { preview } = await searchParams;

  // ── Preview Mode: NOINDEX + stripped metadata (Fix #3: no data leak) ──
  if (preview === "true") {
    return {
      title: "[Preview] Artikel",
      robots: { index: false, follow: false },
    };
  }

  // ── Normal Mode ──
  const article = await getArticleBySlug(slug);
  if (!article) return { title: "Artikel Tidak Ditemukan" };
  return {
    title: article.title,
    description: article.subtitle || article.title,
    alternates: {
      canonical: `/knowledge/${slug}`,
    },
    openGraph: {
      title: article.title,
      description: article.subtitle || article.title,
    },
  };
}

// ── Shared: Transform DAL output → ArticleDetail shape ──

/**
 * Format a Date to Indonesian locale string.
 * Always returns a string — never passes raw Date to client.
 */
function formatArticleDate(date: Date | string | null): string {
  if (!date) return "";
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

function transformArticle(article: NonNullable<Awaited<ReturnType<typeof getArticleBySlug>>>) {
  const ap = article.authorProfile;
  // Phase 7: Single-pass DOM parse — extracts TOC + injects heading IDs together
  const { html: contentWithIds, toc } = processArticleContent(article.content);
  // Phase 8: Content intelligence — sections, stats, structure (render-time only)
  const intel = analyzeContent(contentWithIds, toc);
  return {
    ...article,
    // P1 FIX 1: Map publishedAt/createdAt → formatted date string
    // Rule: never pass raw Date to client — always pre-formatted string
    date: formatArticleDate(article.publishedAt ?? article.createdAt),
    // Phase 7: Content with heading IDs (render-time only, NOT stored in DB)
    content: contentWithIds,
    // Phase 7: Pre-extracted TOC items (server-side, no client re-parsing)
    toc,
    // Phase 8: Content intelligence (server-computed, deterministic)
    intel,
    expert: ap
      ? {
        name: ap.user?.name || ap.shortName,
        shortName: ap.shortName,
        title: ap.title,
        avatar: ap.avatar || "/images/knowledge/knowledge-editorial-team.webp",
        bio: ap.bio,
        badge: ap.badge || "Expert",
        verificationNote: ap.verificationNote || "",
      }
      : null,
    relatedArticles: article.relatedFrom?.map((r) => r.relatedArticle) || [],
  };
}

export default async function KnowledgeArticlePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const { preview } = await searchParams;
  const isPreview = preview === "true";

  // ══════════════════════════════════════════════════════════
  //  PREVIEW PATH — writer-only, ownership-scoped, zero-cache
  // ══════════════════════════════════════════════════════════
  if (isPreview) {
    // 1. Auth check — MUST be authenticated writer (Fix #2: use isWriterRole())
    const user = await getCurrentUser();
    if (!user || !user.role || !isWriterRole(user.role)) {
      redirect("/auth/login");
    }

    // 2. Fetch via ownership-scoped DAL (Fix #1: ZERO CACHE at DAL)
    //    getArticleForPreview: NO 'use cache', NO cacheTag, NO unstable_cache
    //    searchParams access → Next.js auto-dynamic → no ISR cache
    const article = await getArticleForPreview(slug, user.id!);
    if (!article) notFound();

    // 3. Transform + render with preview banner
    const serializedArticle = transformArticle(article);
    return (
      <>
        <PreviewBanner isDraft={!article.isPublished} slug={slug} />
        <ArticleDetailClient article={JSON.parse(JSON.stringify(serializedArticle))} toc={serializedArticle.toc} intel={serializedArticle.intel} />
      </>
    );
  }

  // ══════════════════════════════════════════════════════════
  //  NORMAL PATH — public, cached (unchanged)
  // ══════════════════════════════════════════════════════════

  // Fast existence check BEFORE any Suspense boundary
  const exists = await checkArticleSlugExists(slug);
  if (!exists) notFound();

  // Full data fetch (existence confirmed)
  const article = await getArticleBySlug(slug);
  if (!article) notFound(); // Safety net

  const serializedArticle = transformArticle(article);

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Beranda", url: "https://bmjplantstore.com" },
          { name: "Pusat Pengetahuan", url: "https://bmjplantstore.com/knowledge" },
          { name: article.title, url: `https://bmjplantstore.com/knowledge/${slug}` },
        ]}
      />
      <ArticleDetailClient article={JSON.parse(JSON.stringify(serializedArticle))} toc={serializedArticle.toc} intel={serializedArticle.intel} />
    </>
  );
}
