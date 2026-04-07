import Link from "next/link";
import Image from "next/image";
import type { RelatedArticle } from "@/shared/lib/data/types/article";

type ArticleRelatedProps = {
  articles: RelatedArticle[];
};

export default function ArticleRelated({ articles }: ArticleRelatedProps) {
  return (
    <section className="border-border mt-16 border-t pt-10">
      <div className="mb-8 flex items-center justify-between">
        <h2 className="text-foreground font-serif text-2xl md:text-3xl">Panduan Terkait</h2>
        <Link
          href="/knowledge"
          className="text-accent hidden items-center gap-2 text-sm font-medium hover:underline sm:flex"
        >
          Lihat Semua <span className="material-symbols-outlined text-sm">arrow_forward</span>
        </Link>
      </div>

      {/* Desktop: 3-col grid */}
      <div className="hidden gap-6 md:grid md:grid-cols-3">
        {articles.map((article) => (
          <Link
            key={article.slug}
            href={`/knowledge/${article.slug}`}
            className="group bg-card border-border/50 flex h-full flex-col overflow-hidden rounded-2xl border transition-all duration-300 hover:-translate-y-1 hover:shadow-md"
          >
            <div className="relative aspect-[16/9] overflow-hidden">
              <Image
                src={article.heroImage || ""}
                alt={article.heroImageAlt || ""}
                fill
                className="object-cover"
                sizes="33vw"
              />
              <div className="absolute inset-0 bg-black/20 transition-colors group-hover:bg-black/10" />
            </div>
            <div className="flex flex-grow flex-col p-6">
              <span className="text-2xs text-accent mb-2 block font-bold tracking-widest uppercase">
                {article.category}
              </span>
              <h3 className="text-foreground group-hover:text-accent mb-2 font-serif text-lg leading-tight transition-colors">
                {article.title}
              </h3>
            </div>
          </Link>
        ))}
      </div>

      {/* Mobile: horizontal scroll */}
      <div className="scrollbar-hide flex gap-4 overflow-x-auto pb-2 md:hidden">
        {articles.slice(0, 2).map((article) => (
          <Link
            key={article.slug}
            href={`/knowledge/${article.slug}`}
            className="group bg-card border-border/50 flex min-w-[200px] flex-1 flex-col overflow-hidden rounded-2xl border"
          >
            <div className="relative aspect-[16/9] overflow-hidden">
              <Image
                src={article.heroImage || ""}
                alt={article.heroImageAlt || ""}
                fill
                className="object-cover"
                sizes="50vw"
              />
            </div>
            <div className="flex flex-grow flex-col p-4">
              <span className="text-3xs text-accent mb-1 block font-bold tracking-widest uppercase">
                {article.category}
              </span>
              <h3 className="text-foreground font-serif text-sm leading-tight">{article.title}</h3>
            </div>
          </Link>
        ))}
      </div>

      <div className="mt-8 text-center sm:hidden">
        <Link
          href="/knowledge"
          className="text-accent inline-flex items-center gap-2 text-sm font-medium hover:underline"
        >
          Lihat Semua <span className="material-symbols-outlined text-sm">arrow_forward</span>
        </Link>
      </div>
    </section>
  );
}
