"use client";

import { useEffect, useState } from "react";
import type { OverviewStickyNavData } from "@/shared/lib/schemas/overview-sections";

type Props = { data: OverviewStickyNavData };

export function OverviewStickyNav({ data }: Props) {
  const [activeId, setActiveId] = useState<string>(data.items[0]?.id ?? "tentang");

  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY + 160;
      for (let i = data.items.length - 1; i >= 0; i--) {
        const el = document.getElementById(data.items[i].id);
        if (el && el.offsetTop <= scrollY) {
          setActiveId(data.items[i].id);
          return;
        }
      }
      setActiveId(data.items[0]?.id ?? "tentang");
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [data.items]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 80;
      window.scrollTo({ top, behavior: "smooth" });
    }
  };

  return (
    <nav
      className="border-border from-card to-card/80 border-y bg-gradient-to-b backdrop-blur-sm"
      aria-label="Navigasi halaman overview"
    >
      <div className="mx-auto w-full max-w-[var(--content-max-w)] px-[var(--content-pad-x)]">
        <div
          className="scrollbar-hide flex touch-pan-x items-center gap-2 overflow-x-auto py-3 lg:justify-center lg:gap-3"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {data.items.map((item) => (
            <button
              key={item.id}
              onClick={() => scrollTo(item.id)}
              className={`flex-shrink-0 rounded-full border px-4 py-2 text-xs font-medium transition-all duration-200 lg:text-sm ${activeId === item.id
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-card text-muted-foreground border-border hover:text-foreground hover:border-foreground/30"
                }`}
              aria-current={activeId === item.id ? "true" : undefined}
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}
