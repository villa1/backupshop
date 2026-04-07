"use client";

import Link from "next/link";
import Image from "next/image";
import nurseryMainImport from "@/assets/images/nursery-main.webp";

const nurseryMain = (nurseryMainImport as any).src || nurseryMainImport;

export type ProductHeroData = {
  badge: string;
  heading: string;
  description: string;
  searchPlaceholder: string;
  ctaText: string;
  trendingLabel: string;
  trendingLinks: { label: string; href: string }[];
  backgroundImage: string;
};

/**
 * ShopHero — V5 Final (Single Background, HeroBento-style)
 *
 * Full-bleed background image + dark overlay + centered content.
 * Follows HeroBento pattern exactly: hero__bg → hero__overlay → hero__content.
 * Root wrapper preserved: div.w-full.bg-brand-bg.container-page
 */

type Props = { data?: Record<string, unknown> };

const DEFAULTS: ProductHeroData = {
  badge: "Edisi Kolektor 2026",
  heading: "Eksplorasi Botani Premium",
  description:
    "Katalog eksklusif Philodendron, Monstera, dan Aroid langka. Dirawat pakar untuk memastikan genetik terbaik.",
  searchPlaceholder: "Cari koleksi tanaman...",
  ctaText: "Cari",
  trendingLabel: "Pencarian Populer:",
  trendingLinks: [
    { label: "Monstera Albo", href: "/product?q=monstera+albo" },
    { label: "Philodendron SS", href: "/product?q=philodendron+ss" },
    { label: "Daun Langka", href: "/product?q=daun+langka" },
    { label: "Terarium", href: "/product?q=terarium" },
    { label: "Tanaman Hias", href: "/product?q=tanaman+hias" },
  ],
  backgroundImage: nurseryMain,
};

export default function ShopHero({ data }: Props) {
  const d = { ...DEFAULTS, ...data } as ProductHeroData;

  return (
    <div className="bg-brand-bg container-page w-full">
      <section id="product-hero" aria-labelledby="product-hero-title" className="relative flex min-h-[70vh] flex-col justify-center overflow-hidden md:min-h-[480px] md:rounded-[20px]">
        {/* ── Full-bleed Background ── */}
        <div className="absolute inset-0 z-0" aria-hidden="true">
          <Image
            src={(d.backgroundImage as any).src || d.backgroundImage}
            alt="Botanical Catalog"
            fill
            className="object-cover object-center"
            priority
            sizes="100vw"
          />
        </div>
        <div
          className="absolute inset-0 z-[1]"
          style={{
            background: "linear-gradient(to right, rgba(27,58,45,0.88) 0%, rgba(27,58,45,0.60) 50%, rgba(27,58,45,0.25) 100%)",
          }}
        />

        {/* ── Content ── */}
        <div className="relative z-20 mx-auto flex w-full max-w-[var(--content-max-w)] flex-col justify-center gap-6 px-6 py-12 md:px-[var(--content-pad-x)] md:pb-20">
          {/* Badge */}
          <span className="inline-flex w-fit items-center gap-2 rounded-lg border border-white/20 bg-[linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.06))] px-4 py-1.5 text-[11px] font-bold tracking-[0.06em] text-white/90 backdrop-blur-[6px]">
            <span className="material-symbols-outlined text-sm">eco</span>
            {d.badge}
          </span>

          {/* H1 */}
          <h1 id="product-hero-title" className="font-serif text-[clamp(36px,5vw,52px)] font-bold leading-[1.1] text-white">
            {d.heading}
          </h1>

          {/* Description */}
          <p className="text-[15px] leading-relaxed text-white/80 max-w-[480px]">{d.description}</p>

          {/* Search Bar */}
          <form className="relative w-full max-w-md" role="search" action="/product">
            <input
              type="search"
              name="q"
              className="h-[48px] w-full rounded-full border border-white/20 bg-white/10 pr-28 pl-5 text-sm text-white backdrop-blur-sm transition-[border-color] duration-200 placeholder:text-white/40 focus:border-[var(--color-brand-accent)] focus:ring-1 focus:ring-[var(--color-brand-accent)] focus:outline-none"
              placeholder={d.searchPlaceholder}
              aria-label="Cari tanaman"
            />
            <button type="submit" className="absolute top-1 right-1 flex h-10 items-center gap-1.5 rounded-full bg-[var(--color-brand-accent)] px-4 text-sm font-bold text-brand-dark">
              <span className="material-symbols-outlined text-xl">search</span>
              {d.ctaText}
            </button>
          </form>

          {/* Trending Links */}
          <div className="hidden text-xs text-white/50 md:flex md:items-center md:gap-1.5 md:flex-wrap md:mt-2">
            <span className="font-bold uppercase tracking-[0.06em]">{d.trendingLabel}</span>
            {d.trendingLinks.map((link: { label: string; href: string }, i: number) => (
              <span key={link.label}>
                {i > 0 && <span className="text-white/30">, </span>}
                <Link href={link.href} className="text-white/70 no-underline transition-[color] duration-150 hover:text-white">
                  {link.label}
                </Link>
              </span>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
