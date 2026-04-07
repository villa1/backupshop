/* Section 2: USP Cards — 3 key advantages
   Desktop: 3-col grid
   Mobile: vertical stack */

import type { LayananUSPData } from "@/shared/lib/schemas/layanan-sections";

type Props = { data: LayananUSPData };

export function LayananUSP({ data }: Props) {
  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
      {data.cards.map((card) => (
        <div
          key={card.icon}
          className="border-brand-dark flex items-start gap-4 rounded-xl border bg-white p-6 shadow-sm transition-shadow hover:shadow-md"
        >
          <div className="bg-brand-bg text-brand-dark flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
            <span className="material-symbols-outlined text-2xl">{card.icon}</span>
          </div>
          <div>
            <h2 className="text-brand-dark mb-1 font-serif text-lg font-bold">{card.title}</h2>
            <p className="text-brand-dark/70 text-sm">{card.desc}</p>
          </div>
        </div>
      ))}
    </section>
  );
}
