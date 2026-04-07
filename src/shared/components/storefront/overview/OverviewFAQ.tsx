"use client";

import { useState } from "react";
import type { OverviewFAQData } from "@/shared/lib/schemas/overview-sections";

type Props = { data: OverviewFAQData };

interface FAQItem {
  question: string;
  answer: string;
}

export function OverviewFAQ({ data }: Props) {
  const faqItems = data.items as FAQItem[];
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const toggle = (i: number) => setOpenIdx(openIdx === i ? null : i);

  const half = Math.ceil(faqItems.length / 2);
  const left = faqItems.slice(0, half);
  const right = faqItems.slice(half);

  const renderItem = (item: FAQItem, gIdx: number) => (
    <div key={gIdx} className="bg-card border-border overflow-hidden rounded-xl border">
      <button
        onClick={() => toggle(gIdx)}
        className="hover:bg-muted/30 flex w-full items-center justify-between gap-3 p-4 text-left transition-colors lg:p-5"
        aria-expanded={openIdx === gIdx}
      >
        <span className="text-foreground font-serif text-sm leading-snug font-semibold lg:text-base">
          {item.question}
        </span>
        <span
          className={`material-symbols-outlined text-muted-foreground flex-shrink-0 transition-transform duration-300 ${openIdx === gIdx ? "rotate-180" : ""}`}
        >
          expand_more
        </span>
      </button>
      <div
        className={`grid transition-all duration-300 ease-in-out ${openIdx === gIdx ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
          }`}
      >
        <div className="overflow-hidden">
          <div className="px-4 pb-4 lg:px-5 lg:pb-5">
            <p className="text-muted-foreground text-sm leading-relaxed">{item.answer}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <section id="faq" className="space-y-4 lg:space-y-6">
      <div className="text-center">
        <span className="bg-muted text-foreground text-2xs mb-3 inline-block rounded-full px-3 py-1.5 font-bold tracking-wider uppercase lg:mb-4 lg:text-xs">
          {data.badge}
        </span>
        <h2 className="text-foreground mb-2 font-serif text-xl font-bold lg:text-3xl">{data.heading}</h2>
        <p className="text-muted-foreground mx-auto max-w-2xl text-sm lg:text-base">{data.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
        <div className="space-y-3 lg:space-y-4">{left.map((item, i) => renderItem(item, i))}</div>
        <div className="space-y-3 lg:space-y-4">
          {right.map((item, i) => renderItem(item, half + i))}
        </div>
      </div>
    </section>
  );
}
