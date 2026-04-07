/* Section 8: CTA — final conversion block
   "Butuh Supply Tanaman?" with WhatsApp + Katalog buttons
   Dark card with texture background */

import type { LayananCTAData } from "@/shared/lib/schemas/layanan-sections";

type Props = { data: LayananCTAData };

export function LayananCTA({ data }: Props) {
  return (
    <section className="w-full">
      <div className="bento-card bg-brand-dark border-brand-dark relative overflow-hidden rounded-2xl border p-8 text-center md:p-12">
        {/* Texture background */}
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />

        <div className="relative z-10 mx-auto max-w-2xl">
          <h2 className="mb-6 font-serif text-3xl font-bold text-white md:text-4xl">{data.heading}</h2>
          <p className="mb-8 text-lg text-white/80">{data.description}</p>

          <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
            {/* Primary: WhatsApp */}
            <a
              href={data.waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="bg-brand-accent text-brand-dark flex w-full items-center justify-center gap-2 rounded-full px-8 py-4 text-lg font-bold shadow-lg transition-all hover:scale-105 hover:bg-white sm:w-auto"
            >
              <span className="material-icons">chat</span>
              {data.waButtonText}
            </a>

            {/* Secondary: Katalog */}
            <a
              href={data.catalogHref}
              className="w-full rounded-full border border-white/30 bg-transparent px-8 py-4 text-center text-lg font-medium text-white transition-colors hover:bg-white/10 sm:w-auto"
            >
              {data.catalogButtonText}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
