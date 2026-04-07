import MaterialIcon from "./MaterialIcon";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/ui/accordion";
import type { FAQItem } from "@/shared/lib/data/types/pdp";

type ProductFAQProps = {
  items: FAQItem[];
};

export default function ProductFAQ({ items }: ProductFAQProps) {
  if (items.length === 0) return null;

  return (
    <section aria-label="Pertanyaan umum" className="relative">
      <div className="mb-4 flex items-start gap-3">
        <div className="bg-accent/15 border-accent/25 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
          <MaterialIcon name="help" className="text-accent" size={20} />
        </div>
        <div>
          <span className="text-accent flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] uppercase">
            <span className="bg-accent h-1.5 w-1.5 rounded-full" />
            FAQ
          </span>
          <h2 className="text-foreground mt-0.5 font-serif text-2xl font-bold">Pertanyaan Umum</h2>
        </div>
      </div>

      <div className="bg-card border-border relative overflow-hidden rounded-2xl border shadow-sm">
        <div className="from-accent via-primary/40 h-1 bg-gradient-to-r to-transparent" />

        <Accordion type="single" collapsible className="divide-border divide-y">
          {items.map(({ question, answer }, idx) => (
            <AccordionItem key={idx} value={`faq-${idx}`} className="border-none px-6">
              <AccordionTrigger className="gap-3 py-4 hover:no-underline">
                <span className="flex items-center gap-3 text-left">
                  <span className="bg-primary/10 text-primary flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold">
                    {idx + 1}
                  </span>
                  <span className="text-foreground text-[13px] font-bold">{question}</span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-4 pl-10">
                <p className="text-foreground/65 text-[13px] leading-[1.8]">{answer}</p>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>

        <div className="pointer-events-none absolute right-3 bottom-3 opacity-[0.03]">
          <MaterialIcon name="quiz" size={72} className="text-accent" />
        </div>
      </div>

      {/* JSON-LD FAQ structured data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: items.map(({ question, answer }) => ({
              "@type": "Question",
              name: question,
              acceptedAnswer: { "@type": "Answer", text: answer },
            })),
          }),
        }}
      />
    </section>
  );
}
