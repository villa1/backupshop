"use client";

import { useMemo } from "react";
import Image from "next/image";
import type { ArticleExpert } from "@/shared/lib/data/types/article";
import type { TocItem } from "@/shared/lib/utils/toc";
import type { ContentIntel, Section } from "@/shared/lib/utils/content-intel";
import { useActiveHeading } from "@/shared/hooks/use-active-heading";

// ══════════════════════════════════════════════════════════════
// ArticleSidebar — Phase 8 (Content Intelligence UI)
// ══════════════════════════════════════════════════════════════
//
// Phase 7.1: Receives TocItem[] from server (no client HTML parsing)
// Phase 7.3: Active section highlighting via IntersectionObserver
// Phase 8:   Importance-weighted TOC + Key Sections block
//
// ARCHITECTURE:
//   - useActiveHeading hook observes heading elements ONCE
//   - ContentIntel provides importance scores for visual weight
//   - Key Sections auto-generated from top-scoring sections
//   - No querySelectorAll on scroll
//   - No manual scroll position math
//
// ══════════════════════════════════════════════════════════════

type ArticleSidebarProps = {
  toc: TocItem[];
  intel: ContentIntel;
  expert: ArticleExpert;
};

export default function ArticleSidebar({ toc, intel, expert }: ArticleSidebarProps) {
  // Memoize heading IDs to prevent useActiveHeading from re-observing
  const headingIds = useMemo(() => toc.map((item) => item.id), [toc]);
  const activeId = useActiveHeading(headingIds);

  // Build importance score map for O(1) lookup in render
  const importanceMap = useMemo(() => {
    const map = new Map<string, number>();
    function walkSections(sections: Section[]) {
      for (const s of sections) {
        map.set(s.id, s.importanceScore);
        if (s.children.length > 0) walkSections(s.children);
      }
    }
    walkSections(intel.sections);
    return map;
  }, [intel.sections]);

  // Top 3 most important sections (for Key Sections block)
  const keySections = useMemo(() => {
    const flat: { id: string; heading: string; readTime: number; score: number }[] = [];
    function walkFlat(sections: Section[]) {
      for (const s of sections) {
        flat.push({ id: s.id, heading: s.heading, readTime: s.estimatedReadTime, score: s.importanceScore });
        if (s.children.length > 0) walkFlat(s.children);
      }
    }
    walkFlat(intel.sections);
    return flat
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
  }, [intel.sections]);

  return (
    <aside className="hidden space-y-6 lg:col-span-4 lg:block">
      <div className="sticky top-24 space-y-6">
        {/* ── Table of Contents ── */}
        {toc.length > 0 && (
          <div className="bg-background border-border/50 rounded-2xl border p-6 shadow-sm">
            <h3 className="text-foreground border-border/50 mb-4 flex items-center gap-2 border-b pb-2 font-serif text-lg font-semibold">
              <span className="material-symbols-outlined text-accent">toc</span>
              Daftar Isi
            </h3>
            <nav className="flex flex-col gap-1 text-sm" aria-label="Table of contents">
              {toc.map((item) => {
                const isActive = activeId === item.id;
                return (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      const el = document.getElementById(item.id);
                      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    className={`group flex items-center gap-3 rounded-lg py-2 transition-all ${item.level === 4
                      ? "pl-9"
                      : item.level === 3
                        ? "pl-6"
                        : "px-3"
                      } ${isActive
                        ? "bg-accent/10 text-accent font-medium"
                        : "text-muted-foreground hover:bg-muted hover:text-foreground"
                      }`}
                  >
                    <span
                      className={`h-1.5 w-1.5 rounded-full transition-all ${isActive
                        ? "bg-accent scale-125"
                        : "bg-border group-hover:bg-foreground group-hover:scale-125"
                        }`}
                    />
                    {item.text}
                  </a>
                );
              })}
            </nav>
          </div>
        )}

        {/* ── Phase 8: Key Sections ── */}
        {keySections.length > 0 && (
          <div className="bg-accent/5 border-accent/20 rounded-2xl border p-5">
            <h4 className="text-foreground mb-3 flex items-center gap-2 text-sm font-semibold">
              <span className="material-symbols-outlined text-accent text-base">star</span>
              Bagian Penting
            </h4>
            <div className="flex flex-col gap-2">
              {keySections.map((section) => (
                <a
                  key={section.id}
                  href={`#${section.id}`}
                  onClick={(e) => {
                    e.preventDefault();
                    const el = document.getElementById(section.id);
                    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  className="hover:bg-accent/10 group flex items-center justify-between rounded-lg px-3 py-2 transition-all"
                >
                  <span className="text-foreground text-xs font-medium leading-snug">
                    {section.heading}
                  </span>
                  <span className="text-muted-foreground bg-muted shrink-0 rounded-full px-2 py-0.5 text-[10px]">
                    {section.readTime} min
                  </span>
                </a>
              ))}
            </div>
          </div>
        )}

        {/* ── Expert Verification Card ── */}
        <div className="bg-primary text-primary-foreground border-primary relative overflow-hidden rounded-2xl border p-6 shadow-sm">
          <div className="bg-primary-foreground/5 absolute top-0 right-0 h-24 w-24 translate-x-1/2 -translate-y-1/2 rounded-full" />
          <div className="mb-4 flex items-center gap-4">
            <div className="bg-primary-foreground/20 h-12 w-12 rounded-full p-0.5">
              <Image
                src={expert.avatar}
                alt={expert.shortName}
                width={48}
                height={48}
                className="rounded-full object-cover"
              />
            </div>
            <div>
              <p className="text-2xs text-accent font-bold tracking-widest uppercase">
                Diverifikasi Oleh
              </p>
              <p className="font-serif text-lg leading-tight">{expert.shortName}</p>
            </div>
          </div>
          <div className="text-primary-foreground/70 bg-primary-foreground/5 border-primary-foreground/10 mb-4 rounded-lg border p-3 text-xs">
            <span className="material-symbols-outlined mr-1 align-middle text-sm">
              verified_user
            </span>
            {expert.verificationNote}
          </div>
          <button className="bg-accent text-accent-foreground hover:bg-accent/90 w-full rounded-lg py-2 text-xs font-bold tracking-wider uppercase transition-colors">
            Tanya Ahli
          </button>
        </div>

        {/* ── Newsletter ── */}
        <div className="bg-muted border-border/50 rounded-2xl border p-6 text-center">
          <span className="material-symbols-outlined text-foreground mb-2 text-3xl">mail</span>
          <h4 className="text-foreground mb-2 font-serif text-lg">Jurnal Mingguan</h4>
          <p className="text-muted-foreground mb-4 text-xs">
            Tips perawatan tanaman langka langsung ke inbox Anda.
          </p>
          <input
            type="email"
            placeholder="Email Anda"
            className="bg-background focus:ring-accent mb-2 w-full rounded-lg border-none p-3 text-xs focus:ring-1"
          />
          <button className="bg-primary text-primary-foreground hover:bg-primary/90 w-full rounded-lg py-2 text-xs font-bold tracking-wider uppercase transition-colors">
            Langganan
          </button>
        </div>
      </div>
    </aside>
  );
}
