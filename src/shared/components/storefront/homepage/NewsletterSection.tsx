"use client";

/* Section 12: Newsletter */

import { useState } from "react";
import type { NewsletterSectionData } from "@/shared/lib/schemas/homepage-sections";

type Props = {
  data: NewsletterSectionData;
};

export function NewsletterSection({ data }: Props) {
  const [email, setEmail] = useState("");

  return (
    <section id="newsletter-section">
      <div className="bento-card bg-brand-off-white border-brand-dark flex flex-col items-center rounded-2xl border p-6 text-center md:p-8 lg:p-16">
        <span className="material-icons text-brand-dark/20 mb-3 text-3xl md:mb-4 md:text-4xl">
          mail_outline
        </span>
        <h2 className="text-brand-dark mb-3 font-serif text-2xl md:mb-4 md:text-3xl lg:text-4xl">
          {data.heading} <span className="text-brand-accent italic">{data.headingHighlight}</span>
        </h2>
        <p className="text-brand-dark/70 mb-6 max-w-lg text-sm md:mb-8 md:text-base">
          {data.description}
        </p>
        <form className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
          <input
            className="border-brand-dark/20 text-brand-dark focus:ring-brand-accent focus:border-brand-accent flex-1 rounded-full border bg-white px-5 py-2.5 text-sm outline-none focus:ring-1 md:px-6 md:py-3"
            placeholder={data.placeholder}
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <button
            type="submit"
            className="bg-brand-dark hover:bg-brand-dark/90 rounded-full px-6 py-2.5 text-sm font-bold text-white shadow-lg transition-colors md:px-8 md:py-3"
          >
            {data.ctaText}
          </button>
        </form>
        <p className="text-2xs text-brand-dark/60 mt-3 md:mt-4 md:text-xs">{data.disclaimer}</p>
      </div>
    </section>
  );
}
