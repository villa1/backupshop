import Link from "next/link";
import Image from "next/image";
/* ═══════════════════════════════════════════════════════════
   Hero — Unified responsive hero (Server Component, 0 JS)

   Phone (≤767px): fullscreen vertical layout, trust pills inline
   Desktop (≥768px): 2-col grid, featured specimen card, trending tags

   Replaces: MobileHero + HeroBento (merged into one component)
   CSS: hero.css (dedicated responsive stylesheet)
   ═══════════════════════════════════════════════════════════ */

import type { HeroBentoData } from "@/shared/lib/schemas/homepage-sections";
import type { TrustStripData } from "@/shared/lib/schemas/homepage-sections";

type Props = {
  data: HeroBentoData;
  trustStripData: TrustStripData;
  children?: React.ReactNode;
  className?: string;
};

export function Hero({ data, trustStripData, children, className }: Props) {

  // Split heading into words for mobile line-break display
  const headingWords = data.heading.split(" ");

  return (
    <section id="hero" aria-label="Hero" className={`relative flex min-h-[70vh] flex-col justify-center overflow-hidden md:min-h-[480px] md:rounded-[20px] ${className ?? ""}`}>
      {/* ── Background ── */}
      <div className="absolute inset-0 z-0">
        <Image
          src={data.backgroundImage}
          alt="BMJ Greenhouse"
          fill
          className="object-cover object-center"
          priority
          sizes="100vw"
        />
      </div>
      <div
        className="absolute inset-0 z-[1]"
        style={{
          background: "linear-gradient(to bottom, rgba(27,58,45,0.75) 0%, rgba(27,58,45,0.50) 50%, rgba(27,58,45,0.85) 100%)",
        }}
      />

      {/* ── Body ── */}
      <div className="relative z-20 mx-auto flex w-full max-w-[var(--content-max-w)] flex-col justify-center gap-6 px-6 py-12 pb-[100px] md:gap-7 md:px-[var(--content-pad-x)] md:pb-20">
        {/* ── Copy block: badge + heading + desc ── */}
        <div className="flex flex-col gap-4">
          <div className="border-l-4 border-[var(--color-brand-accent)] pl-5 md:border-l-0 md:pl-0">
            <span className="inline-flex w-fit items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.20em] text-[var(--color-brand-accent)] mb-1 md:gap-2 md:rounded-lg md:border md:border-white/20 md:bg-[linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.06))] md:px-4 md:py-1.5 md:text-[11px] md:tracking-[0.06em] md:text-white/90 md:backdrop-blur-[6px] md:mb-0">
              <span className="material-symbols-outlined text-sm text-[var(--color-brand-accent)]">eco</span>
              {data.badge}
            </span>

            <h1 className="font-serif text-[32px] font-bold italic leading-[1.1] text-white [text-shadow:0_4px_16px_rgba(0,0,0,0.3)] md:text-[clamp(36px,5vw,52px)] md:not-italic md:[text-shadow:none]">
              {/* Phone: word-per-line with br */}
              <span className="md:hidden">
                {headingWords.map((word, i) => (
                  <span key={i}>
                    {word}
                    {i < headingWords.length - 1 ? <br /> : "."}
                  </span>
                ))}
              </span>
              {/* Desktop: single line */}
              <span className="hidden md:inline">{data.heading}</span>
            </h1>

            <p className="text-sm leading-relaxed text-white/70 max-w-[320px] md:text-[15px] md:text-white/80 md:max-w-[480px]">{data.description}</p>
          </div>

          {/* Trending tags — desktop only (inside copy for grid layout) */}
          <div className="hidden text-xs text-white/50 md:flex md:items-center md:gap-1.5 md:flex-wrap md:mt-2">
            <span className="font-bold uppercase tracking-[0.06em]">TRENDING:</span>
            {data.trendingTags.map((tag, i) => (
              <span key={tag}>
                {i > 0 && <span className="text-white/30">, </span>}
                <a href="#" className="text-white/70 no-underline transition-[color] duration-150 hover:text-white">
                  {tag}
                </a>
              </span>
            ))}
          </div>
        </div>

        {/* ── Bottom: CTA buttons + Trust (phone only) ── */}
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:gap-3">
            <Link href={data.ctaPrimaryHref} className="flex w-full items-center justify-center gap-2 rounded-md bg-[var(--color-brand-accent)] px-6 py-3.5 text-[13px] font-bold uppercase tracking-[0.08em] text-brand-dark no-underline transition-[opacity] duration-200 hover:opacity-90 md:w-auto md:rounded-full md:px-8 md:text-sm md:normal-case md:tracking-normal">
              <span className="material-symbols-outlined hidden text-lg md:inline">eco</span>
              {data.ctaPrimaryLabel}
              <span className="material-symbols-outlined text-lg md:hidden">trending_flat</span>
            </Link>
            <Link href={data.ctaSecondaryHref} className="flex w-full items-center justify-center gap-2 rounded-md border border-white/30 bg-white/15 px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-white no-underline backdrop-blur-[8px] transition-[background,border-color] duration-200 hover:bg-white/25 hover:border-white/50 md:w-auto md:rounded-full md:px-7 md:py-3.5 md:text-sm md:normal-case md:tracking-normal">
              {data.ctaSecondaryLabel}
            </Link>
          </div>

          {/* Phone Trust Pills — glassmorphism bar */}
          <div className="flex gap-3 overflow-x-auto py-3 [scrollbar-width:none] [-webkit-overflow-scrolling:touch] [&::-webkit-scrollbar]:hidden md:hidden">
            {trustStripData.pills.map((pill) => (
              <div key={pill.icon} className="flex shrink-0 items-center gap-1.5 rounded-lg border border-white/12 bg-white/8 px-3 py-2 backdrop-blur-[8px]">
                <span className="material-symbols-outlined text-base text-[var(--color-brand-accent)]">{pill.icon}</span>
                <span className="text-[11px] font-semibold text-white/90 whitespace-nowrap">{pill.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* ── Desktop Trust Strip — injected as children ── */}
      {children}
    </section>
  );
}
