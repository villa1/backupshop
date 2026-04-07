/* Section 6: Green Space CTA */

import type { GreenSpaceCtaData } from "@/shared/lib/schemas/homepage-sections";

type Props = { data: GreenSpaceCtaData };

export function GreenSpaceCTA({ data }: Props) {
  return (
    <section id="greenspace-cta" className="w-full">
      <div className="bento-card bg-brand-dark border-brand-dark relative flex flex-col items-center justify-between gap-6 overflow-hidden rounded-2xl border p-6 text-center text-white md:flex-row md:gap-8 md:p-8 md:text-left lg:p-12">
        {/* SVG cross pattern background */}
        <div
          className="absolute inset-0 bg-white/5 opacity-20"
          style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")" }}
        />
        <div className="relative z-10 max-w-2xl">
          <h2 className="mb-2 font-serif text-2xl italic md:text-3xl lg:text-4xl">{data.heading}</h2>
          <p className="text-sm font-light text-white/80 md:text-lg">{data.description}</p>
        </div>
        <div className="relative z-10 w-full md:w-auto">
          <button className="bg-whatsapp hover:bg-whatsapp-hover flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white shadow-lg transition-all md:w-auto md:gap-3 md:px-8 md:py-4 md:text-base">
            <span className="material-icons text-lg md:text-2xl">chat</span>
            {data.ctaText}
          </button>
        </div>
      </div>
    </section>
  );
}
