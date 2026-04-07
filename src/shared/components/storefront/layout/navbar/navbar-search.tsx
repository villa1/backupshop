"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { useState, useRef, useCallback, useEffect } from "react";
import { useSearchSuggestions } from "@/shared/hooks/use-search-suggestions";
import type { NavbarVisualState } from "./use-navbar-state";
import { cn } from "@/shared/lib/utils";

/* ═══════════════════════════════════════════════════════════
   NavbarSearch — Zone 4 (Phase 9.1 Step 3)

   Tailwind-first search with autocomplete dropdown.
   Zero BEM dependency. Hidden below md breakpoint.

   Two orthogonal state systems (NEVER mixed):
     1. visualState → container color/border (SEARCH_STYLES)
     2. search internal → focus, query, suggestions, activeIndex
        (SEARCH_ITEM_STYLES — independent)

   Internal state owns:
     - useSearchSuggestions hook
     - isFocused / click-outside
     - keyboard navigation (arrow keys, enter, escape)

   Design tokens used:
     border-brand-border, text-brand-text, text-brand-text-muted,
     bg-brand-surface, bg-brand-gray, text-brand-dark,
     text-brand-accent, text-primary
   ═══════════════════════════════════════════════════════════ */

// ── Style Map 1: Navbar visual state ───────────────────────
// Controls container appearance. Has nothing to do with dropdown.

const SEARCH_STYLES: Record<NavbarVisualState, {
    icon: string;
    input: string;
    inputFocus: string;
    placeholder: string;
}> = {
    default: {
        icon: "text-brand-text-muted",
        input: "border-brand-border bg-transparent text-brand-text",
        inputFocus: "focus:border-brand-dark focus:ring-2 focus:ring-brand-dark/12",
        placeholder: "placeholder:text-brand-text-muted",
    },
    shrunk: {
        icon: "text-brand-text-muted",
        input: "border-brand-border bg-transparent text-brand-text h-8",
        inputFocus: "focus:border-brand-dark focus:ring-2 focus:ring-brand-dark/12",
        placeholder: "placeholder:text-brand-text-muted",
    },
    "hero-overlay": {
        icon: "text-brand-text-muted",
        input: "border-brand-border bg-transparent text-brand-text",
        inputFocus: "focus:border-brand-dark focus:ring-2 focus:ring-brand-dark/12",
        placeholder: "placeholder:text-brand-text-muted",
    },
    "hero-shrunk": {
        icon: "text-brand-text-muted",
        input: "border-brand-border bg-transparent text-brand-text h-8",
        inputFocus: "focus:border-brand-dark focus:ring-2 focus:ring-brand-dark/12",
        placeholder: "placeholder:text-brand-text-muted",
    },
    "hero-scrolled": {
        icon: "text-white/60",
        input: "border-white/30 bg-white/10 text-white",
        inputFocus: "focus:border-white/60 focus:ring-2 focus:ring-white/20",
        placeholder: "placeholder:text-white/50",
    },
    hidden: {
        icon: "text-brand-text-muted",
        input: "border-brand-border bg-transparent text-brand-text",
        inputFocus: "focus:border-brand-dark focus:ring-2 focus:ring-brand-dark/12",
        placeholder: "placeholder:text-brand-text-muted",
    },
};

// ── Style Map 2: Search internal state ─────────────────────
// Controls dropdown item appearance. Independent of visualState.

type SearchItemStyles = {
    default: string;
    highlighted: string;
    section: string;
    name: string;
    price: string;
    arrow: string;
    viewAll: string;
    empty: string;
};

const SEARCH_ITEM_STYLES: SearchItemStyles = {
    default: "bg-transparent text-brand-text",
    highlighted: "bg-brand-gray",
    section: "text-brand-text-muted",
    name: "text-brand-dark",
    price: "text-brand-accent",
    arrow: "text-brand-text-muted opacity-40",
    viewAll: "text-primary",
    empty: "text-brand-text-muted",
};

// ── Component ──────────────────────────────────────────────

interface NavbarSearchProps {
    visualState: NavbarVisualState;
}

export function NavbarSearch({ visualState }: NavbarSearchProps) {
    const [isFocused, setIsFocused] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();
    const styles = SEARCH_STYLES[visualState];

    const {
        query,
        setQuery,
        suggestions,
        recentSearches,
        activeIndex,
        addRecentSearch,
        handleKeyDown,
    } = useSearchSuggestions();

    const handleSubmit = useCallback(
        (q: string) => {
            const trimmed = q.trim();
            if (!trimmed) return;
            addRecentSearch(trimmed);
            router.push(`/product?q=${encodeURIComponent(trimmed)}`);
            setQuery("");
            setIsFocused(false);
            inputRef.current?.blur();
        },
        [router, setQuery, addRecentSearch]
    );

    const handleSelect = useCallback(
        (label: string, slug?: string) => {
            addRecentSearch(label);
            if (slug) {
                router.push(`/product/${slug}`);
            } else {
                router.push(`/product?q=${encodeURIComponent(label)}`);
            }
            setQuery("");
            setIsFocused(false);
            inputRef.current?.blur();
        },
        [router, setQuery, addRecentSearch]
    );

    // Click outside → close
    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setIsFocused(false);
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    const showDropdown = isFocused && (query.trim().length > 0 || recentSearches.length > 0);

    return (
        <div
            ref={containerRef}
            className="relative hidden min-w-20 max-w-[460px] flex-1 md:block"
        >
            <label htmlFor="navbar-search-input" className="sr-only">
                Cari produk
            </label>

            {/* Search icon */}
            <span
                className={cn(
                    "material-icons pointer-events-none absolute left-[clamp(10px,0.5vw+4px,14px)] top-1/2 -translate-y-1/2",
                    "text-[clamp(18px,0.3vw+14px,22px)]",
                    styles.icon,
                )}
            >
                search
            </span>

            {/* Input */}
            <input
                ref={inputRef}
                id="navbar-search-input"
                type="text"
                placeholder="Cari produk, kategori, dan lainnya"
                className={cn(
                    "w-full rounded-lg border font-sans outline-none",
                    "h-[clamp(34px,0.5vw+28px,40px)]",
                    "pl-[clamp(34px,1vw+24px,44px)] pr-3.5",
                    "text-[clamp(0.75rem,0.15vw+0.6rem,0.875rem)]",
                    "transition-[border-color,box-shadow,height] duration-200",
                    styles.input,
                    styles.inputFocus,
                    styles.placeholder,
                )}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onKeyDown={(e) => {
                    if (e.key === "Enter" && activeIndex < 0) {
                        handleSubmit(query);
                    } else if (e.key === "Escape") {
                        setIsFocused(false);
                        inputRef.current?.blur();
                    } else {
                        handleKeyDown(e, handleSelect);
                    }
                }}
            />

            {/* Dropdown — uses SEARCH_ITEM_STYLES (independent of visualState) */}
            {showDropdown && (
                <div
                    className={cn(
                        "absolute left-0 right-0 top-[calc(100%+6px)] z-60 overflow-hidden",
                        "rounded-xl border border-brand-border bg-brand-surface",
                        "shadow-dropdown",
                        "animate-in fade-in slide-in-from-top-1 duration-150",
                    )}
                >
                    {/* Live suggestions */}
                    {query.trim().length > 0 && suggestions.length > 0 && (
                        <div className="py-2">
                            {suggestions.map((s, i) => (
                                <button
                                    key={`${s.type}-${s.label}`}
                                    className={cn(
                                        "flex w-full cursor-pointer items-center gap-2.5 border-none px-3.5 py-2 text-left",
                                        "transition-colors duration-100",
                                        i === activeIndex
                                            ? SEARCH_ITEM_STYLES.highlighted
                                            : cn(SEARCH_ITEM_STYLES.default, "hover:bg-brand-gray"),
                                    )}
                                    onClick={() => handleSelect(s.label, s.slug)}
                                    onMouseDown={(e) => e.preventDefault()}
                                >
                                    {s.image ? (
                                        <Image
                                            src={s.image}
                                            alt=""
                                            width={36}
                                            height={36}
                                            className="size-9 shrink-0 rounded-lg object-cover"
                                        />
                                    ) : (
                                        <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-gray text-brand-text-muted">
                                            <span className="material-symbols-outlined text-lg">
                                                {s.type === "category" ? "category" : "potted_plant"}
                                            </span>
                                        </div>
                                    )}
                                    <div className="flex min-w-0 flex-1 flex-col gap-px">
                                        <span className={cn("truncate text-[13px] font-semibold", SEARCH_ITEM_STYLES.name)}>
                                            {s.label}
                                        </span>
                                        {s.price && (
                                            <span className={cn("text-[11px] font-bold", SEARCH_ITEM_STYLES.price)}>
                                                {s.price}
                                            </span>
                                        )}
                                    </div>
                                    <span className={cn("material-symbols-outlined ml-auto text-base", SEARCH_ITEM_STYLES.arrow)}>
                                        north_west
                                    </span>
                                </button>
                            ))}
                            <button
                                className={cn(
                                    "block w-full cursor-pointer border-t border-brand-border bg-transparent px-3.5 py-2.5",
                                    "text-center text-xs font-semibold transition-colors duration-100",
                                    SEARCH_ITEM_STYLES.viewAll,
                                    "hover:bg-brand-gray",
                                )}
                                onClick={() => handleSubmit(query)}
                                onMouseDown={(e) => e.preventDefault()}
                            >
                                Lihat semua hasil untuk &quot;{query}&quot; →
                            </button>
                        </div>
                    )}

                    {/* No results */}
                    {query.trim().length > 0 && suggestions.length === 0 && (
                        <div className="py-2">
                            <p className={cn("px-4 py-4 text-center text-[13px]", SEARCH_ITEM_STYLES.empty)}>
                                Tidak ada saran. Tekan Enter untuk mencari.
                            </p>
                        </div>
                    )}

                    {/* Recent searches */}
                    {query.trim().length === 0 && recentSearches.length > 0 && (
                        <div className="py-2">
                            <div className={cn(
                                "px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-widest",
                                SEARCH_ITEM_STYLES.section,
                            )}>
                                Pencarian Terakhir
                            </div>
                            {recentSearches.slice(0, 3).map((text) => (
                                <button
                                    key={text}
                                    className={cn(
                                        "flex w-full cursor-pointer items-center gap-2.5 border-none px-3.5 py-2 text-left",
                                        "transition-colors duration-100",
                                        SEARCH_ITEM_STYLES.default,
                                        "hover:bg-brand-gray",
                                    )}
                                    onClick={() => handleSelect(text)}
                                    onMouseDown={(e) => e.preventDefault()}
                                >
                                    <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-brand-gray text-brand-text-muted">
                                        <span className="material-symbols-outlined text-lg">history</span>
                                    </div>
                                    <div className="flex min-w-0 flex-1 flex-col gap-px">
                                        <span className={cn("truncate text-[13px] font-semibold", SEARCH_ITEM_STYLES.name)}>
                                            {text}
                                        </span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
