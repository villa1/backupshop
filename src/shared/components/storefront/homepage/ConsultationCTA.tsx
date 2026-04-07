/* Section 9: Private Consultation CTA */

import type { ConsultationCtaData } from "@/shared/lib/schemas/homepage-sections";

type Props = { data: ConsultationCtaData };

export function ConsultationCTA({ data }: Props) {
  return (
    <section id="consultation-cta" className="grid grid-cols-1 gap-4 md:gap-6 lg:grid-cols-4">
      <div className="bento-card border-brand-dark col-span-1 flex flex-col items-center justify-between gap-6 rounded-2xl border bg-white p-5 md:flex-row md:gap-8 md:p-6 lg:col-span-4 lg:p-8">
        <div className="flex flex-col items-center gap-6 px-2 text-center md:flex-row md:items-center md:gap-8 md:px-4 md:text-left">
          <div className="bg-brand-off-white border-brand-dark/10 flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full border md:h-14 md:w-14">
            <span className="material-icons text-brand-dark text-2xl md:text-3xl">{data.icon}</span>
          </div>
          <div>
            <h3 className="text-brand-dark text-lg font-bold md:text-xl">{data.heading}</h3>
            <p className="text-brand-dark/80 mt-0.5 max-w-lg text-xs md:mt-1 md:text-sm">
              {data.description}
            </p>
          </div>
        </div>
        <div className="w-full flex-shrink-0 px-2 md:w-auto md:px-0">
          <button className="bg-brand-dark hover:bg-brand-dark/90 flex w-full items-center justify-center gap-2 rounded-full px-6 py-2.5 text-sm font-semibold text-white shadow-lg transition-all hover:shadow-xl md:w-auto md:px-8 md:py-3">
            {data.ctaText}
            <span className="material-icons text-sm md:text-base">calendar_month</span>
          </button>
        </div>
      </div>
    </section>
  );
}
