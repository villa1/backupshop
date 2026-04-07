/* Section 7: Logistik Terintegrasi — shipping coverage
   Desktop: horizontal flex with shipping partner logos
   Mobile: stacked layout

   Data: BMJ uses third-party logistics (NOT internal fleet) */

import type { LayananLogistikData } from "@/shared/lib/schemas/layanan-sections";

type Props = { data: LayananLogistikData };

export function LayananLogistik({ data }: Props) {
  return (
    <section className="w-full">
      <div className="bg-brand-dark border-brand-dark flex flex-col items-center justify-between gap-8 rounded-xl border p-8 md:flex-row">
        {/* Left: icon + description */}
        <div className="flex items-center gap-6 md:w-1/3">
          <div className="bg-brand-accent/20 border-brand-accent/30 flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full border">
            <span className="material-icons text-brand-accent text-3xl">local_shipping</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{data.heading}</h2>
            <p className="mt-1 text-sm text-white/60">{data.description}</p>
          </div>
        </div>

        {/* Right: logos + guarantee */}
        <div className="flex flex-col items-center justify-end gap-6 md:w-2/3 md:flex-row">
          <div className="flex flex-wrap justify-center gap-4">
            <div className="flex items-center justify-center rounded bg-white px-4 py-2 shadow-md">
              <span className="text-brand-dark text-lg font-extrabold tracking-tighter italic">
                JNE
              </span>
            </div>
            <div className="flex items-center justify-center rounded bg-[#d40511] px-4 py-2 shadow-md">
              <span className="text-lg font-extrabold tracking-wide text-white italic">DHL</span>
            </div>
            <div className="bg-brand-accent flex items-center justify-center rounded px-4 py-2 shadow-md">
              <span className="text-brand-dark flex items-center gap-1 text-sm font-bold tracking-wider uppercase">
                <span className="material-icons text-sm">local_shipping</span>
                CARGO
              </span>
            </div>
          </div>
          <p className="mt-2 w-full text-xs text-white/40 italic md:mt-0 md:w-auto md:text-right">
            {data.guarantee}
          </p>
        </div>
      </div>
    </section>
  );
}
