import Link from "next/link";
import Image from "next/image";
import type { KnowledgeZoneMemilihData } from "@/shared/lib/schemas/knowledge-sections";

type Props = { data: KnowledgeZoneMemilihData };

export function ZoneMemilih({ data }: Props) {
  return (
    <section
      className="bg-card border-border border-t px-4 py-8 md:border-t-0 md:bg-transparent md:px-0 md:py-0"
      id="memilih"
    >
      {/* Mobile header */}
      <div className="mb-4 flex items-center gap-2 pl-1 md:hidden">
        <span className="text-foreground/20 font-serif text-xl italic">{data.sectionNumber}</span>
        <h2 className="text-foreground font-serif text-xl">{data.sectionTitle}</h2>
      </div>

      {/* Desktop header */}
      <div className="mb-6 hidden md:block">
        <div className="flex items-baseline gap-3">
          <span className="text-foreground/20 font-serif text-2xl italic">{data.sectionNumber}</span>
          <h2 className="text-foreground font-serif text-2xl">{data.sectionTitle}</h2>
        </div>
        <span className="text-2xs text-muted-foreground ml-10 font-bold tracking-[0.2em] uppercase">
          {data.sectionSubtitle}
        </span>
      </div>

      {/* Desktop: card+links */}
      <div className="hidden md:block">
        <Link
          href="/knowledge/inspeksi-kesehatan-tanaman"
          className="bg-card shadow-soft border-border group mb-4 flex flex-col overflow-hidden rounded-xl border"
        >
          <div className="relative aspect-[16/9] w-full overflow-hidden">
            <Image
              src={data.featuredImage}
              alt={data.featuredImageAlt}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="33vw"
            />
            <span className="bg-primary text-primary-foreground text-3xs absolute top-3 right-3 rounded px-2 py-0.5 font-bold tracking-wider uppercase shadow-sm">
              {data.featuredBadge}
            </span>
          </div>
          <div className="flex flex-col justify-center p-5">
            <h3 className="text-foreground group-hover:text-accent mb-1.5 font-serif text-lg leading-snug transition-colors">
              {data.featuredTitle}
            </h3>
            <p className="text-muted-foreground mb-3 line-clamp-2 text-xs leading-relaxed">
              {data.featuredDesc}
            </p>
            <span className="text-foreground group-hover:text-accent inline-flex items-center gap-1 text-xs font-bold tracking-wider uppercase transition-colors">
              Baca Selengkapnya{" "}
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </span>
          </div>
        </Link>
        <div className="space-y-2">
          {data.desktopSubLinks.map((title: string, i: number) => (
            <a
              key={i}
              href="#"
              className="border-border hover:border-accent text-foreground hover:text-accent block border-l-2 py-2 pl-4 font-serif text-sm transition-colors"
            >
              {title}
            </a>
          ))}
        </div>
      </div>

      {/* Mobile: overlay card + sub-articles */}
      <div className="md:hidden">
        <Link
          href="/knowledge/inspeksi-kesehatan-tanaman"
          className="shadow-soft group relative mb-4 block h-[240px] overflow-hidden rounded-xl"
        >
          <Image
            src={data.featuredImage}
            alt={data.featuredImageAlt}
            fill
            className="object-cover"
            sizes="100vw"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
          <div className="absolute right-0 bottom-0 left-0 p-4">
            <span className="text-3xs text-accent mb-1 block font-bold tracking-widest uppercase">
              {data.featuredBadge}
            </span>
            <h3 className="mb-1 font-serif text-lg leading-tight text-white">{data.mobileHeroTitle}</h3>
            <p className="line-clamp-2 text-xs text-white/70">{data.mobileHeroDesc}</p>
          </div>
        </Link>

        <div className="space-y-3">
          {data.mobileSubArticles.map((item, i: number) => (
            <a
              key={i}
              href="#"
              className="bg-muted border-border flex flex-col rounded-xl border p-3 shadow-sm"
            >
              <div className="relative mb-3 aspect-[2/1] w-full flex-shrink-0 overflow-hidden rounded-lg shadow-sm">
                <Image
                  src={item.img}
                  alt={item.title}
                  fill
                  className="object-cover"
                  sizes="100vw"
                />
              </div>
              <div className="flex h-full flex-col justify-center">
                <h4 className="text-foreground mb-1 font-serif text-sm leading-snug">
                  {item.title}
                </h4>
                <span className="text-3xs text-muted-foreground font-bold tracking-wide uppercase">
                  {item.subtitle}
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
