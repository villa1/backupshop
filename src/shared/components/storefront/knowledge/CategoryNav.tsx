"use client";

import { useEffect, useRef, useState } from "react";
import type { KnowledgeCategoryNavData } from "@/shared/lib/schemas/knowledge-sections";

type Props = { data: KnowledgeCategoryNavData };

interface CategoryItem {
  id: string;
  label: string;
  icon: string;
}

export function CategoryNav({ data }: Props) {
  const categories: CategoryItem[] = data.categories.map((c) => ({
    id: c.id,
    label: c.label,
    icon: c.icon,
  }));

  const navRef = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = navRef.current;
    if (!el) return;

    const timeout = setTimeout(() => {
      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.disconnect();
          }
        },
        { threshold: 0.1 }
      );
      observer.observe(el);

      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight && rect.bottom > 0) {
        setVisible(true);
        observer.disconnect();
      }

      return () => observer.disconnect();
    }, 300);

    return () => clearTimeout(timeout);
  }, []);

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const target = document.getElementById(id);
    if (target) {
      const navHeight = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - navHeight;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  const BASE_DELAY = 0.15;
  const STAGGER = 0.1;

  return (
    <nav
      ref={navRef}
      className="border-border from-card to-card/80 border-y bg-gradient-to-b backdrop-blur-sm"
      aria-label="Knowledge categories"
    >
      <div className="mx-auto w-full max-w-[var(--content-max-w)] px-[var(--content-pad-x)]">
        {/* Desktop: full row with dividers */}
        <div className="divide-border hidden divide-x md:grid md:grid-cols-5">
          {categories.map((cat, i) => (
            <a
              key={cat.id}
              href={`#${cat.id}`}
              onClick={(e) => handleClick(e, cat.id)}
              className="group hover:bg-accent/5 relative flex flex-col items-center gap-1.5 px-4 py-5"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateY(0) scale(1)" : "translateY(16px) scale(0.95)",
                transition: `opacity 0.5s cubic-bezier(0.16,1,0.3,1) ${BASE_DELAY + i * STAGGER}s, transform 0.5s cubic-bezier(0.16,1,0.3,1) ${BASE_DELAY + i * STAGGER}s`,
              }}
            >
              <span className="material-symbols-outlined text-primary/70 group-hover:text-primary text-[22px] transition-colors">
                {cat.icon}
              </span>
              <span className="text-foreground group-hover:text-primary font-serif text-sm font-semibold transition-colors">
                {cat.label}
              </span>

              <span className="bg-primary/60 absolute bottom-0 left-1/2 h-[2px] w-0 -translate-x-1/2 rounded-full transition-all duration-300 group-hover:w-2/3" />
            </a>
          ))}
        </div>

        {/* Mobile: horizontal scroll pills */}
        <div
          className="scrollbar-hide -mx-1 flex touch-pan-x items-center gap-2 overflow-x-auto px-1 py-3 md:hidden"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {categories.map((cat, i) => (
            <a
              key={cat.id}
              href={`#${cat.id}`}
              onClick={(e) => handleClick(e, cat.id)}
              className="border-border bg-card text-foreground hover:border-primary/30 hover:bg-accent/5 group flex shrink-0 items-center gap-1.5 rounded-full border py-2.5 pr-4 pl-3 text-sm whitespace-nowrap shadow-sm hover:shadow-md"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? "translateX(0) scale(1)" : "translateX(24px) scale(0.9)",
                transition: `opacity 0.45s cubic-bezier(0.16,1,0.3,1) ${BASE_DELAY + i * STAGGER}s, transform 0.45s cubic-bezier(0.16,1,0.3,1) ${BASE_DELAY + i * STAGGER}s`,
              }}
            >
              <span className="material-symbols-outlined text-primary/60 group-hover:text-primary text-base transition-colors">
                {cat.icon}
              </span>
              <span className="font-medium">{cat.label}</span>

            </a>
          ))}
        </div>
      </div>
    </nav>
  );
}
