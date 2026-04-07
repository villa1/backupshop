import React from "react";
import type { NavbarStateReturn, NavbarVisualState, DeviceType } from "./use-navbar-state";
import type { NavbarSettingsData } from "@/shared/lib/schemas/global-sections";
import { cn } from "@/shared/lib/utils";

/* ═══════════════════════════════════════════════════════════
   NavbarView — PURE PRESENTATION LAYER

   Phase 9.3: 2D Style Architecture (state × device).

   This component contains ZERO business logic, ZERO useEffect,
   and ZERO hook calls. All state arrives via props.

   Style Architecture:
     NAVBAR_STYLES[visualState][device] → background/shadow
     INNER_STYLES[visualState]          → padding (device-invariant)

   Why 2D for root:
     Legacy uses @media(max-width:767px) to force dark green on phone.
     Desktop hero-overlay = frosted glass, Phone hero-overlay = transparent.
     This cannot be expressed in a 1D state → string map.
   ═══════════════════════════════════════════════════════════ */

// ── Centralized Style System ───────────────────────────────
// ROOT handles ONLY: position, background, shadow, transform.
// Zone-level concerns (text color, font) belong in subcomponents.

/** Behavior layer — shared across ALL visual states and devices.
 *  Phase 11B: Targeted transitions — only properties that actually change.
 *  background-color: state bg changes (white → dark, transparent → frosted)
 *  backdrop-filter:  blur on/off between states
 *  box-shadow:       soft → hover → none shadow ramp
 *  transform:        translateY for hide-on-scroll
 */
const NAVBAR_BASE =
    "fixed top-0 left-0 z-50 w-full will-change-[transform,background-color] " +
    "transition-[background-color,backdrop-filter,box-shadow,transform] " +
    "duration-250 ease-[cubic-bezier(0.25,0.46,0.45,0.94)]";


const PHONE_DARK_GLASS =
    "bg-brand-dark/95 backdrop-blur-[12px] shadow-[0_2px_8px_rgba(0,0,0,0.15)]";

/** Root <header> visual deltas — 2D: [visualState][device] */
const NAVBAR_STYLES: Record<NavbarVisualState, Record<DeviceType, string>> = {
    default: {
        desktop: "bg-brand-surface shadow-soft",
        tablet: "bg-brand-surface shadow-soft",
        phone: PHONE_DARK_GLASS,
    },
    shrunk: {
        desktop: "bg-brand-surface shadow-hover",
        tablet: "bg-brand-surface shadow-hover",
        phone: PHONE_DARK_GLASS,
    },
    "hero-overlay": {
        desktop: "bg-white/95 backdrop-blur-[12px] shadow-none",
        tablet: "bg-white/95 backdrop-blur-[12px] shadow-none",
        phone: "bg-transparent shadow-none backdrop-blur-none",
    },
    "hero-shrunk": {
        desktop: "bg-brand-surface shadow-hover",
        tablet: "bg-brand-surface shadow-hover",
        phone: PHONE_DARK_GLASS,
    },
    "hero-scrolled": {
        desktop: "bg-brand-dark/95 backdrop-blur-md shadow-soft",
        tablet: "bg-brand-dark/95 backdrop-blur-md shadow-soft",
        phone: PHONE_DARK_GLASS,
    },
    hidden: {
        desktop: "-translate-y-full pointer-events-none",
        tablet: "-translate-y-full pointer-events-none",
        phone: "-translate-y-full pointer-events-none",
    },
};

/** Inner container base — layout behavior (device-invariant).
 *  Phase 11B: padding transition shorter (200ms) for snappier shrink feel. */
const INNER_BASE =
    "flex w-full items-center flex-nowrap " +
    "gap-[clamp(6px,1vw,32px)] px-[clamp(12px,2vw+4px,64px)] " +
    "transition-[padding] duration-200 ease-out";

/** Inner container padding deltas per state (device-invariant) */
const INNER_STYLES: Record<NavbarVisualState, string> = {
    default: "py-3",
    shrunk: "py-1.5",
    "hero-overlay": "py-3",
    "hero-shrunk": "py-1.5",
    "hero-scrolled": "py-2.5",
    hidden: "py-3",
};

// ── Component ──────────────────────────────────────────────

interface NavbarViewProps {
    state: NavbarStateReturn;
    settings?: NavbarSettingsData;
    /** Zone slots */
    logo?: React.ReactNode;
    navigation?: React.ReactNode;
    search?: React.ReactNode;
    actions?: React.ReactNode;
    mobile?: React.ReactNode;
}

export const NavbarView = React.memo(function NavbarView({
    state,
    logo,
    navigation,
    search,
    actions,
    mobile,
}: NavbarViewProps) {
    const { visualState, device } = state;

    return (
        <header
            id="global-navbar"
            className={cn(NAVBAR_BASE, NAVBAR_STYLES[visualState][device])}
        >
            <div className={cn(INNER_BASE, INNER_STYLES[visualState])}>
                {/* Zone 1: Logo */}
                {logo}

                {/* Zone 2: Navigation links (desktop) */}
                {navigation}

                {/* Zone 3: Search bar (desktop) */}
                {search}

                {/* Zone 4: Action buttons — auth, wishlist, cart (desktop ≥1024px) */}
                {actions}

                {/* Zone 5: Mobile controls — search, cart, hamburger (<1024px) */}
                {mobile}
            </div>
        </header>
    );
});
