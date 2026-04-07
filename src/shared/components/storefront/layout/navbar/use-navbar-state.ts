"use client";

import { usePathname } from "next/navigation";
import { useState, useEffect, useCallback, useRef, useMemo } from "react";

/* ═══════════════════════════════════════════════════════════
   useNavbarState — HEADLESS STATE CONTROLLER

   Phase 9.1 Architecture: separates state engine from UI.
   Manages all scroll behavior, viewport detection, and
   overlay orchestration. Returns typed state + actions
   with ZERO rendering concern.

   Visual State Resolution (priority order):
      1. hidden        → phone + scrolling down
      2. hero-scrolled → homepage + phone + past hero section
      3. hero-shrunk   → homepage + desktop + scrolled (compound state)
      4. hero-overlay  → homepage (frosted glass, dark text)
      5. shrunk        → desktop + scrolled past 60px
      6. default       → all other cases

   Overlay orchestration:
     mobileOpen + isPhone  → MobileMenuGlass
     mobileOpen + !isPhone → MobileMenu (tablet slide-out)
     searchOpen + isPhone  → MobileSearchOverlay
   ═══════════════════════════════════════════════════════════ */

// ── Types ───────────────────────────────────────────────────

/** Resolved visual state — single source of truth for the view layer.
 *  Priority: hidden > hero-scrolled > hero-shrunk > hero-overlay > shrunk > default */
export type NavbarVisualState =
    | "hidden"
    | "hero-overlay"
    | "hero-scrolled"
    | "hero-shrunk"
    | "shrunk"
    | "default";

/** Resolved device type — drives layout decisions in mobile zone.
 *  phone:   ≤767px  (glass buttons, hamburger, search)
 *  tablet:  768–1023px (cart only, slide-out menu)
 *  desktop: ≥1024px (full navbar, no mobile zone) */
export type DeviceType = "phone" | "tablet" | "desktop";

export interface NavbarStateReturn {
    /** Resolved visual state — the view layer maps this directly to classes */
    visualState: NavbarVisualState;

    /** Resolved device type — drives layout in mobile zone */
    device: DeviceType;

    /** Atomic flags (preserved for edge-case logic in subcomponents) */
    isHeroOverlay: boolean;
    isHeroScrolled: boolean;
    isShrunk: boolean;
    isHidden: boolean;

    /** Overlay state — drive which overlay renders */
    mobileOpen: boolean;
    searchOpen: boolean;

    /** Actions — passed to UI event handlers */
    openMobile: () => void;
    closeMobile: () => void;
    openSearch: () => void;
    closeSearch: () => void;

    /** Context — for nav links, logo, etc. */
    pathname: string;
    isHomepage: boolean;
}

// ── Hook ────────────────────────────────────────────────────

export function useNavbarState(): NavbarStateReturn {
    const pathname = usePathname();
    const isHomepage = pathname === "/";

    // ── Core states ──
    const [mobileOpen, setMobileOpen] = useState(false);
    const [searchOpen, setSearchOpen] = useState(false);
    const [isPhone, setIsPhone] = useState(false);
    const [heroInView, setHeroInView] = useState(true);
    const [navHidden, setNavHidden] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);

    // ── Actions (stable refs via useCallback) ──
    const openMobile = useCallback(() => setMobileOpen(true), []);
    const closeMobile = useCallback(() => setMobileOpen(false), []);
    const openSearch = useCallback(() => setSearchOpen(true), []);
    const closeSearch = useCallback(() => setSearchOpen(false), []);

    // ── Effect 1: Track viewport — phone (≤767px), tablet (768-1023px), desktop (≥1024px) ──
    const [isDesktop, setIsDesktop] = useState(true);

    useEffect(() => {
        const mqPhone = window.matchMedia("(max-width: 767px)");
        const mqDesktop = window.matchMedia("(min-width: 1024px)");

        const sync = () => {
            const phone = mqPhone.matches;
            const desktop = mqDesktop.matches;
            setIsPhone(phone);
            setIsDesktop(desktop);
            if (phone || desktop) {
                setMobileOpen(false);
                setSearchOpen(false);
            }
        };

        const handler = () => sync();
        mqPhone.addEventListener("change", handler);
        mqDesktop.addEventListener("change", handler);

        // Sync initial value
        queueMicrotask(sync);

        return () => {
            mqPhone.removeEventListener("change", handler);
            mqDesktop.removeEventListener("change", handler);
        };
    }, []);

    // ── Effect 2: Desktop scroll shrink — compact navbar after 60px ──
    // Phase 11A: RAF-throttled + ref bail-out. useRef for concurrent mode safety.
    const isScrolledRef = useRef(false);
    const scrollTickRef = useRef(false);

    useEffect(() => {
        const onScroll = () => {
            if (scrollTickRef.current) return;
            scrollTickRef.current = true;
            requestAnimationFrame(() => {
                const scrolled = window.scrollY > 60;
                if (scrolled !== isScrolledRef.current) {
                    isScrolledRef.current = scrolled;
                    setIsScrolled(scrolled);
                }
                scrollTickRef.current = false;
            });
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    // ── Effect 3: Hero IntersectionObserver (homepage + phone only) ──
    useEffect(() => {
        if (!isHomepage || !isPhone) return;

        const hero = document.getElementById("hero");
        if (!hero) return;

        const observer = new IntersectionObserver(
            ([entry]) => setHeroInView(entry.isIntersecting),
            { threshold: 0.05 }
        );
        observer.observe(hero);
        return () => observer.disconnect();
    }, [isHomepage, isPhone]);

    // ── Effect 4: Smart hide — hide on scroll down, show on up/idle ──
    // Phase 11B: Tuned thresholds for natural one-handed mobile scroll feel.
    //   Delta: 10px (was 5px — less twitchy during casual thumb movement)
    //   Idle:  700ms (was 400ms — prevents premature reveal during slow browse)
    const effectiveHeroInView = !isHomepage || !isPhone ? true : heroInView;
    const hideTickRef = useRef(false);

    useEffect(() => {
        if (!isPhone) return;

        let lastY = window.scrollY;
        let idleTimer: ReturnType<typeof setTimeout>;

        const onScroll = () => {
            if (hideTickRef.current) return;
            hideTickRef.current = true;
            requestAnimationFrame(() => {
                const y = window.scrollY;

                if (mobileOpen || searchOpen || effectiveHeroInView) {
                    setNavHidden(false);
                    lastY = y;
                    hideTickRef.current = false;
                    return;
                }

                if (y > lastY + 10) setNavHidden(true);
                if (y < lastY - 10) setNavHidden(false);

                clearTimeout(idleTimer);
                idleTimer = setTimeout(() => setNavHidden(false), 700);

                lastY = y;
                hideTickRef.current = false;
            });
        };

        window.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            window.removeEventListener("scroll", onScroll);
            clearTimeout(idleTimer);
        };
    }, [isPhone, effectiveHeroInView, mobileOpen, searchOpen]);

    // ── Effect 5: Listen for bottom-bar Menu tab ──
    useEffect(() => {
        const handler = () => setMobileOpen(true);
        window.addEventListener("mobile-menu-open", handler);
        return () => window.removeEventListener("mobile-menu-open", handler);
    }, []);

    // ── Derived visual flags (explicit, no nested ternaries) ──
    const isHeroOverlay = isHomepage;
    const isHeroScrolled = isHomepage && isPhone && heroInView === false;
    const isShrunk = isScrolled && !isPhone;
    const isHidden = isPhone ? navHidden : false;

    // ── Visual State Resolver (priority chain) ──
    // The view layer consumes this single value for class mapping.
    // Priority order prevents overlapping states:
    //   hidden beats everything (nav is offscreen)
    //   hero-scrolled beats hero-overlay (scrolled past hero on phone)
    //   hero-shrunk = homepage + desktop + scrolled (compound state)
    //   hero-overlay is base homepage state (before scroll)
    //   shrunk is desktop scroll compact (non-homepage)
    //   default is the fallback
    const visualState: NavbarVisualState = (() => {
        if (isHidden) return "hidden";
        if (isHeroScrolled) return "hero-scrolled";
        if (isHeroOverlay && isShrunk) return "hero-shrunk";
        if (isHeroOverlay) return "hero-overlay";
        if (isShrunk) return "shrunk";
        return "default";
    })();

    // ── Device Resolver ──
    const device: DeviceType = isPhone ? "phone" : isDesktop ? "desktop" : "tablet";

    // ── Safety Guard: prevent impossible overlay states after resize ──
    // Edge case: user opens menu on phone → resizes to desktop → overlay orphaned.
    // Effect (not inline) to avoid setState-during-render violation.
    useEffect(() => {
        if (device === "desktop" && (mobileOpen || searchOpen)) {
            setMobileOpen(false);
            setSearchOpen(false);
        }
    }, [device, mobileOpen, searchOpen]);

    // Phase 11A: Stable return object via useMemo — prevents zones from
    // receiving new object refs on every render when nothing changed.
    return useMemo(() => ({
        // Resolved visual state (primary consumer for UI)
        visualState,

        // Resolved device type (layout consumer for mobile zone)
        device,

        // Atomic flags (for subcomponent edge cases)
        isHeroOverlay,
        isHeroScrolled,
        isShrunk,
        isHidden,

        // Overlay state
        mobileOpen,
        searchOpen,

        // Actions
        openMobile,
        closeMobile,
        openSearch,
        closeSearch,

        // Context
        pathname,
        isHomepage,
    }), [
        visualState, device,
        isHeroOverlay, isHeroScrolled, isShrunk, isHidden,
        mobileOpen, searchOpen,
        openMobile, closeMobile, openSearch, closeSearch,
        pathname, isHomepage,
    ]);
}
