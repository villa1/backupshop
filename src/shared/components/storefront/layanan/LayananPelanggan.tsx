/* Section 6: Siapa Pelanggan Kami — customer personas
   Desktop: 3-col grid with dividers
   Mobile: vertical stack */

import type { LayananPelangganData } from "@/shared/lib/schemas/layanan-sections";

type Props = { data: LayananPelangganData };

export function LayananPelanggan({ data }: Props) {
  return (
    <section className="bg-brand-surface border-brand-dark rounded-2xl border p-8">
      <h2 className="text-brand-dark mb-10 text-center font-serif text-2xl font-bold">
        {data.sectionTitle}
      </h2>

      <div className="divide-brand-dark/10 grid grid-cols-1 gap-8 divide-y md:grid-cols-3 md:divide-x md:divide-y-0">
        {data.personas.map((p) => (
          <article
            key={p.title}
            className="flex flex-col items-center px-4 pt-4 text-center md:pt-0"
          >
            <span className="material-symbols-outlined text-brand-dark mb-4 text-4xl">
              {p.icon}
            </span>
            <h3 className="mb-2 text-lg font-bold">{p.title}</h3>
            <p className="text-brand-dark/70 mb-3 text-sm">{p.desc}</p>
            <p className="text-brand-dark/50 bg-brand-bg rounded px-2 py-1 text-xs">
              Solusi: {p.solution}
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
