import Image from "next/image";
type PortfolioStat = { value: string; label: string; icon: string };

type PortfolioHeroProps = {
  title: string;
  subtitle: string;
  description: string;
  backgroundImage: string;
  stats: PortfolioStat[];
};

export default function PortfolioHero({
  title,
  subtitle,
  description,
  backgroundImage,
  stats,
}: PortfolioHeroProps) {
  return (
    <section id="hero" aria-label="Portfolio Hero" className="relative flex min-h-0 flex-col justify-center overflow-hidden md:min-h-[480px] md:rounded-[20px]">
      {/* ── Background ── */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <Image
          src={backgroundImage}
          alt="BMJ Nursery landscape"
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
            {/* Badge */}
            <span className="inline-flex w-fit items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.20em] text-[var(--color-brand-accent)] mb-1 md:gap-2 md:rounded-lg md:border md:border-white/20 md:bg-[linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.06))] md:px-4 md:py-1.5 md:text-[11px] md:tracking-[0.06em] md:text-white/90 md:backdrop-blur-[6px] md:mb-0">
              <span className="material-symbols-outlined text-sm text-[var(--color-brand-accent)]">local_florist</span>
              Kelompok Tani Cipanas
            </span>

            {/* Heading */}
            <h1 className="font-serif text-[32px] font-bold italic leading-[1.1] text-white [text-shadow:0_4px_16px_rgba(0,0,0,0.3)] md:text-[clamp(36px,5vw,52px)] md:not-italic md:[text-shadow:none]">
              <span className="md:hidden">{title}</span>
              <span className="hidden md:inline">{title}</span>
            </h1>

            {/* Subtitle as accent desc */}
            <p className="font-serif text-base text-[var(--color-brand-accent)] italic md:text-lg">
              {subtitle}
            </p>

            <p className="text-sm leading-relaxed text-white/70 max-w-[320px] md:text-[15px] md:text-white/80 md:max-w-[480px]">{description}</p>
          </div>
        </div>

        {/* Stats bar — replaces CTA section */}
        <div className="mt-2 flex flex-wrap gap-4 border-t border-white/10 pt-5 md:gap-8">
          {stats.map((stat, i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 backdrop-blur-sm md:h-12 md:w-12">
                <span className="material-symbols-outlined text-lg text-[var(--color-brand-accent)] md:text-xl">
                  {stat.icon}
                </span>
              </div>
              <div>
                <p className="font-serif text-xl leading-none font-bold text-white md:text-2xl">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-[10px] font-bold tracking-[0.12em] text-white/45 uppercase">
                  {stat.label}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
