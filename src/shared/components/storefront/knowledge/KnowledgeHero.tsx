import Image from "next/image";
import type { KnowledgeHeroData } from "@/shared/lib/schemas/knowledge-sections";

type Props = { data: KnowledgeHeroData };

export function KnowledgeHero({ data }: Props) {
  return (
    <section id="hero" aria-label="Knowledge Hero" className="relative flex min-h-0 flex-col justify-center overflow-hidden md:min-h-[480px] md:rounded-[20px]">
      {/* ── Background ── */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <Image
          src={data.heroImage}
          alt={data.heroImageAlt}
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
      <div className="relative z-20 mx-auto flex w-full max-w-[var(--content-max-w)] flex-col justify-center gap-6 px-6 py-12 md:gap-7 md:px-[var(--content-pad-x)] md:pb-12">
        <div className="flex flex-col gap-4">
          <div className="border-l-4 border-[var(--color-brand-accent)] pl-5 md:border-l-0 md:pl-0">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex w-fit items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.20em] text-[var(--color-brand-accent)] mb-1 md:gap-2 md:rounded-lg md:border md:border-white/20 md:bg-[linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.06))] md:px-4 md:py-1.5 md:text-[11px] md:tracking-[0.06em] md:text-white/90 md:backdrop-blur-[6px] md:mb-0">
                <span className="material-symbols-outlined text-sm text-[var(--color-brand-accent)]">menu_book</span>
                {data.badge1}
              </span>
              <span className="hidden md:inline-flex w-fit items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.20em] text-[var(--color-brand-accent)] md:gap-2 md:rounded-lg md:border md:border-white/20 md:bg-[linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.06))] md:px-4 md:py-1.5 md:text-[11px] md:tracking-[0.06em] md:text-white/90 md:backdrop-blur-[6px]">
                <span className="material-symbols-outlined text-sm text-[var(--color-brand-accent)]">verified</span>
                {data.badge2}
              </span>
            </div>

            {/* Heading */}
            <h1 className="font-serif text-[32px] font-bold italic leading-[1.1] text-white [text-shadow:0_4px_16px_rgba(0,0,0,0.3)] md:text-[clamp(36px,5vw,52px)] md:not-italic md:[text-shadow:none]">
              <span className="md:hidden">
                {data.headingLine1}
                <br />
                {data.headingLine2}
              </span>
              <span className="hidden md:inline">
                {data.headingLine1} {data.headingLine2}
              </span>
            </h1>

            {/* Description */}
            <p className="text-sm leading-relaxed text-white/70 max-w-[320px] md:text-[15px] md:text-white/80 md:max-w-[480px]">{data.description}</p>
          </div>
        </div>

        {/* Bottom: Search + Stat */}
        <div className="flex flex-col gap-5">
          {/* Search bar */}
          <form className="relative w-full max-w-md" role="search" action="/knowledge">
            <input
              type="search"
              name="q"
              placeholder={data.searchPlaceholder}
              className="h-[48px] w-full rounded-full border border-white/20 bg-white/10 pr-12 pl-5 text-sm text-white backdrop-blur-sm transition-all placeholder:text-white/40 focus:border-[var(--color-brand-accent)] focus:ring-1 focus:ring-[var(--color-brand-accent)] focus:outline-none"
              aria-label="Cari panduan di Knowledge Hub"
            />
            <button
              type="submit"
              className="absolute top-1.5 right-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-brand-accent)] text-[var(--color-brand-dark)]"
              aria-label="Cari"
            >
              <span className="material-symbols-outlined text-lg">search</span>
            </button>
          </form>

          {/* Stat pill */}
          <div className="mt-2 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 backdrop-blur-sm">
              <span className="material-symbols-outlined text-lg text-[var(--color-brand-accent)]">
                menu_book
              </span>
            </div>
            <div>
              <p className="font-serif text-xl leading-none font-bold text-white">{data.statNumber}</p>
              <p className="mt-0.5 text-[10px] font-bold tracking-[0.12em] text-white/45 uppercase">
                {data.statLabel}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
