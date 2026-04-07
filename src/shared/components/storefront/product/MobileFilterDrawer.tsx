"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useCallback } from "react";
import { Portal } from "@/shared/ui/portal";
import { useOverlay } from "@/shared/hooks/use-overlay";
import type { ActiveFilters, PriceRange } from "./ProductListingClient";

type GroupItem = {
  id: string;
  name: string;
  slug: string;
};

interface MobileFilterDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  groups: GroupItem[];
  activeFilters: ActiveFilters;
  priceRange: PriceRange;
}

const SORT_OPTIONS = [
  { label: "Terbaru", value: "newest" },
  { label: "Harga: Rendah → Tinggi", value: "price-asc" },
  { label: "Harga: Tinggi → Rendah", value: "price-desc" },
  { label: "Populer", value: "popular" },
];

const CARE_OPTIONS = [
  { value: "", label: "Semua", icon: "select_all" },
  { value: "easy", label: "Mudah", icon: "sentiment_satisfied" },
  { value: "medium", label: "Sedang", icon: "sentiment_neutral" },
  { value: "hard", label: "Sulit", icon: "sentiment_dissatisfied" },
] as const;

export default function MobileFilterDrawer({
  isOpen,
  onClose,
  groups,
  activeFilters,
  priceRange,
}: MobileFilterDrawerProps) {
  const stableClose = useCallback(() => onClose(), [onClose]);
  useOverlay(isOpen, stableClose);

  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedSort, setSelectedSort] = useState(activeFilters.sort || "newest");
  const [selectedCare, setSelectedCare] = useState(activeFilters.care || "");
  const [selectedGroup, setSelectedGroup] = useState(activeFilters.group || "");
  const [minPrice, setMinPrice] = useState(activeFilters.minPrice?.toString() || "");
  const [maxPrice, setMaxPrice] = useState(activeFilters.maxPrice?.toString() || "");

  // React 19: "Adjusting state based on props" via useState (not ref)
  // When drawer transitions closed→open, re-sync form from current filters
  const [prevOpen, setPrevOpen] = useState(false);
  if (isOpen && !prevOpen) {
    setPrevOpen(true);
    setSelectedSort(activeFilters.sort || "newest");
    setSelectedCare(activeFilters.care || "");
    setSelectedGroup(activeFilters.group || "");
    setMinPrice(activeFilters.minPrice?.toString() || "");
    setMaxPrice(activeFilters.maxPrice?.toString() || "");
  } else if (!isOpen && prevOpen) {
    setPrevOpen(false);
  }

  const handleApply = useCallback(() => {
    const params = new URLSearchParams();

    // Preserve search query
    const currentQ = searchParams?.get("q");
    if (currentQ) params.set("q", currentQ);

    if (selectedSort !== "newest") params.set("sort", selectedSort);
    if (selectedGroup) params.set("group", selectedGroup);
    if (selectedCare) params.set("care", selectedCare);

    const min = minPrice ? Number(minPrice) : undefined;
    const max = maxPrice ? Number(maxPrice) : undefined;
    if (min && !isNaN(min)) params.set("minPrice", min.toString());
    if (max && !isNaN(max)) params.set("maxPrice", max.toString());

    const qs = params.toString();
    router.push(`/product${qs ? `?${qs}` : ""}`);
    onClose();
  }, [
    router,
    searchParams,
    selectedSort,
    selectedCare,
    selectedGroup,
    minPrice,
    maxPrice,
    onClose,
  ]);

  const handleReset = useCallback(() => {
    setSelectedSort("newest");
    setSelectedCare("");
    setSelectedGroup("");
    setMinPrice("");
    setMaxPrice("");
    router.push("/product");
    onClose();
  }, [router, onClose]);

  if (!isOpen) return null;

  return (
    <Portal>
      <div
        className="fixed top-0 left-0 z-[100] w-screen lg:hidden"
        style={{ height: "100dvh" }}
        role="dialog"
        aria-modal="true"
        aria-label="Filter dan urutkan produk"
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />

        {/* Bottom Sheet */}
        <div
          className="bg-background animate-in slide-in-from-bottom absolute right-0 bottom-0 left-0 max-h-[85dvh] overflow-y-auto rounded-t-[24px] shadow-2xl duration-300"
          style={{ paddingBottom: "max(env(safe-area-inset-bottom, 0px), 8px)" }}
        >
          {/* Handle */}
          <div className="flex justify-center pt-3 pb-2">
            <div className="bg-foreground/20 h-1 w-10 rounded-full" />
          </div>

          <div className="px-5 pb-8">
            {/* Header */}
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-foreground font-serif text-lg font-bold">Filter & Urutkan</h2>
              <button
                onClick={onClose}
                className="bg-muted flex h-8 w-8 items-center justify-center rounded-full"
                aria-label="Tutup filter"
              >
                <span
                  className="material-symbols-outlined text-foreground text-lg"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </div>

            {/* Kategori */}
            <div className="mb-6">
              <h3 className="text-muted-foreground mb-3 text-xs font-bold tracking-widest uppercase">
                Kategori
              </h3>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => setSelectedGroup("")}
                  className={`rounded-full border px-4 py-2 font-serif text-xs font-bold transition-colors ${!selectedGroup
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-muted border-border text-foreground hover:bg-primary/10"
                    }`}
                >
                  Semua
                </button>
                {groups.map((group) => (
                  <button
                    key={group.id}
                    onClick={() => setSelectedGroup(group.slug)}
                    className={`rounded-full border px-4 py-2 font-serif text-xs font-bold transition-colors ${selectedGroup === group.slug
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted border-border text-foreground hover:bg-primary/10"
                      }`}
                  >
                    {group.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Rentang Harga */}
            <div className="mb-6">
              <h3 className="text-muted-foreground mb-3 text-xs font-bold tracking-widest uppercase">
                Rentang Harga
              </h3>
              <div className="flex gap-3">
                <div className="relative w-full">
                  <span className="text-muted-foreground absolute top-2 left-3 text-[9px] font-bold tracking-wider">
                    MIN
                  </span>
                  <input
                    className="text-foreground border-border bg-muted focus:border-ring w-full rounded-xl border pt-5 pb-1 pl-3 text-xs font-bold focus:ring-0 focus:outline-none"
                    placeholder={priceRange.min.toLocaleString("id-ID")}
                    type="text"
                    inputMode="numeric"
                    aria-label="Input harga minimum"
                    value={minPrice}
                    onChange={(e) => setMinPrice(e.target.value)}
                  />
                </div>
                <div className="relative w-full">
                  <span className="text-muted-foreground absolute top-2 left-3 text-[9px] font-bold tracking-wider">
                    MAX
                  </span>
                  <input
                    className="text-foreground border-border bg-muted focus:border-ring w-full rounded-xl border pt-5 pb-1 pl-3 text-xs font-bold focus:ring-0 focus:outline-none"
                    placeholder={priceRange.max.toLocaleString("id-ID")}
                    type="text"
                    inputMode="numeric"
                    aria-label="Input harga maksimum"
                    value={maxPrice}
                    onChange={(e) => setMaxPrice(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Tingkat Perawatan */}
            <div className="mb-6">
              <h3 className="text-muted-foreground mb-3 text-xs font-bold tracking-widest uppercase">
                Tingkat Perawatan
              </h3>
              <div className="flex flex-wrap gap-2">
                {CARE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSelectedCare(opt.value)}
                    className={`flex items-center gap-1.5 rounded-full border px-4 py-2 font-serif text-xs font-bold transition-colors ${selectedCare === opt.value
                        ? "bg-primary text-primary-foreground border-primary"
                        : "bg-muted border-border text-foreground hover:bg-primary/10"
                      }`}
                  >
                    <span className="material-symbols-outlined text-sm" aria-hidden="true">
                      {opt.icon}
                    </span>
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Urutkan */}
            <div className="mb-8">
              <h3 className="text-muted-foreground mb-3 text-xs font-bold tracking-widest uppercase">
                Urutkan
              </h3>
              <div className="flex flex-col gap-1">
                {SORT_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    htmlFor={`mobile-sort-${opt.value}`}
                    className="hover:bg-muted flex cursor-pointer items-center gap-3 rounded-lg p-2.5 transition-colors"
                  >
                    <input
                      type="radio"
                      name="mobile-sort"
                      id={`mobile-sort-${opt.value}`}
                      checked={selectedSort === opt.value}
                      onChange={() => setSelectedSort(opt.value)}
                      className="border-border text-primary focus:ring-ring h-4 w-4 rounded-full bg-transparent"
                    />
                    <span className="text-muted-foreground font-serif text-sm font-medium">
                      {opt.label}
                    </span>
                  </label>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className="border-border text-foreground flex-1 rounded-full border-2 py-3.5 text-sm font-bold tracking-widest uppercase transition-transform active:scale-[0.98]"
              >
                Reset
              </button>
              <button
                onClick={handleApply}
                className="bg-primary text-primary-foreground flex flex-[2] items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold tracking-widest uppercase shadow-lg transition-transform active:scale-[0.98]"
              >
                Terapkan Filter
              </button>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
}
