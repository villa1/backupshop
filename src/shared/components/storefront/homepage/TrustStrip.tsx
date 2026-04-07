/* Section: Trust Strip — Desktop-only trust badges bar
   Rendered as {children} inside Hero component.
   
   Mobile trust is handled by Hero's built-in hero__trust-mobile
   glassmorphism bar — this component only renders the desktop row.
   
   Migrated from legacy #trust-strip BEM selectors → Tailwind-first */

import type { TrustStripData } from "@/shared/lib/schemas/homepage-sections";

type Props = { data: TrustStripData };

export function TrustStrip({ data }: Props) {
  return (
    <section id="trust-strip" className="absolute bottom-0 left-0 right-0 z-25 hidden w-full md:block">
      {/* Desktop only: dark gradient bar */}
      <div
        className={
          "hidden md:flex justify-center items-center gap-5 " +
          "bg-gradient-to-t from-brand-dark/95 to-brand-dark/85 " +
          "rounded-b-[20px] px-4 py-3.5 " +
          "md:gap-8 md:px-8 lg:gap-12"
        }
      >
        {data.pills.map((pill) => (
          <div key={pill.icon} className="flex items-center gap-2.5">
            <span className="material-symbols-outlined text-[20px] text-brand-accent">
              {pill.icon}
            </span>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-white uppercase tracking-[0.04em]">
                {pill.label}
              </span>
              {pill.subtitle && (
                <span className="text-[10px] text-white/60 leading-snug">
                  {pill.subtitle}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
