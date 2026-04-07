"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback } from "react";
import { cn } from "@/shared/lib/utils";

/**
 * ShopToolbar — V4D HeaderBar
 *
 * Breadcrumb + heading + sort pills (desktop)
 * Mobile category pills (horizontal scroll)
 * All styles are inline Tailwind — no external CSS dependency.
 */

type GroupItem = {
  id: string;
  name: string;
  slug: string;
};

const SORT_OPTIONS = [
  { label: "Terbaru", value: "newest" },
  { label: "Harga ↑", value: "price-asc" },
  { label: "Harga ↓", value: "price-desc" },
  { label: "Populer", value: "popular" },
];

interface ShopToolbarProps {
  onOpenFilter?: () => void;
  groups: GroupItem[];
  totalCount: number;
  activeSort: string;
}

export default function ShopToolbar({
  onOpenFilter,
  groups,
  totalCount,
  activeSort,
}: ShopToolbarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSort = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams?.toString() ?? "");
      if (value === "newest") {
        params.delete("sort");
      } else {
        params.set("sort", value);
      }
      const qs = params.toString();
      router.push(`/product${qs ? `?${qs}` : ""}`);
    },
    [router, searchParams]
  );

  return (
    <>
      {/* Mobile: Category Pills */}
      <div
        id="shop-toolbar"
        className="bg-brand-bg border-brand-border relative z-40 w-full border-b shadow-sm lg:hidden"
      >
        <div className="flex items-center justify-between px-4 py-2">
          <div className="scrollbar-hide flex flex-1 items-center gap-2 overflow-x-auto pr-3">
            <Link
              href="/product"
              className="bg-primary text-primary-foreground shrink-0 rounded-full px-4 py-2 font-serif text-xs font-bold whitespace-nowrap shadow-md"
            >
              Semua
            </Link>
            {groups.map((group) => (
              <Link
                key={group.id}
                href={`/product?group=${group.slug}`}
                className="bg-card border-border text-foreground active:bg-primary active:text-primary-foreground shrink-0 rounded-full border px-4 py-2 font-serif text-xs font-bold whitespace-nowrap"
              >
                {group.name}
              </Link>
            ))}
          </div>
          <button
            onClick={onOpenFilter}
            className="ml-3 flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border-none bg-brand-dark px-4 py-1.5 text-xs font-bold uppercase tracking-[0.05em] text-white shadow-soft cursor-pointer transition-transform duration-100 active:scale-95"
          >
            <span className="material-symbols-outlined text-sm">tune</span>
            Filter
          </button>
        </div>
      </div>

      {/* Desktop: Header Bar with breadcrumb + heading + sort pills */}
      <div id="header-bar" className="bg-brand-bg hidden border-b border-brand-border lg:block">
        <nav className="mx-auto max-w-[var(--content-max-w)] px-[var(--content-pad-x)] pt-3 text-xs text-brand-dark/50" aria-label="Breadcrumb">
          <Link href="/" className="hover:text-brand-dark transition-colors">
            Beranda
          </Link>
          {" / "}
          <strong>Produk</strong>
        </nav>
        <div className="mx-auto flex max-w-[var(--content-max-w)] items-center justify-between px-[var(--content-pad-x)] py-2 pb-3">
          <div className="flex items-center">
            <h2 className="font-serif text-[22px] font-bold text-brand-dark">Katalog Tanaman Hias Premium</h2>
            <span className="ml-3 text-[11px] font-semibold text-brand-dark/35">{totalCount} spesimen · 2026</span>
          </div>
          <div className="flex gap-1.5">
            {SORT_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => handleSort(opt.value)}
                className={cn(
                  "rounded-full px-4 py-1.5 text-xs font-semibold cursor-pointer border transition-colors duration-150",
                  activeSort === opt.value
                    ? "bg-brand-dark text-white border-brand-dark"
                    : "bg-transparent text-brand-dark border-[hsl(var(--border-soft)/0.1)] hover:border-[hsl(var(--border-soft)/0.3)] hover:bg-brand-off-white"
                )}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
