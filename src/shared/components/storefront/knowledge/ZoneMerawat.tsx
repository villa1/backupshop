import type { KnowledgeZoneMerawatData } from "@/shared/lib/schemas/knowledge-sections";

type Props = { data: KnowledgeZoneMerawatData };

export function ZoneMerawat({ data }: Props) {
  return (
    <section
      className="bg-brand-bg relative overflow-hidden px-4 py-8 md:px-0 md:py-16"
      id="merawat"
    >
      <div className="container-page relative z-10">
        {/* Mobile header */}
        <div className="mb-6 flex flex-col gap-1 pl-1 md:hidden">
          <div className="flex items-center gap-2">
            <span className="text-foreground/20 font-serif text-xl italic">{data.sectionNumber}</span>
            <h2 className="text-foreground font-serif text-xl">{data.sectionTitle}</h2>
          </div>
          <span className="text-muted-foreground block pl-[2.2rem] font-sans text-xs font-light tracking-widest uppercase">
            {data.mobileSubtitle}
          </span>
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

        {/* Desktop: cards grid */}
        <div className="bg-muted hidden rounded-2xl p-8 md:block">
          <div className="grid grid-cols-2 gap-6">
            {data.careCategories.map((cat, i: number) => (
              <a
                key={i}
                href="#"
                className="bg-card hover:shadow-hover group border-border flex items-start gap-4 rounded-xl border p-5 transition-shadow"
              >
                <div className="bg-accent/10 text-accent flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full">
                  <span className="material-symbols-outlined text-2xl">{cat.icon}</span>
                </div>
                <div>
                  <h4 className="text-foreground mb-1 font-serif text-base">{cat.subtitle}</h4>
                  <p className="text-muted-foreground line-clamp-2 text-xs leading-relaxed">
                    Panduan lengkap {cat.subtitle.toLowerCase()} untuk tanaman tropis Anda.
                  </p>
                  <span className="text-2xs text-muted-foreground group-hover:text-accent mt-2 inline-flex items-center gap-1 font-bold transition-colors">
                    {cat.count} artikel
                    <span className="material-symbols-outlined text-2xs transform transition-transform group-hover:translate-x-0.5">
                      arrow_forward
                    </span>
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* Mobile: compact icon grid */}
        <div className="grid grid-cols-2 gap-3 md:hidden">
          {data.careCategories.map((cat, i: number) => (
            <a
              key={i}
              href="#"
              className="bg-card shadow-soft border-border hover:border-foreground group flex aspect-square flex-col items-center justify-center rounded-xl border p-4 text-center transition-all"
            >
              <span className="material-symbols-outlined text-foreground mb-2 text-3xl">
                {cat.icon}
              </span>
              <h4 className="text-foreground mb-1 font-serif text-sm">{cat.title}</h4>
              <div className="text-2xs text-muted-foreground group-hover:text-accent mt-1 flex items-center gap-1 font-medium transition-colors">
                {cat.count} artikel
                <span className="material-symbols-outlined text-2xs transform transition-transform group-hover:translate-x-0.5">
                  arrow_forward
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
