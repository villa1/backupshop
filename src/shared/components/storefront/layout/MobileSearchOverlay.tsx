"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { useRef, useEffect, useCallback } from "react";
import { Portal } from "@/shared/ui/portal";
import { useOverlay } from "@/shared/hooks/use-overlay";
import { useSearchSuggestions } from "@/shared/hooks/use-search-suggestions";

interface MobileSearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  className?: string;
}

const POPULAR_TAGS = [
  { label: "🌱 Monstera", query: "Monstera", hot: true },
  { label: "Aglonema", query: "Aglonema", hot: false },
  { label: "Philodendron", query: "Philodendron", hot: false },
  { label: "Anggrek", query: "Anggrek", hot: false },
  { label: "Alocasia", query: "Alocasia", hot: false },
  { label: "Tanaman Indoor", query: "Tanaman Indoor", hot: false },
];

export function MobileSearchOverlay({ isOpen, onClose, className }: MobileSearchOverlayProps) {
  const stableClose = useCallback(() => onClose(), [onClose]);
  useOverlay(isOpen, stableClose);

  const {
    query,
    setQuery,
    suggestions,
    recentSearches,
    activeIndex,
    addRecentSearch,
    removeRecentSearch,
    clearRecentSearches,
    handleKeyDown,
  } = useSearchSuggestions();

  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  // Focus input when opening
  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => inputRef.current?.focus(), 350);
      return () => clearTimeout(timer);
    } else {
      setQuery("");
    }
  }, [isOpen, setQuery]);

  // Handle search submit
  const handleSubmit = useCallback(
    (q: string) => {
      const trimmed = q.trim();
      if (!trimmed) return;
      addRecentSearch(trimmed);
      router.push(`/product?q=${encodeURIComponent(trimmed)}`);
      onClose();
      setQuery("");
    },
    [router, onClose, setQuery, addRecentSearch]
  );

  // Handle selecting a suggestion
  const handleSelect = useCallback(
    (label: string, slug?: string) => {
      addRecentSearch(label);
      if (slug) {
        router.push(`/product/${slug}`);
      } else {
        router.push(`/product?q=${encodeURIComponent(label)}`);
      }
      onClose();
      setQuery("");
    },
    [router, onClose, setQuery, addRecentSearch]
  );

  // Handle tag/recent click
  const handleTagClick = useCallback(
    (q: string) => {
      handleSubmit(q);
    },
    [handleSubmit]
  );

  // Handle close — clear and close
  const handleClose = useCallback(() => {
    setQuery("");
    onClose();
  }, [onClose, setQuery]);

  const hasQuery = query.trim().length > 0;

  return (
    <Portal>
      <div
        id="mobile-search-overlay"
        className={`fixed inset-0 z-[100] h-[100dvh] w-screen transition-[opacity,visibility] duration-300 ${isOpen ? "visible opacity-100" : "invisible opacity-0"} ${className || ""}`}
        aria-hidden={!isOpen}
        {...(!isOpen ? { "data-inert": "true" } : {})}
      >
        {isOpen && (
          <div
            className="absolute inset-0 z-10 flex flex-col overflow-y-auto overflow-x-hidden [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            style={{
              background: "rgba(245, 240, 232, 0.95)",
              backdropFilter: "blur(20px)",
              WebkitBackdropFilter: "blur(20px)",
              padding: "calc(env(safe-area-inset-top, 12px) + 16px) calc(env(safe-area-inset-right, 0px) + 24px) calc(env(safe-area-inset-bottom, 12px) + 16px) calc(env(safe-area-inset-left, 0px) + 24px)",
            }}
          >
            {/* Header: Input + Close */}
            <div className="flex items-center gap-3 mb-5">
              <div className="relative flex-1">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-xl text-brand-dark/30">search</span>
                <input
                  ref={inputRef}
                  className="w-full rounded-2xl border border-brand-border bg-white/85 py-3.5 pr-4 pl-11 text-sm text-brand-dark shadow-sm outline-none font-sans transition-[border-color] duration-200 placeholder:text-brand-dark/35 focus:border-brand-accent"
                  type="text"
                  placeholder="Cari produk, kategori..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && activeIndex < 0) {
                      handleSubmit(query);
                    } else {
                      handleKeyDown(e, handleSelect);
                    }
                  }}
                />
              </div>
              <button className="flex h-[38px] w-[38px] shrink-0 items-center justify-center rounded-full border border-brand-border bg-brand-surface text-brand-dark shadow-sm cursor-pointer transition-[transform] duration-200 hover:scale-[1.08]" onClick={handleClose} aria-label="Close search">
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* Live suggestions when typing */}
            {hasQuery && suggestions.length > 0 && (
              <div className="mb-6">
                <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-brand-dark/40 mb-3">Saran</div>
                <div className="flex flex-col gap-3">
                  {suggestions.map((s, i) => (
                    <button
                      key={`${s.type}-${s.label}`}
                      className={`flex gap-3.5 rounded-2xl border p-3 no-underline text-left transition-[background] duration-200 ${i === activeIndex
                          ? "bg-white/75 border-brand-accent"
                          : "bg-white/50 border-brand-border hover:bg-white/75"
                        }`}
                      onClick={() => handleSelect(s.label, s.slug)}
                    >
                      {s.type === "product" && s.image ? (
                        <Image
                          src={s.image}
                          alt={s.label}
                          width={48}
                          height={48}
                          className="h-[72px] w-[72px] shrink-0 rounded-xl object-cover"
                        />
                      ) : (
                        <div
                          className="flex h-[72px] w-[72px] shrink-0 items-center justify-center rounded-xl"
                          style={{ background: "rgba(27,58,45,0.06)" }}
                        >
                          <span
                            className="material-symbols-outlined"
                            style={{ fontSize: 24, color: "rgba(27,58,45,0.3)" }}
                          >
                            {s.type === "category" ? "category" : "potted_plant"}
                          </span>
                        </div>
                      )}
                      <div className="flex flex-col justify-center gap-1">
                        <span className="text-sm font-bold text-brand-dark">{s.label}</span>
                        <span className="text-[11px] font-medium text-brand-dark/45">
                          {s.type === "product" ? "Produk" : "Kategori"}
                        </span>
                        {s.price && <span className="text-[13px] font-extrabold text-brand-accent">{s.price}</span>}
                      </div>
                    </button>
                  ))}
                </div>
                <button
                  className="flex w-full items-center justify-center gap-3 py-2.5 text-brand-dark cursor-pointer transition-[opacity] duration-200 hover:opacity-70 mt-2 border-none bg-transparent"
                  onClick={() => handleSubmit(query)}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                    search
                  </span>
                  <span className="text-[13px] font-medium">Lihat semua hasil untuk &quot;{query}&quot;</span>
                </button>
              </div>
            )}

            {/* No results */}
            {hasQuery && suggestions.length === 0 && (
              <div className="mb-6">
                <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-brand-dark/40 mb-3">Hasil untuk &ldquo;{query}&rdquo;</div>
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-brand-dark/50 text-center py-5">
                    Tidak ditemukan. Tekan Enter untuk cari di katalog.
                  </p>
                </div>
              </div>
            )}

            {/* Default view: Popular + Recent */}
            {!hasQuery && (
              <>
                <div className="mb-6">
                  <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-brand-dark/40 mb-3">Populer</div>
                  <div className="flex flex-wrap gap-2">
                    {POPULAR_TAGS.map((tag) => (
                      <button
                        key={tag.query}
                        className={`rounded-full border px-3.5 py-2 text-xs font-semibold cursor-pointer no-underline transition-[background,color,border-color] duration-200 ${tag.hot
                            ? "bg-[rgba(212,175,55,0.12)] border-[rgba(212,175,55,0.30)] text-[#8B7424]"
                            : "bg-white/60 border-brand-border text-brand-dark hover:bg-brand-accent hover:text-brand-dark hover:border-brand-accent"
                          }`}
                        onClick={() => handleTagClick(tag.query)}
                      >
                        {tag.label}
                      </button>
                    ))}
                  </div>
                </div>

                {recentSearches.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between text-[10px] font-bold tracking-[0.15em] uppercase text-brand-dark/40 mb-3">
                      Pencarian Terakhir
                      <button
                        onClick={clearRecentSearches}
                        className="text-[10px] font-semibold text-brand-dark/40 bg-transparent border-none cursor-pointer uppercase tracking-[0.1em]"
                      >
                        Hapus Semua
                      </button>
                    </div>
                    {recentSearches.map((text) => (
                      <div key={text} className="flex items-center gap-3 py-2.5 border-b border-brand-dark/6 text-brand-dark cursor-pointer transition-[opacity] duration-200 hover:opacity-70">
                        <button
                          className="flex flex-1 items-center gap-3 bg-transparent border-none cursor-pointer p-0 text-inherit"
                          onClick={() => handleTagClick(text)}
                        >
                          <span className="material-symbols-outlined text-lg text-brand-dark/20">
                            history
                          </span>
                          <span className="text-[13px] font-medium">{text}</span>
                        </button>
                        <button
                          onClick={() => removeRecentSearch(text)}
                          className="bg-transparent border-none cursor-pointer px-1"
                          aria-label={`Hapus ${text}`}
                        >
                          <span
                            className="material-symbols-outlined"
                            style={{ fontSize: 16, color: "rgba(27,58,45,0.2)" }}
                          >
                            close
                          </span>
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {recentSearches.length === 0 && (
                  <div className="mb-6">
                    <div className="text-[10px] font-bold tracking-[0.15em] uppercase text-brand-dark/40 mb-3">Pencarian Terakhir</div>
                    <p className="text-[13px] text-brand-dark/35">
                      Belum ada pencarian terakhir.
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </Portal>
  );
}
