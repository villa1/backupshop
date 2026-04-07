import Link from "next/link";
import Image from "next/image";
import type { KnowledgeFeaturedData } from "@/shared/lib/schemas/knowledge-sections";

type Props = { data: KnowledgeFeaturedData };

export function FeaturedMagazine({ data }: Props) {
  return (
    <section className="bg-brand-bg hidden py-16 md:py-20 lg:block">
      <div className="container-page">
        {/* Zone Header */}
        <div className="mb-10 flex items-end justify-between">
          <div>
            <span className="text-foreground/30 mb-2 block text-xs font-bold tracking-[0.2em] uppercase">
              {data.zoneLabel}
            </span>
            <h2 className="text-foreground font-serif text-4xl leading-tight italic md:text-5xl">
              {data.zoneTitle}
            </h2>
            <p className="text-muted-foreground mt-2 max-w-md text-sm font-light">{data.zoneSubtitle}</p>
          </div>
          <a
            href={data.ctaHref}
            className="text-foreground hover:text-accent hidden items-center gap-2 text-xs font-bold tracking-widest uppercase transition-colors md:inline-flex"
          >
            {data.ctaText}
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </a>
        </div>

        {/* Content Grid: Featured (8) + Sidebar (4) */}
        <div className="grid grid-cols-12 gap-8">
          {/* Featured Article */}
          <Link
            href="/knowledge/panduan-identifikasi-hybrid-philodendron"
            className="bg-card shadow-soft border-border group col-span-8 flex h-[500px] flex-row overflow-hidden rounded-2xl border"
          >
            <div className="relative w-1/2 overflow-hidden">
              <Image
                src={data.featuredImage}
                alt={data.featuredImageAlt}
                fill
                className="object-cover transition-transform duration-700 group-hover:scale-105"
                sizes="33vw"
              />
              <span className="bg-accent text-accent-foreground text-3xs absolute top-4 left-4 rounded px-3 py-1 font-bold tracking-widest uppercase shadow-sm">
                {data.featuredBadge}
              </span>
            </div>
            <div className="flex w-1/2 flex-col justify-center p-8">
              <span className="text-2xs text-accent mb-3 font-bold tracking-[0.2em] uppercase">
                {data.featuredCategory}
              </span>
              <h3 className="text-foreground group-hover:text-accent mb-3 font-serif text-2xl leading-snug transition-colors">
                {data.featuredTitle}
              </h3>
              <p className="text-muted-foreground mb-6 line-clamp-3 text-sm leading-relaxed">
                {data.featuredDesc}
              </p>
              <div className="border-border flex items-center gap-3 border-t pt-4">
                <div className="border-border bg-muted h-8 w-8 overflow-hidden rounded-full border">
                  <Image
                    src={data.featuredImage}
                    alt={data.featuredAuthorName}
                    width={32}
                    height={32}
                    className="object-cover"
                  />
                </div>
                <div className="flex-1">
                  <span className="text-2xs text-foreground/70 font-bold tracking-wide uppercase">
                    {data.featuredAuthorName}
                  </span>
                  <span className="text-3xs text-muted-foreground block">{data.featuredAuthorRole}</span>
                </div>
                <span className="text-foreground group-hover:text-accent flex items-center gap-1 text-xs font-bold tracking-wider uppercase transition-colors">
                  Baca
                  <span className="material-symbols-outlined text-sm">arrow_forward</span>
                </span>
              </div>
            </div>
          </Link>

          {/* Sidebar: 3 compact cards */}
          <div className="col-span-4 flex flex-col gap-5">
            {data.sidebarArticles.map((item, i: number) => (
              <article
                key={i}
                className="bg-card shadow-soft border-border hover:shadow-hover group flex cursor-pointer items-center gap-4 rounded-xl border p-4 transition-shadow"
              >
                <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-lg">
                  <Image
                    src={item.img}
                    alt={item.title}
                    fill
                    className="object-cover transition-transform duration-500 group-hover:scale-110"
                    sizes="80px"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <span className="text-3xs text-accent mb-1 block font-bold tracking-widest uppercase">
                    {item.cat}
                  </span>
                  <h4 className="text-foreground line-clamp-2 font-serif text-sm leading-snug">
                    {item.title}
                  </h4>
                  <span className="text-3xs text-muted-foreground mt-1 block">
                    {item.time} read
                  </span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
