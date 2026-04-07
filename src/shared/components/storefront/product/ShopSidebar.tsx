"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useCallback } from "react";
import { cn } from "@/shared/lib/utils";
import type { ActiveFilters, PriceRange } from "./ProductListingClient";

type GroupWithCount = {
  id: string;
  name: string;
  slug: string;
  _count: { plants: number };
};

interface ShopSidebarProps {
  groups: GroupWithCount[];
  activeFilters: ActiveFilters;
  priceRange: PriceRange;
  sidebarSettings?: Record<string, unknown>;
}

/* ── Style Maps (centralized, typed) ── */

const SIDEBAR_CARD = {
  base: "rounded-[14px] border border-border bg-card shadow-[0_1px_3px_hsl(var(--foreground)/0.04),0_4px_12px_hsl(var(--foreground)/0.03)] transition-shadow duration-300 hover:shadow-[0_2px_6px_hsl(var(--foreground)/0.06),0_8px_24px_hsl(var(--foreground)/0.05)]",
} as const;

const HEADING = {
  base: "flex items-center justify-between px-4 pt-3.5 pb-2.5 font-serif text-[13px] font-bold text-brand-dark tracking-[0.02em] border-b-2 border-brand-accent",
  icon: "text-lg text-brand-accent/60",
} as const;

const CAT_ITEM = {
  base: "flex items-center gap-2 rounded-lg px-2.5 py-[5px] font-serif text-[12.5px] font-medium text-foreground no-underline transition-[background-color,transform] duration-200",
  default: "hover:bg-accent hover:translate-x-0.5",
  active: "bg-primary text-primary-foreground font-semibold shadow-[0_2px_8px_hsl(var(--primary)/0.3)] hover:bg-primary hover:translate-x-0",
} as const;

const BADGE = {
  base: "inline-flex items-center gap-[3px] rounded-full border px-2.5 py-1 text-[10px] font-bold cursor-pointer transition-colors duration-200",
  default: "border-[hsl(var(--border-soft)/0.08)] bg-transparent hover:border-primary hover:bg-primary/5",
  active: "bg-primary text-primary-foreground border-primary",
  variants: {
    new: "text-brand-success",
    pop: "text-[hsl(0_72%_51%)]",
    trend: "text-accent",
  },
} as const;

const CARE_ITEM = {
  base: "flex items-center gap-[5px] rounded-full border border-border px-3 py-1.5 font-serif text-xs font-semibold cursor-pointer transition-colors duration-200",
  default: "bg-muted text-muted-foreground hover:bg-accent hover:text-accent-foreground",
  active: "bg-primary text-primary-foreground border-primary",
} as const;

/* ── Icon mapping by GROUP NAME (lowercased) ── */
const CATEGORY_ICONS: Record<string, string> = {
  "aquatic plant": "water_drop",
  aroid: "eco",
  begonia: "local_florist",
  bonsai: "park",
  flower: "local_florist",
  fruit: "nutrition",
  herb: "grass",
  hoya: "favorite",
  "jungle plant": "forest",
  "ornamental plant": "palette",
  platycerium: "filter_vintage",
  sansevieria: "straighten",
  "tanaman proyek": "domain",
  succulent: "potted_plant",
  cactus: "psychiatry",
  philodendron: "nest_eco_leaf",
  monstera: "spa",
};

const CARE_OPTIONS = [
  { value: "", label: "Semua", icon: "select_all" },
  { value: "easy", label: "Mudah", icon: "sentiment_satisfied" },
  { value: "medium", label: "Sedang", icon: "sentiment_neutral" },
  { value: "hard", label: "Sulit", icon: "sentiment_dissatisfied" },
] as const;

function getCategoryIcon(groupName: string): string {
  return CATEGORY_ICONS[groupName.toLowerCase()] || "eco";
}

export default function ShopSidebar({
  groups,
  activeFilters,
  priceRange,
  sidebarSettings,
}: ShopSidebarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  // React 19: "Adjusting state based on props" — official pattern
  const [prevMin, setPrevMin] = useState(activeFilters.minPrice);
  const [prevMax, setPrevMax] = useState(activeFilters.maxPrice);
  const [minPrice, setMinPrice] = useState<string>(activeFilters.minPrice?.toString() || "");
  const [maxPrice, setMaxPrice] = useState<string>(activeFilters.maxPrice?.toString() || "");

  if (prevMin !== activeFilters.minPrice || prevMax !== activeFilters.maxPrice) {
    setPrevMin(activeFilters.minPrice);
    setPrevMax(activeFilters.maxPrice);
    setMinPrice(activeFilters.minPrice?.toString() || "");
    setMaxPrice(activeFilters.maxPrice?.toString() || "");
  }

  const showPriceFilter = (sidebarSettings?.showPriceFilter as boolean) ?? true;
  const showCategoryFilter = (sidebarSettings?.showCategoryFilter as boolean) ?? true;
  const ctaEnabled = (sidebarSettings?.ctaEnabled as boolean) ?? true;
  const ctaTitle = (sidebarSettings?.ctaTitle as string) || "Konsultasi Spesimen";
  const ctaDescription =
    (sidebarSettings?.ctaDescription as string) ||
    "\u201cButuh bantuan memilih? Konsultasi dengan ahli kami.\u201d";
  const ctaButtonText = (sidebarSettings?.ctaButtonText as string) || "Chat WA";
  const ctaWhatsappNumber = (sidebarSettings?.ctaWhatsappNumber as string) || "6281586664516";

  const totalPlants = groups.reduce((acc, g) => acc + g._count.plants, 0);

  /** Build new URL preserving existing params */
  const pushParams = useCallback(
    (updates: Record<string, string | undefined>) => {
      const params = new URLSearchParams(searchParams?.toString() ?? "");
      for (const [key, value] of Object.entries(updates)) {
        if (value === undefined || value === "") {
          params.delete(key);
        } else {
          params.set(key, value);
        }
      }
      const qs = params.toString();
      router.push(`/product${qs ? `?${qs}` : ""}`);
    },
    [router, searchParams]
  );

  /** Build category URL preserving other filters */
  const buildCategoryUrl = useCallback(
    (groupSlug?: string) => {
      const params = new URLSearchParams(searchParams?.toString() ?? "");
      if (groupSlug) {
        params.set("group", groupSlug);
      } else {
        params.delete("group");
      }
      // Remove search query when switching category
      params.delete("q");
      const qs = params.toString();
      return `/product${qs ? `?${qs}` : ""}`;
    },
    [searchParams]
  );

  const applyPriceFilter = useCallback(() => {
    const min = minPrice ? Number(minPrice) : undefined;
    const max = maxPrice ? Number(maxPrice) : undefined;
    if (min !== undefined && isNaN(min)) return;
    if (max !== undefined && isNaN(max)) return;
    pushParams({
      minPrice: min?.toString(),
      maxPrice: max?.toString(),
    });
  }, [minPrice, maxPrice, pushParams]);

  const handleQuickFilter = useCallback(
    (tag: string) => {
      // Toggle: if already active, clear it
      const current = activeFilters.q;
      pushParams({ q: current === tag ? undefined : tag });
    },
    [pushParams, activeFilters.q]
  );

  const handleReset = useCallback(() => {
    setMinPrice("");
    setMaxPrice("");
    router.push("/product");
  }, [router]);

  return (
    <aside
      id="shop-sidebar"
      className="scrollbar-thin sticky top-20 hidden max-h-[calc(100dvh-5rem)] w-[260px] shrink-0 flex-col gap-3 self-start overflow-y-auto min-[1920px]:w-[300px] lg:flex 2xl:w-[280px]"
      aria-label="Sidebar filter produk"
    >
      <div className={SIDEBAR_CARD.base}>
        {/* ── Kategori ── */}
        {showCategoryFilter && (
          <>
            <h3 className={HEADING.base}>
              Kategori
              <span className={cn("material-symbols-outlined", HEADING.icon)} aria-hidden="true">
                category
              </span>
            </h3>
            <div className="px-2 py-1.5">
              <a
                href={buildCategoryUrl()}
                onClick={(e) => {
                  e.preventDefault();
                  router.push(buildCategoryUrl());
                }}
                className={cn(
                  CAT_ITEM.base,
                  !activeFilters.group && !activeFilters.q ? CAT_ITEM.active : CAT_ITEM.default
                )}
              >
                <span className={cn(
                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-200",
                  !activeFilters.group && !activeFilters.q ? "bg-primary-foreground/15" : "bg-muted"
                )}>
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">
                    eco
                  </span>
                </span>
                <span>Semua Tanaman</span>
                <span className={cn(
                  "ml-auto rounded-full px-2 py-0.5 font-sans text-[10px] font-bold",
                  !activeFilters.group && !activeFilters.q
                    ? "bg-primary-foreground/20 text-primary-foreground/85"
                    : "bg-muted text-muted-foreground"
                )}>{totalPlants}</span>
              </a>

              {groups.map((group) => {
                const isActive = activeFilters.group === group.slug;
                return (
                  <a
                    key={group.id}
                    href={buildCategoryUrl(group.slug)}
                    onClick={(e) => {
                      e.preventDefault();
                      router.push(buildCategoryUrl(group.slug));
                    }}
                    className={cn(CAT_ITEM.base, isActive ? CAT_ITEM.active : CAT_ITEM.default)}
                  >
                    <span className={cn(
                      "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors duration-200",
                      isActive ? "bg-primary-foreground/15" : "bg-muted"
                    )}>
                      <span className="material-symbols-outlined text-sm" aria-hidden="true">
                        {getCategoryIcon(group.name)}
                      </span>
                    </span>
                    <span>{group.name}</span>
                    <span className={cn(
                      "ml-auto rounded-full px-2 py-0.5 font-sans text-[10px] font-bold",
                      isActive
                        ? "bg-primary-foreground/20 text-primary-foreground/85"
                        : "bg-muted text-muted-foreground"
                    )}>{group._count.plants}</span>
                  </a>
                );
              })}
            </div>
            <div className="border-t border-border px-3 py-2.5">
              <div className="mb-2 text-[9px] font-bold uppercase tracking-[0.1em] text-muted-foreground">
                Filter Cepat
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  className={cn(
                    BADGE.base,
                    activeFilters.q === "baru"
                      ? BADGE.active
                      : [BADGE.default, BADGE.variants.new]
                  )}
                  onClick={() => handleQuickFilter("baru")}
                >
                  <span className="material-symbols-outlined text-xs" aria-hidden="true">
                    fiber_new
                  </span>
                  Baru
                </button>
                <button
                  className={cn(
                    BADGE.base,
                    activeFilters.q === "populer"
                      ? BADGE.active
                      : [BADGE.default, BADGE.variants.pop]
                  )}
                  onClick={() => handleQuickFilter("populer")}
                >
                  <span className="material-symbols-outlined text-xs" aria-hidden="true">
                    whatshot
                  </span>
                  Populer
                </button>
                <button
                  className={cn(
                    BADGE.base,
                    activeFilters.q === "rare"
                      ? BADGE.active
                      : [BADGE.default, BADGE.variants.trend]
                  )}
                  onClick={() => handleQuickFilter("rare")}
                >
                  <span className="material-symbols-outlined text-xs" aria-hidden="true">
                    trending_up
                  </span>
                  Rare
                </button>
              </div>
            </div>
          </>
        )}

        {/* ── Tingkat Perawatan ── */}
        <div className="mx-4 my-1 h-px bg-border" />
        <details className="group border-none" open>
          <summary className={cn(HEADING.base, "cursor-pointer list-none select-none [&::-webkit-details-marker]:hidden [&::marker]:hidden [&::marker]:content-['']")}>
            Tingkat Perawatan
            <span className={cn("material-symbols-outlined transition-transform duration-300 group-open:rotate-180", HEADING.icon)} aria-hidden="true">
              expand_more
            </span>
          </summary>
          <div className="flex flex-wrap gap-1.5 px-3 py-2.5">
            {CARE_OPTIONS.map((opt) => {
              const isActive = (activeFilters.care || "") === opt.value;
              return (
                <button
                  key={opt.value}
                  className={cn(CARE_ITEM.base, isActive ? CARE_ITEM.active : CARE_ITEM.default)}
                  onClick={() => pushParams({ care: opt.value || undefined })}
                >
                  <span className="material-symbols-outlined text-sm" aria-hidden="true">
                    {opt.icon}
                  </span>
                  <span>{opt.label}</span>
                </button>
              );
            })}
          </div>
        </details>

        {/* ── Harga ── */}
        {showPriceFilter && (
          <>
            <div className="mx-4 my-1 h-px bg-border" />
            <details className="group border-none" open>
              <summary className={cn(HEADING.base, "cursor-pointer list-none select-none [&::-webkit-details-marker]:hidden [&::marker]:hidden [&::marker]:content-['']")}>
                Rentang Harga
                <span
                  className={cn("material-symbols-outlined transition-transform duration-300 group-open:rotate-180", HEADING.icon)}
                  aria-hidden="true"
                >
                  payments
                </span>
              </summary>
              <div className="p-3">
                <div className="mb-2.5 flex gap-2">
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute top-1.5 left-2.5 text-[8px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                      Min
                    </span>
                    <input
                      className="w-full rounded-[10px] border border-border bg-muted px-2.5 pt-5 pb-1.5 text-xs font-semibold text-foreground outline-none transition-colors duration-200 placeholder:text-muted-foreground focus:border-ring"
                      placeholder={priceRange.min.toLocaleString("id-ID")}
                      type="text"
                      inputMode="numeric"
                      aria-label="Input harga minimum"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && applyPriceFilter()}
                    />
                  </div>
                  <div className="relative flex-1">
                    <span className="pointer-events-none absolute top-1.5 left-2.5 text-[8px] font-bold uppercase tracking-[0.08em] text-muted-foreground">
                      Max
                    </span>
                    <input
                      className="w-full rounded-[10px] border border-border bg-muted px-2.5 pt-5 pb-1.5 text-xs font-semibold text-foreground outline-none transition-colors duration-200 placeholder:text-muted-foreground focus:border-ring"
                      placeholder={priceRange.max.toLocaleString("id-ID")}
                      type="text"
                      inputMode="numeric"
                      aria-label="Input harga maksimum"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && applyPriceFilter()}
                    />
                  </div>
                </div>
                <button
                  onClick={applyPriceFilter}
                  className="w-full rounded-lg border-none bg-primary px-2 py-2 text-[11px] font-bold uppercase tracking-[0.06em] text-primary-foreground cursor-pointer transition-colors duration-200 hover:bg-primary/85"
                >
                  Terapkan
                </button>
              </div>
            </details>
          </>
        )}

        {/* ── Reset ── */}
        <div className="mx-4 my-1 h-px bg-border" />
        <button
          onClick={handleReset}
          className="group/reset mt-1 flex w-full items-center justify-center gap-1.5 rounded-[10px] border-none bg-transparent px-2.5 py-2.5 text-[11px] font-bold uppercase tracking-[0.08em] text-muted-foreground cursor-pointer transition-colors duration-200 hover:bg-accent hover:text-primary"
        >
          <span className="material-symbols-outlined text-sm transition-transform duration-500 group-hover/reset:-rotate-180" aria-hidden="true">
            sync
          </span>
          Reset Semua
        </button>

        {/* ── CTA ── */}
        {ctaEnabled && (
          <>
            <div className="mx-4 my-1 h-px bg-border" />
            <div
              className="relative overflow-hidden rounded-b-[14px] px-4 py-4"
              style={{ background: "linear-gradient(135deg, hsl(var(--brand-dark)) 0%, #0d2318 100%)" }}
            >
              <div
                className="pointer-events-none absolute inset-0"
                style={{ background: "radial-gradient(ellipse at top right, rgba(212, 175, 55, 0.08) 0%, transparent 60%)" }}
              />
              <div className="relative mb-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-lg text-brand-accent" aria-hidden="true">
                  psychiatry
                </span>
                <span className="text-[9px] font-bold uppercase tracking-[0.12em] text-white/50">
                  {ctaTitle}
                </span>
              </div>
              <p className="relative mb-2.5 font-serif text-xs italic leading-[1.4] text-white/85">
                {ctaDescription}
              </p>
              <a
                href={`https://wa.me/${ctaWhatsappNumber}`}
                target="_blank"
                rel="noopener noreferrer"
                className="relative inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em] text-brand-accent no-underline transition-colors duration-200 hover:text-white"
              >
                {ctaButtonText}
                <span className="material-symbols-outlined text-xs" aria-hidden="true">
                  arrow_outward
                </span>
              </a>
            </div>
          </>
        )}
      </div>
    </aside>
  );
}
