/* Section 3: Cara Kerja — 4 steps
   Desktop: 4-col grid with circle icons + horizontal connector line
   Mobile: vertical timeline with connecting line */

import type { LayananCaraKerjaData } from "@/shared/lib/schemas/layanan-sections";

type Props = { data: LayananCaraKerjaData };

export function LayananCaraKerja({ data }: Props) {
  return (
    <section className="w-full">
      <div className="bento-card bg-brand-off-white border-brand-dark rounded-2xl border p-8">
        {/* Section title */}
        <div className="mb-10 flex flex-col items-center text-center">
          <h2 className="text-brand-dark font-serif text-2xl font-bold">{data.sectionTitle}</h2>
          <div className="bg-brand-accent mt-2 h-0.5 w-12" />
        </div>

        {/* Desktop: 4-col grid */}
        <div className="relative hidden grid-cols-4 gap-6 md:grid">
          {/* Connector line */}
          <div className="bg-brand-dark/10 absolute top-[48px] right-[12%] left-[12%] -z-0 h-[2px]" />

          {data.steps.map((step) => (
            <div
              key={step.title}
              className="group relative z-10 flex flex-col items-center text-center"
            >
              <div className="bg-brand-surface border-brand-dark mb-4 flex h-24 w-24 items-center justify-center rounded-full border shadow-soft transition-transform group-hover:scale-110">
                <span className="material-symbols-outlined text-brand-dark text-4xl">
                  {step.icon}
                </span>
              </div>
              <h3 className="text-brand-dark mb-2 text-lg font-bold">{step.title}</h3>
              <p className="text-brand-dark/60 max-w-[200px] text-sm">{step.desc}</p>
            </div>
          ))}
        </div>

        {/* Mobile: vertical timeline */}
        <div className="relative ml-2 space-y-0 md:hidden">
          <div className="bg-brand-dark/20 absolute top-4 bottom-4 left-[15px] w-0.5" />

          {data.steps.map((step, i) => (
            <div
              key={step.title}
              className={`relative flex gap-5 ${i < data.steps.length - 1 ? "pb-8" : ""} group`}
            >
              <div
                className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${i === data.steps.length - 1
                  ? "bg-brand-dark text-white"
                  : "bg-brand-surface border-brand-dark border-2"
                  }`}
              >
                {i === data.steps.length - 1 ? (
                  <span className="material-icons text-sm">check</span>
                ) : (
                  <span className="text-xs font-bold">{i + 1}</span>
                )}
              </div>
              <div>
                <h3 className="text-brand-dark text-sm font-bold">
                  {step.title.replace(/^\d+\.\s/, "")}
                </h3>
                <p className="text-brand-dark/60 mt-1 text-xs">{step.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
