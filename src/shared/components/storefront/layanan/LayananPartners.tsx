/* Section: Partner logos — social proof bar
   Desktop: centered horizontal flex
   Mobile: horizontal scroll with icon + text pairs */

import type { LayananPartnersData } from "@/shared/lib/schemas/layanan-sections";

type Props = { data: LayananPartnersData };

export function LayananPartners({ data }: Props) {
  return (
    <section className="border-brand-dark/10 border-y bg-white/50 py-8">
      <p className="text-brand-dark/60 mb-6 text-center text-xs font-bold tracking-widest uppercase">
        {data.label}
      </p>

      {/* Desktop: centered wrap */}
      <div className="hidden flex-wrap items-center justify-center gap-8 opacity-60 grayscale transition-all duration-500 hover:grayscale-0 md:flex md:gap-16">
        {data.partners.map((p) => (
          <span key={p.name} className="text-brand-dark font-serif text-xl font-bold">
            {p.name}
          </span>
        ))}
      </div>

      {/* Mobile: horizontal scroll */}
      <div className="scrollbar-hide flex items-center gap-6 overflow-x-auto px-5 md:hidden">
        {data.partners.map((p, i) => (
          <div key={p.name} className="flex shrink-0 items-center gap-1">
            {i > 0 && <div className="bg-brand-dark/10 mr-5 h-4 w-[1px] shrink-0" />}
            <span className="material-symbols-outlined text-2xl opacity-50 grayscale">
              {p.icon}
            </span>
            <span className="text-brand-dark text-sm font-bold tracking-tighter opacity-50">
              {p.name}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}
