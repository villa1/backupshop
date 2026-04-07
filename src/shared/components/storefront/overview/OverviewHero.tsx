import Image from "next/image";
import type { OverviewHeroData } from "@/shared/lib/schemas/overview-sections";
type Props = { data: OverviewHeroData };

export function OverviewHero({ data }: Props) {
  return (
    <section id="hero" aria-label="Overview Hero" className="relative flex min-h-0 flex-col justify-center overflow-hidden md:min-h-[480px] md:rounded-[20px]">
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
            {/* NIB Badge */}
            <span className="inline-flex w-fit items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.20em] text-[var(--color-brand-accent)] mb-1 md:gap-2 md:rounded-lg md:border md:border-white/20 md:bg-[linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.06))] md:px-4 md:py-1.5 md:text-[11px] md:tracking-[0.06em] md:text-white/90 md:backdrop-blur-[6px] md:mb-0">
              <span className="material-symbols-outlined text-sm text-[var(--color-brand-accent)]">verified</span>
              {data.nibBadge}
            </span>

            {/* Heading */}
            <h1 className="font-serif text-[32px] font-bold italic leading-[1.1] text-white [text-shadow:0_4px_16px_rgba(0,0,0,0.3)] md:text-[clamp(36px,5vw,52px)] md:not-italic md:[text-shadow:none]">
              <span className="md:hidden">
                {data.headingPrefix}
                <br />
                <span className="text-[var(--color-brand-accent)] italic">{data.headingAccent}</span>
                <br />
                {data.headingSuffix}
              </span>
              <span className="hidden md:inline">
                {data.headingPrefix}{" "}
                <span className="text-[var(--color-brand-accent)] italic">{data.headingAccent}</span>{" "}
                {data.headingSuffix}
              </span>
            </h1>

            {/* Quote */}
            <p className="text-sm leading-relaxed text-white/70 max-w-[320px] md:text-[15px] md:text-white/80 md:max-w-[480px] font-serif text-base italic md:text-lg">{data.heroQuote}</p>
          </div>
        </div>

        {/* Trust badges at bottom */}
        <div className="flex items-center gap-6 text-xs text-white/60">
          <span className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-sm text-[var(--color-brand-accent)]">
              verified
            </span>
            {data.trustBadge1}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-sm text-[var(--color-brand-accent)]">
              spa
            </span>
            {data.trustBadge2}
          </span>
        </div>
      </div>
    </section>
  );
}
