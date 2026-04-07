"use client";

/**
 * ArticleDetailClient — Client Component
 *
 * Receives pre-resolved article data from the Server Component page.tsx.
 * Removed: useParams(), redirect(), getArticle() call.
 * ArticleSidebar uses IntersectionObserver (scroll spy) → must be Client.
 */

import ArticleHero from "./ArticleHero";
import ArticleBody from "./ArticleBody";
import ArticleSidebar from "./ArticleSidebar";
import ArticleRelated from "./ArticleRelated";
import MobileArticleHero from "./MobileArticleHero";
import MobileArticleFooter from "./MobileArticleFooter";
import { ReadingProgress } from "./ReadingProgress";
import type { TocItem } from "@/shared/lib/utils/toc";
import type { ContentIntel } from "@/shared/lib/utils/content-intel";

interface ArticleDetailClientProps {
  article: any; // ArticleDetail type from mock-articles
  toc: TocItem[];
  intel: ContentIntel;
}

export default function ArticleDetailClient({ article, toc, intel }: ArticleDetailClientProps) {
  const breadcrumb = [
    { label: "Knowledge", href: "/knowledge" },
    { label: article.category, href: "/knowledge" },
  ];

  return (
    <div className="min-h-screen pb-16">
      {/* Phase 7.2: Reading progress bar (tracks article scroll) */}
      <ReadingProgress contentSelector="article" />
      <div className="container-page pt-4 md:pt-8">
        {/* Desktop Hero */}
        <div className="hidden lg:block">
          <ArticleHero
            title={article.title}
            subtitle={article.subtitle}
            heroImage={article.heroImage}
            heroImageAlt={article.heroImageAlt}
            author={article.author}
            date={article.date}
            readTime={article.readTime}
            breadcrumb={breadcrumb}
          />
        </div>

        {/* Mobile Hero */}
        <MobileArticleHero
          title={article.title}
          subtitle={article.subtitle}
          readTime={article.readTime}
          author={article.author}
          specimenImage={article.mobileSpecimenImage || article.heroImage}
          specimenLabel={article.mobileSpecimenLabel || article.heroImageAlt}
          specs={article.specs}
          category={article.category}
        />

        <div className="mt-0 grid grid-cols-1 gap-8 lg:mt-8 lg:grid-cols-12">
          {/* Main Content */}
          <div className="lg:col-span-8">
            <ArticleBody content={article.content} specs={article.specs} expert={article.expert} />

            {/* Mobile Footer */}
            <MobileArticleFooter expert={article.expert} />
          </div>

          {/* Sidebar (desktop only) */}
          <ArticleSidebar toc={toc} intel={intel} expert={article.expert} />
        </div>

        {/* Related Articles */}
        <ArticleRelated articles={article.relatedArticles} />
      </div>
    </div>
  );
}
