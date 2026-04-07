import React from "react";
import Link from "next/link";
import type { NavbarVisualState } from "./use-navbar-state";
import { cn } from "@/shared/lib/utils";

/* ═══════════════════════════════════════════════════════════
   NavbarActions — Zone 3 (Phase 9.1 Step 3)

   Tailwind-first action buttons. Zero BEM dependency.
   Hidden below lg breakpoint (mobile uses navbar-mobile zone).

   State layers (orthogonal, never mixed):
     1. visualState → button color/hover (ACTION_STYLES)
     2. auth state  → which content renders (loading/guest/auth)
        Auth controls RENDERING, not styling.

   Design tokens used:
     bg-brand-dark, text-brand-surface, bg-brand-forest-dark,
     shadow-soft, border-brand-dark, bg-brand-off-white
   ═══════════════════════════════════════════════════════════ */

// ── Style Map ──────────────────────────────────────────────
// All 5 states explicit. No implicit fallback.
// Hover merged into base (single slot per element).

const ACTION_STYLES: Record<NavbarVisualState, {
    loginBtn: string;
    registerBtn: string;
    skeleton: string;
}> = {
    default: {
        loginBtn: "bg-brand-dark text-brand-surface border-transparent hover:bg-brand-forest-dark hover:shadow-soft",
        registerBtn: "bg-transparent text-brand-dark border-2 border-brand-dark hover:bg-brand-off-white",
        skeleton: "bg-brand-dark/10",
    },
    shrunk: {
        loginBtn: "bg-brand-dark text-brand-surface border-transparent hover:bg-brand-forest-dark hover:shadow-soft",
        registerBtn: "bg-transparent text-brand-dark border-2 border-brand-dark hover:bg-brand-off-white",
        skeleton: "bg-brand-dark/10",
    },
    "hero-overlay": {
        loginBtn: "bg-brand-dark text-brand-surface border-transparent hover:bg-brand-forest-dark hover:shadow-soft",
        registerBtn: "bg-transparent text-brand-dark border-2 border-brand-dark hover:bg-brand-off-white",
        skeleton: "bg-brand-dark/10",
    },
    "hero-shrunk": {
        loginBtn: "bg-brand-dark text-brand-surface border-transparent hover:bg-brand-forest-dark hover:shadow-soft",
        registerBtn: "bg-transparent text-brand-dark border-2 border-brand-dark hover:bg-brand-off-white",
        skeleton: "bg-brand-dark/10",
    },
    "hero-scrolled": {
        loginBtn: "bg-white text-brand-dark border-transparent hover:bg-white/90 hover:shadow-soft",
        registerBtn: "bg-transparent text-white border-2 border-white/40 hover:bg-white/10",
        skeleton: "bg-white/20",
    },
    hidden: {
        loginBtn: "bg-brand-dark text-brand-surface border-transparent hover:bg-brand-forest-dark hover:shadow-soft",
        registerBtn: "bg-transparent text-brand-dark border-2 border-brand-dark hover:bg-brand-off-white",
        skeleton: "bg-brand-dark/10",
    },
};

// ── Shared base (no state variation) ───────────────────────

const BTN_BASE =
    "inline-flex items-center justify-center rounded-md whitespace-nowrap " +
    "font-bold text-[clamp(0.6875rem,0.15vw+0.55rem,0.8125rem)] uppercase tracking-wider " +
    "px-[clamp(14px,1vw+4px,24px)] py-[clamp(6px,0.4vw+2px,10px)] " +
    "no-underline cursor-pointer transition-all duration-200 ease-out";

// ── Component ──────────────────────────────────────────────

interface NavbarActionsProps {
    visualState: NavbarVisualState;
    /** Auth rendering — orthogonal to visualState */
    authSlot: React.ReactNode;
    /** Persistent buttons (wishlist, cart) */
    wishlistSlot?: React.ReactNode;
    cartSlot?: React.ReactNode;
    /** Guest URLs */
    loginUrl: string;
    registerUrl: string;
    /** Auth status — controls which slot renders */
    authStatus: "loading" | "authenticated" | "unauthenticated";
}

export const NavbarActions = React.memo(function NavbarActions({
    visualState,
    authSlot,
    wishlistSlot,
    cartSlot,
    loginUrl,
    registerUrl,
    authStatus,
}: NavbarActionsProps) {
    const styles = ACTION_STYLES[visualState];

    return (
        <div className="hidden shrink-0 items-center gap-[clamp(6px,0.5vw,12px)] lg:flex">
            {/* Auth zone — rendering by auth status, styling by visualState */}
            {authStatus === "loading" ? (
                <div className="flex items-center gap-2" aria-hidden="true">
                    <span
                        className={cn(
                            "block h-9 w-20 animate-pulse rounded-full",
                            styles.skeleton,
                        )}
                    />
                </div>
            ) : authStatus === "authenticated" ? (
                authSlot
            ) : (
                <>
                    <Link
                        href={loginUrl}
                        className={cn(BTN_BASE, styles.loginBtn)}
                    >
                        Masuk
                    </Link>
                    <Link
                        href={registerUrl}
                        className={cn(BTN_BASE, styles.registerBtn)}
                    >
                        Daftar
                    </Link>
                </>
            )}

            {/* Persistent buttons */}
            {wishlistSlot}
            {cartSlot}
        </div>
    );
});
