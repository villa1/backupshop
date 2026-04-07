"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { KnowledgeTrenData } from "@/shared/lib/schemas/knowledge-sections";

interface TrenArticle {
  category: string;
  title: string;
  description: string;
  img: any;
  date: string;
  readTime: string;
}

type Props = { data: KnowledgeTrenData };

export function TrenSection({ data }: Props) {
  const [showAll, setShowAll] = useState(false);

  const allArticles = data.articles as TrenArticle[];
  const visibleArticles = showAll ? allArticles : allArticles.slice(0, 2);

  return (
    <section className="bg-card border-border border-t px-4 py-8 md:py-20" id="tren">
      <div className="container-page">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between md:mb-10">
          <div className="flex items-center gap-2 pl-1">
            <span className="text-foreground/20 font-serif text-xl italic md:text-2xl">
              {data.sectionNumber}
            </span>
            <h2 className="text-foreground font-serif text-xl md:text-3xl">{data.sectionTitle}</h2>
          </div>
          <div className="hidden items-center gap-3 md:flex">
            <button
              className="border-border hover:bg-primary hover:text-primary-foreground flex h-10 w-10 items-center justify-center rounded-full border transition-colors"
              aria-label="Previous"
            >
              <span className="material-symbols-outlined text-lg">arrow_back</span>
            </button>
            <button
              className="border-border hover:bg-primary hover:text-primary-foreground flex h-10 w-10 items-center justify-center rounded-full border transition-colors"
              aria-label="Next"
            >
              <span className="material-symbols-outlined text-lg">arrow_forward</span>
            </button>
          </div>
        </div>

        {/* Desktop: 3-col grid */}
        <div className="hidden gap-8 md:grid md:grid-cols-3">
          {allArticles.map((article, i) => (
            <ArticleCard key={i} article={article} />
          ))}
        </div>

        {/* Mobile: stacked */}
        <div className="mb-6 space-y-6 md:hidden">
          {visibleArticles.map((article, i) => (
            <div key={i}>
              <MobileArticleCard article={article} />
              {i < visibleArticles.length - 1 && <div className="bg-border mt-6 h-px w-full" />}
            </div>
          ))}
        </div>

        {!showAll && (
          <button
            onClick={() => setShowAll(true)}
            className="border-foreground text-foreground hover:bg-primary hover:text-primary-foreground group flex w-full items-center justify-center gap-2 rounded-full border py-3 text-xs font-bold tracking-widest uppercase shadow-sm transition-all duration-300 md:hidden"
          >
            <span className="material-symbols-outlined text-base transition-transform group-hover:rotate-90">
              add
            </span>
            {data.loadMoreText}
          </button>
        )}
      </div>
    </section>
  );
}

function ArticleCard({ article }: { article: TrenArticle }) {
  const slugMap: Record<string, string> = {
    "Anthurium Papillilaminum Hybrid Market 2024": "anthurium-hybrid-market-2024",
    "Manajemen Dormansi Alocasia": "dormansi-alocasia",
    "Philodendron Gloriosum vs Melanochrysum": "gloriosum-vs-melanochrysum",
    "Sertifikasi CITES untuk Ekspor Tanaman": "sertifikasi-cites-ekspor",
  };
  const slug = slugMap[article.title] || "panduan-identifikasi-hybrid-philodendron";

  return (
    <Link href={`/knowledge/${slug}`} className="group block cursor-pointer">
      <div className="relative mb-4 aspect-[4/3] overflow-hidden rounded-xl shadow-sm">
        <Image
          src={article.img}
          alt={article.title}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 33vw"
        />
        <span className="bg-card/90 text-3xs text-foreground absolute top-3 left-3 rounded px-2 py-0.5 font-bold tracking-wider uppercase shadow-sm">
          {article.category}
        </span>
      </div>
      <h3 className="text-foreground group-hover:text-accent mb-1.5 font-serif text-lg leading-snug transition-colors">
        {article.title}
      </h3>
      <p className="text-muted-foreground mb-2 line-clamp-2 text-xs leading-relaxed">
        {article.description}
      </p>
      <div className="text-3xs text-muted-foreground flex items-center gap-3 font-bold tracking-wider uppercase">
        <span className="flex items-center gap-1">
          <span className="material-symbols-outlined text-xs">calendar_today</span>
          {article.date}
        </span>
        <span className="bg-border h-1 w-1 rounded-full" />
        <span className="flex items-center gap-1">
          <span className="material-symbols-outlined text-xs">schedule</span>
          {article.readTime}
        </span>
      </div>
    </Link>
  );
}

function MobileArticleCard({ article }: { article: TrenArticle }) {
  return (
    <article className="flex flex-col gap-3">
      <div className="relative aspect-video w-full overflow-hidden rounded-xl shadow-sm">
        <Image src={article.img} alt={article.title} fill className="object-cover" sizes="100vw" />
        <span className="bg-card/90 text-3xs text-foreground absolute top-2 left-2 rounded px-2 py-0.5 font-bold tracking-wider uppercase shadow-sm">
          {article.category}
        </span>
      </div>
      <div>
        <h3 className="text-foreground mb-1 font-serif text-lg leading-snug">{article.title}</h3>
        <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
          {article.description}
        </p>
        <div className="text-3xs text-muted-foreground mt-2 flex items-center gap-3 font-bold tracking-wider uppercase">
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">calendar_today</span>
            {article.date}
          </span>
          <span className="bg-border h-1 w-1 rounded-full" />
          <span className="flex items-center gap-1">
            <span className="material-symbols-outlined text-xs">schedule</span>
            {article.readTime}
          </span>
        </div>
      </div>
    </article>
  );
}
