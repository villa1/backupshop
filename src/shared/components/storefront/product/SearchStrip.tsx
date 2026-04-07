"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { cn } from "@/shared/lib/utils";

/**
 * SearchStrip — Premium search hero for plant e-commerce
 *
 * Redesigned as the primary product discovery entry point.
 * Features: rich visual treatment, category quick-filters,
 * popular search suggestions, and result count context.
 */

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import searchBg from "@/assets/images/search-strip-bg.webp";

const POPULAR_SEARCHES = [
  { label: "Monstera", icon: "eco", href: "/product?q=monstera" },
  { label: "Philodendron", icon: "nest_eco_leaf", href: "/product?q=philodendron" },
  { label: "Alocasia", icon: "spa", href: "/product?q=alocasia" },
  { label: "Variegated", icon: "auto_awesome", href: "/product?q=variegated" },
  { label: "Rare Aroids", icon: "diamond", href: "/product?q=rare+aroids" },
];

const QUICK_CATEGORIES = [
  { label: "🌿 Indoor", href: "/product?q=indoor" },
  { label: "🌳 Outdoor", href: "/product?q=outdoor" },
  { label: "✨ Variegated", href: "/product?q=variegated" },
  { label: "🏆 Koleksi Langka", href: "/product?q=rare" },
  { label: "🎁 Gift Ready", href: "/product?q=gift" },
];

interface SearchStripProps {
  defaultValue?: string;
  totalCount?: number;
}

export default function SearchStrip({ defaultValue = "", totalCount }: SearchStripProps) {
  const router = useRouter();
  const [query, setQuery] = useState(defaultValue);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setQuery(defaultValue);
  }, [defaultValue]);

  const handleClear = () => {
    setQuery("");
    router.push("/product");
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/product?q=${encodeURIComponent(query.trim())}`);
      inputRef.current?.blur();
    }
  };

  return (
    <section id="search-strip" aria-label="Cari tanaman hias" className="relative overflow-hidden py-8 md:py-10">
      {/* Background image */}
      <Image
        src={(searchBg as any).src || searchBg}
        alt=""
        className="absolute inset-0 h-full w-full object-cover object-[center_40%]"
        aria-hidden
        fill
        sizes="100vw"
        priority
      />
      {/* Dark overlay for readability */}
      <div
        className="absolute inset-0"
        aria-hidden="true"
        style={{ background: "linear-gradient(180deg, hsla(160 50% 6% / 0.82) 0%, hsla(153 44% 10% / 0.75) 50%, hsla(160 50% 6% / 0.85) 100%)" }}
      />
      {/* Decorative accent glow */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{ background: "radial-gradient(ellipse 60% 80% at 90% 10%, hsl(var(--brand-accent) / 0.1) 0%, transparent 60%), radial-gradient(ellipse 50% 60% at 5% 90%, hsl(160 60% 30% / 0.12) 0%, transparent 50%)" }}
      />

      <div className="relative z-10 mx-auto max-w-[var(--content-max-w)] px-[var(--content-pad-x-sm)] md:px-[var(--content-pad-x)]">
        {/* Headline */}
        <div className="mb-4 text-center md:mb-5">
          <h2 className="mb-1 font-serif text-lg font-bold text-white leading-[1.3] md:text-2xl">
            Temukan Tanaman <span className="italic text-[hsl(var(--brand-accent))]">Impian</span> Anda
          </h2>
          <p className="text-xs text-white/50 md:text-[13px]">
            {totalCount
              ? `Jelajahi ${totalCount}+ spesimen pilihan dari kebun Cipanas`
              : "Koleksi tanaman hias langka & premium dari petani terpercaya"}
          </p>
        </div>

        {/* Search Input */}
        <form className="mx-auto max-w-[640px]" role="search" onSubmit={handleSubmit}>
          <div
            className={cn(
              "relative flex items-center rounded-2xl border-[1.5px] p-1 transition-[background-color,border-color,box-shadow] duration-300",
              isFocused
                ? "border-[hsl(var(--brand-accent)/0.6)] bg-white/12 shadow-[0_0_0_3px_hsl(var(--brand-accent)/0.1),0_8px_32px_rgba(0,0,0,0.2)]"
                : "border-white/15 bg-white/8"
            )}
          >
            <span className={cn(
              "material-symbols-outlined pointer-events-none absolute left-4 text-xl transition-colors duration-200",
              isFocused ? "text-[hsl(var(--brand-accent))]" : "text-white/35"
            )}>search</span>
            <input
              ref={inputRef}
              className="min-w-0 flex-1 border-none bg-transparent py-3 pr-20 pl-[46px] text-sm text-white outline-none placeholder:text-white/35 sm:pr-[100px] sm:text-[15px] sm:py-3.5"
              type="text"
              name="q"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder="Cari nama tanaman, genus, atau kategori..."
              aria-label="Cari tanaman"
              autoComplete="off"
            />
            <AnimatePresence>
              {query && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.8 }}
                  onClick={handleClear}
                  className="absolute right-20 flex h-6 w-6 items-center justify-center rounded-full border-none bg-white/15 text-white/70 cursor-pointer transition-[background-color] duration-150 hover:bg-white/25 sm:right-24"
                  aria-label="Hapus pencarian"
                >
                  <span className="material-symbols-outlined text-sm">close</span>
                </motion.button>
              )}
            </AnimatePresence>
            <button type="submit" className="flex shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-xl border-none bg-[hsl(var(--brand-accent))] px-5 py-2.5 text-sm font-bold text-[hsl(var(--brand-dark))] cursor-pointer transition-[transform,box-shadow,background-color] duration-200 hover:bg-[hsl(42_77%_55%)] hover:-translate-y-px hover:shadow-[0_4px_12px_hsl(var(--brand-accent)/0.3)]" aria-label="Cari">
              <span className="material-symbols-outlined text-lg">search</span>
              <span className="hidden sm:inline">Cari</span>
            </button>
          </div>
        </form>

        {/* Active search indicator */}
        {defaultValue && (
          <motion.div
            className="mt-3 flex items-center justify-center gap-1.5 text-xs text-white/60"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <span className="material-symbols-outlined text-sm">filter_alt</span>
            <span>
              Menampilkan hasil untuk <strong className="text-[hsl(var(--brand-accent))]">"{defaultValue}"</strong>
            </span>
            <button onClick={handleClear} className="ml-1 inline-flex items-center gap-0.5 rounded-full border border-white/20 bg-white/5 px-2.5 py-0.5 text-[11px] text-white/60 cursor-pointer transition-[background-color,color] duration-150 hover:bg-white/12 hover:text-white">
              <span className="material-symbols-outlined text-xs">close</span>
              Reset
            </button>
          </motion.div>
        )}

        {/* Quick Category Pills */}
        {!defaultValue && (
          <div className="scrollbar-hide mt-4 flex flex-wrap justify-center gap-2 max-sm:flex-nowrap max-sm:justify-start max-sm:overflow-x-auto max-sm:pb-1">
            {QUICK_CATEGORIES.map((cat) => (
              <Link key={cat.label} href={cat.href} className="inline-flex items-center gap-1 whitespace-nowrap rounded-full border border-white/12 bg-white/7 px-3.5 py-1.5 text-xs font-medium text-white/75 no-underline transition-[transform,background-color,border-color,color] duration-200 hover:bg-[hsl(var(--brand-accent)/0.15)] hover:border-[hsl(var(--brand-accent)/0.4)] hover:text-[hsl(var(--brand-accent))] hover:-translate-y-px">
                {cat.label}
              </Link>
            ))}
          </div>
        )}

        {/* Popular Searches */}
        {!defaultValue && (
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            <span className="inline-flex items-center gap-[3px] text-[10px] font-bold uppercase tracking-[0.12em] text-white/35">
              <span className="material-symbols-outlined text-xs">trending_up</span>
              Populer
            </span>
            {POPULAR_SEARCHES.map((s) => (
              <Link key={s.label} href={s.href} className="inline-flex items-center gap-[3px] border-b border-dashed border-white/15 px-0 py-0.5 text-[11px] text-white/55 no-underline transition-colors duration-150 hover:border-[hsl(var(--brand-accent)/0.5)] hover:text-[hsl(var(--brand-accent))]">
                <span className="material-symbols-outlined text-xs">{s.icon}</span>
                {s.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
