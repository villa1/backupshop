/* Section 9: FAQ — common purchase questions
   Desktop: 2-col grid of accordions
   Mobile: single column stack

   Uses native <details> for zero-JS accordion */

import type { LayananFAQData } from "@/shared/lib/schemas/layanan-sections";

type Props = { data: LayananFAQData };

export function LayananFAQ({ data }: Props) {
  return (
    <section className="mx-auto w-full max-w-4xl py-8">
      <h2 className="text-brand-dark mb-8 text-center font-serif text-2xl font-bold">
        {data.sectionTitle}
      </h2>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {data.items.map((faq) => (
          <details
            key={faq.q}
            className="group border-brand-dark h-fit overflow-hidden rounded-xl border bg-white"
          >
            <summary className="text-brand-dark hover:bg-brand-bg flex cursor-pointer list-none items-center justify-between p-5 font-medium transition-colors">
              <span>{faq.q}</span>
              <span className="ml-2 shrink-0 transition group-open:rotate-180">
                <span className="material-icons">expand_more</span>
              </span>
            </summary>
            <div className="text-brand-dark/70 px-5 pt-0 pb-5 text-sm leading-relaxed">{faq.a}</div>
          </details>
        ))}
      </div>
    </section>
  );
}
