/* Section 8: The Journal */

import Image from "next/image";
import type { JournalSectionData } from "@/shared/lib/schemas/homepage-sections";

type Props = {
  data: JournalSectionData;
};

export function JournalSection({ data }: Props) {
  return (
    <section id="journal-section" className="flex flex-col">
      {/* Header */}
      <div className="flex items-end justify-between px-1 md:px-2">
        <h2 className="text-brand-dark font-serif text-2xl md:text-3xl">
          {data.heading} <span className="text-brand-dark/60 italic">{data.headingHighlight}</span>
        </h2>
        <a
          className="text-brand-dark border-brand-dark/20 hover:border-brand-dark border-b pb-1 text-xs font-bold transition-colors md:text-sm"
          href={data.ctaHref}
        >
          {data.ctaLabel}
        </a>
      </div>

      {/* Desktop: 3-col vertical cards */}
      <div className="hidden gap-4 md:grid md:grid-cols-3 md:gap-6">
        {data.articles.map((article) => (
          <article
            key={article.title}
            className="bento-card group border-brand-dark cursor-pointer overflow-hidden rounded-2xl border bg-white"
          >
            <div className="relative h-48 overflow-hidden">
              <Image
                alt={article.alt}
                src={(article.image as any)?.src || article.image}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="33vw"
              />
              <div className="text-2xs text-brand-dark absolute top-4 left-4 rounded-full bg-white/90 px-3 py-1 font-bold tracking-wider uppercase backdrop-blur-sm">
                {article.category}
              </div>
            </div>
            <div className="p-6">
              <h3 className="group-hover:text-brand-accent mb-2 font-serif text-xl font-medium transition-colors">
                {article.title}
              </h3>
              <p className="text-brand-dark/70 mb-4 line-clamp-2 text-sm">{article.excerpt}</p>
              <span className="text-brand-dark border-brand-dark/20 border-b pb-0.5 text-xs font-bold tracking-widest uppercase">
                Baca Artikel
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* Mobile: horizontal article rows */}
      <div className="flex flex-col gap-3 md:hidden">
        {data.articles.map((article) => (
          <article
            key={article.title}
            className="border-brand-dark flex cursor-pointer gap-3 overflow-hidden rounded-xl border bg-white p-3 transition-transform active:scale-[0.98]"
          >
            <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg">
              <Image
                alt={article.alt}
                src={(article.image as any)?.src || article.image}
                fill
                className="object-cover"
                sizes="96px"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col justify-center">
              <span className="text-3xs text-brand-dark/50 mb-1 font-bold tracking-widest uppercase">
                {article.category}
              </span>
              <h3 className="text-brand-dark mb-1 line-clamp-2 font-serif text-sm leading-snug font-medium">
                {article.title}
              </h3>
              <p className="text-2xs text-brand-dark/60 line-clamp-2 leading-relaxed">
                {article.excerpt}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
