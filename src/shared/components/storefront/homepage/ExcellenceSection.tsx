/* Section 10: Excellence + Guarantee */

import type { ExcellenceSectionData } from "@/shared/lib/schemas/homepage-sections";
import { StaggerChildren } from "../layout/StaggerChildren";

type Props = {
  data: ExcellenceSectionData;
};

export function ExcellenceSection({ data }: Props) {
  return (
    <section id="excellence-section" aria-label="Keunggulan & Garansi">
      <StaggerChildren stagger={0.2} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        {/* 10A: Excellence Card */}
        <div className="bento-card bg-brand-dark border-brand-dark relative flex min-h-[250px] flex-col justify-between overflow-hidden rounded-2xl border p-6 text-white md:min-h-[300px] md:p-8 lg:col-span-2 lg:p-10">
          <div className="pointer-events-none absolute top-0 right-0 p-6 opacity-5 md:p-10">
            <span className="material-icons text-[120px] leading-none md:text-[200px]">spa</span>
          </div>
          <div className="relative z-10">
            <h2 className="mb-2 font-serif text-2xl md:text-3xl lg:text-4xl xl:text-5xl">
              {data.heading} <br />
              <span className="text-brand-accent italic">{data.headingHighlight}</span>
            </h2>
            <p className="max-w-md text-sm text-white/70 md:text-base">{data.subtitle}</p>
          </div>
          <div className="relative z-10 mt-6 flex items-center gap-4 md:mt-8 md:gap-6">
            <div className="flex -space-x-3 md:-space-x-4">
              {/* Avatar placeholders with icons */}
              <div className="border-brand-dark bg-brand-forest flex h-10 w-10 items-center justify-center rounded-full border-2 md:h-12 md:w-12">
                <span className="material-symbols-outlined text-lg text-white">person</span>
              </div>
              <div className="border-brand-dark bg-brand-forest-light flex h-10 w-10 items-center justify-center rounded-full border-2 md:h-12 md:w-12">
                <span className="material-symbols-outlined text-lg text-white">person</span>
              </div>
              <div className="border-brand-dark bg-brand-muted flex h-10 w-10 items-center justify-center rounded-full border-2 md:h-12 md:w-12">
                <span className="material-symbols-outlined text-lg text-white">person</span>
              </div>
              <div className="border-brand-dark bg-brand-accent text-brand-dark text-2xs flex h-10 w-10 items-center justify-center rounded-full border-2 font-bold md:h-12 md:w-12 md:text-xs">
                {data.partnerCount}
              </div>
            </div>
            <div>
              <p className="text-base font-bold md:text-lg">{data.partnerLabel}</p>
              <p className="text-2xs tracking-widest text-white/50 uppercase md:text-xs">
                {data.partnerSublabel}
              </p>
            </div>
          </div>
        </div>

        {/* 10B: Guarantee Card */}
        <div className="bento-card bg-brand-surface border-brand-dark group relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border p-6 text-center md:p-8">
          <div className="bg-brand-accent/5 absolute inset-0 scale-0 rounded-full transition-transform duration-500 group-hover:scale-100" />
          <span className="material-icons text-brand-accent relative z-10 mb-3 text-4xl md:mb-4 md:text-6xl">
            verified_user
          </span>
          <h2 className="text-brand-dark relative z-10 mb-1 text-4xl font-black md:mb-2 md:text-5xl">
            {data.guaranteeValue}
          </h2>
          <p className="text-brand-dark/60 relative z-10 mb-2 text-xs font-bold tracking-widest uppercase md:mb-4 md:text-sm">
            {data.guaranteeLabel}
          </p>
          <p className="text-brand-dark/80 relative z-10 text-xs italic md:text-sm">
            &quot;{data.guaranteeDescription}&quot;
          </p>
        </div>
      </StaggerChildren>
    </section>
  );
}
