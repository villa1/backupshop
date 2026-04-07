"use client";

import { useRef, useState, useEffect } from "react";
import Image from "next/image";
import { StaggerChildren } from "../layout/StaggerChildren";

type TestimonialItem = {
  id: string;
  name: string;
  company: string | null;
  avatar: string | null;
  rating: number;
  text: string;
  plant?: { name: string; slug: string } | null;
};

type Props = {
  testimonials: TestimonialItem[];
};

function Stars({ rating }: { rating: number }) {
  const full = Math.floor(rating);
  const hasHalf = rating % 1 !== 0;
  return (
    <div className="text-brand-accent flex">
      {Array.from({ length: full }).map((_, i) => (
        <span key={i} className="material-symbols-outlined text-xs md:text-sm">
          star
        </span>
      ))}
      {hasHalf && <span className="material-symbols-outlined text-xs md:text-sm">star_half</span>}
    </div>
  );
}

function TestimonialCard({ t }: { t: TestimonialItem }) {
  const initials = t.name
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <article className="bento-card border-brand-dark break-inside-avoid rounded-xl border bg-white p-4 md:rounded-2xl md:p-6">
      <div className="mb-3 flex items-start justify-between md:mb-4">
        <div className="flex items-center gap-2 md:gap-3">
          {t.avatar ? (
            <Image
              alt={t.name}
              className="h-8 w-8 rounded-full object-cover md:h-10 md:w-10"
              src={t.avatar}
              width={40}
              height={40}
            />
          ) : (
            <div className="bg-brand-dark text-2xs flex h-8 w-8 items-center justify-center rounded-full font-bold text-white md:h-10 md:w-10 md:text-xs">
              {initials}
            </div>
          )}
          <div>
            <h4 className="text-brand-dark text-xs font-bold md:text-sm">{t.name}</h4>
            <p className="text-2xs text-brand-dark/50 md:text-xs">{t.company}</p>
          </div>
        </div>
        <Stars rating={t.rating} />
      </div>
      <p className="text-brand-dark/80 text-xs leading-relaxed md:text-sm">{t.text}</p>
      {t.plant && <p className="text-2xs text-brand-accent mt-2 italic">Tentang: {t.plant.name}</p>}
    </article>
  );
}

export function TestimonialsSection({ testimonials }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    const handleScroll = () => {
      const scrollLeft = el.scrollLeft;
      const cardWidth = el.firstElementChild
        ? (el.firstElementChild as HTMLElement).offsetWidth + 12
        : 1;
      setActiveIndex(Math.round(scrollLeft / cardWidth));
    };
    el.addEventListener("scroll", handleScroll, { passive: true });
    return () => el.removeEventListener("scroll", handleScroll);
  }, []);

  if (testimonials.length === 0) return null;

  return (
    <section id="testimonials-section">
      {/* Desktop: CSS columns masonry */}
      <StaggerChildren
        stagger={0.15}
        className="hidden columns-1 space-y-6 [column-gap:24px] md:block md:columns-2 lg:columns-3"
      >
        {testimonials.map((t) => (
          <TestimonialCard key={t.id} t={t} />
        ))}
      </StaggerChildren>

      {/* Mobile: horizontal scroll with dots */}
      <div className="md:hidden">
        <div
          ref={scrollRef}
          className="scrollbar-hide -mx-1 flex snap-x snap-mandatory gap-3 overflow-x-auto px-1 pb-4"
        >
          {testimonials.map((t) => (
            <div key={t.id} className="max-w-[300px] min-w-[280px] shrink-0 snap-center">
              <TestimonialCard t={t} />
            </div>
          ))}
        </div>
        {/* Dot indicators */}
        <div className="mt-2 flex justify-center gap-1.5">
          {testimonials.map((_, i) => (
            <div
              key={i}
              className={`h-1.5 w-1.5 rounded-full transition-colors ${i === activeIndex ? "bg-brand-dark" : "bg-brand-dark/20"
                }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
