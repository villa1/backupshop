import React from "react";
import type { NavbarVisualState, DeviceType } from "./use-navbar-state";
import { cn } from "@/shared/lib/utils";

/* ═══════════════════════════════════════════════════════════
   NavbarMobile — Zone 5 (Phase 9.1 Step 3)

   Tailwind-first mobile controls. Zero BEM dependency.
   Hidden when device === "desktop" (devices 2-4 handle desktop).

   Two explicit state axes (orthogonal):
     1. visualState → button color/hover (MOBILE_STYLES)
     2. device     → layout/visibility ("phone" | "tablet" | "desktop")

   Device behavior:
     phone:   search + hamburger (glass buttons) — cart via bottom bar
     tablet:  cart only (solid buttons)          — search via desktop zone
     desktop: not rendered (parent hides this zone)

   State from parent:
     openMobile  → hamburger action (from useNavbarState)
     openSearch  → search action   (from useNavbarState)
     cartSlot    → CartButton component (via slot)

   Design tokens used:
     border-brand-border, text-brand-dark,
     bg-brand-forest-light
   ═══════════════════════════════════════════════════════════ */

// ── Style Map ──────────────────────────────────────────────

const MOBILE_STYLES: Record<NavbarVisualState, {
    phoneBtn: string;
    hamburgerLine: string;
    tabletBtn: string;
}> = {
    default: {
        phoneBtn: "bg-white/10 backdrop-blur-[12px] border-white/12 text-white hover:bg-white/20",
        hamburgerLine: "bg-white",
        tabletBtn: "border-brand-border text-brand-dark bg-transparent hover:bg-brand-forest-light",
    },
    shrunk: {
        phoneBtn: "bg-white/10 backdrop-blur-[12px] border-white/12 text-white hover:bg-white/20",
        hamburgerLine: "bg-white",
        tabletBtn: "border-brand-border text-brand-dark bg-transparent hover:bg-brand-forest-light",
    },
    "hero-overlay": {
        phoneBtn: "bg-white/10 backdrop-blur-[12px] border-white/12 text-white hover:bg-white/20",
        hamburgerLine: "bg-white",
        tabletBtn: "border-brand-border text-brand-dark bg-transparent hover:bg-brand-forest-light",
    },
    "hero-shrunk": {
        phoneBtn: "bg-white/10 backdrop-blur-[12px] border-white/12 text-white hover:bg-white/20",
        hamburgerLine: "bg-white",
        tabletBtn: "border-brand-border text-brand-dark bg-transparent hover:bg-brand-forest-light",
    },
    "hero-scrolled": {
        phoneBtn: "bg-white/10 backdrop-blur-[12px] border-white/12 text-white hover:bg-white/20",
        hamburgerLine: "bg-white",
        tabletBtn: "border-white/30 text-white bg-transparent hover:bg-white/20",
    },
    hidden: {
        phoneBtn: "bg-white/10 backdrop-blur-[12px] border-white/12 text-white hover:bg-white/20",
        hamburgerLine: "bg-white",
        tabletBtn: "border-brand-border text-brand-dark bg-transparent hover:bg-brand-forest-light",
    },
};

// ── Shared base ────────────────────────────────────────────

const ICON_BTN_BASE =
    "flex size-9 items-center justify-center rounded-full border " +
    "cursor-pointer p-0 transition-colors duration-200";

// ── Component ──────────────────────────────────────────────

interface NavbarMobileProps {
    visualState: NavbarVisualState;
    /** Explicit device type — NOT derived in this component */
    device: DeviceType;
    /** Actions from useNavbarState — NOT local state */
    openMobile: () => void;
    openSearch: () => void;
    /** Cart via slot (keeps this zone free from cart hooks) */
    cartSlot?: React.ReactNode;
}

export const NavbarMobile = React.memo(function NavbarMobile({
    visualState,
    device,
    openMobile,
    openSearch,
    cartSlot,
}: NavbarMobileProps) {
    // Desktop: zone is not rendered (parent hides via lg:hidden or conditional)
    if (device === "desktop") return null;

    const styles = MOBILE_STYLES[visualState];

    // ── Phone layout: search + hamburger (glass), no cart ──
    if (device === "phone") {
        return (
            <div className="ml-auto flex items-center gap-1.5">
                <button
                    className={cn(ICON_BTN_BASE, styles.phoneBtn)}
                    onClick={openSearch}
                    aria-label="Search"
                >
                    <span className="material-icons text-lg">search</span>
                </button>

                <button
                    className={cn(ICON_BTN_BASE, "flex-col gap-1", styles.phoneBtn)}
                    onClick={openMobile}
                    aria-label="Open menu"
                >
                    <span className={cn("block h-0.5 w-4 rounded-sm", styles.hamburgerLine)} />
                    <span className={cn("block h-0.5 w-4 rounded-sm", styles.hamburgerLine)} />
                    <span className={cn("block h-0.5 w-4 rounded-sm", styles.hamburgerLine)} />
                </button>
            </div>
        );
    }

    // ── Tablet layout: cart only (solid) ──
    return (
        <div className="ml-auto flex items-center gap-1.5">
            {cartSlot}
        </div>
    );
});
