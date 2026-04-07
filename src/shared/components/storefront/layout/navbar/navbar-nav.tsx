import React from "react";
import Link from "next/link";
import type { NavbarVisualState } from "./use-navbar-state";
import { cn } from "@/shared/lib/utils";

/* ═══════════════════════════════════════════════════════════
   NavbarNav — Zone 2 (Phase 9.1 Step 3)

   Tailwind-first navigation links. Zero BEM dependency.
   Hidden below md breakpoint (mobile uses MobileMenu overlay).

   State layers (orthogonal, never mixed):
     1. visualState → color, size, hover (NAV_STYLES)
     2. active link → routing concern (NAV_ACTIVE, independent)

   Design tokens used:
     text-brand-dark, bg-brand-forest-light, bg-brand-dark,
     text-brand-surface
   ═══════════════════════════════════════════════════════════ */

// ── Types ──────────────────────────────────────────────────

interface NavLink {
    href: string;
    label: string;
    icon?: string;
}

// ── Style Map ──────────────────────────────────────────────
// visualState drives ALL visual variation (color + sizing).
// linkActive is per-state aware (hero-scrolled needs different active bg).

const NAV_STYLES: Record<NavbarVisualState, {
    link: string;
    linkHover: string;
    linkActive: string;
}> = {
    default: {
        link: "text-brand-dark px-[clamp(10px,0.8vw+2px,18px)] py-[clamp(6px,0.5vw,10px)] text-[clamp(0.6875rem,0.2vw+0.55rem,0.8125rem)]",
        linkHover: "hover:bg-brand-forest-light",
        linkActive: "bg-brand-dark text-brand-surface",
    },
    shrunk: {
        link: "text-brand-dark px-[clamp(10px,0.8vw+2px,18px)] py-[5px] text-[0.6875rem]",
        linkHover: "hover:bg-brand-forest-light",
        linkActive: "bg-brand-dark text-brand-surface",
    },
    "hero-overlay": {
        link: "text-brand-dark px-[clamp(10px,0.8vw+2px,18px)] py-[clamp(6px,0.5vw,10px)] text-[clamp(0.6875rem,0.2vw+0.55rem,0.8125rem)]",
        linkHover: "hover:bg-brand-forest-light",
        linkActive: "bg-brand-dark text-brand-surface",
    },
    "hero-shrunk": {
        link: "text-brand-dark px-[clamp(10px,0.8vw+2px,18px)] py-[5px] text-[0.6875rem]",
        linkHover: "hover:bg-brand-forest-light",
        linkActive: "bg-brand-dark text-brand-surface",
    },
    "hero-scrolled": {
        link: "text-white px-[clamp(10px,0.8vw+2px,18px)] py-[clamp(6px,0.5vw,10px)] text-[clamp(0.6875rem,0.2vw+0.55rem,0.8125rem)]",
        linkHover: "hover:bg-white/10",
        linkActive: "bg-white/20 text-white",
    },
    hidden: {
        link: "text-brand-dark px-[clamp(10px,0.8vw+2px,18px)] py-[clamp(6px,0.5vw,10px)] text-[clamp(0.6875rem,0.2vw+0.55rem,0.8125rem)]",
        linkHover: "hover:bg-brand-forest-light",
        linkActive: "bg-brand-dark text-brand-surface",
    },
};

// ── Component ──────────────────────────────────────────────

interface NavbarNavProps {
    links: NavLink[];
    pathname: string;
    visualState: NavbarVisualState;
}

export const NavbarNav = React.memo(function NavbarNav({ links, pathname, visualState }: NavbarNavProps) {
    const styles = NAV_STYLES[visualState];

    return (
        <nav
            className="hidden shrink-0 items-center gap-[clamp(0px,0.3vw,4px)] md:flex"
            aria-label="Main navigation"
        >
            {links.map((link) => {
                const isActive =
                    pathname === link.href ||
                    (link.href !== "/" && pathname?.startsWith(link.href));

                return (
                    <Link
                        key={link.href}
                        href={link.href}
                        className={cn(
                            // Base (shared)
                            "flex items-center gap-1.5 rounded-lg no-underline whitespace-nowrap",
                            "font-bold uppercase tracking-wider",
                            "transition-[background,color,padding,font-size] duration-150 ease-out",
                            // Visual state (color + size)
                            styles.link,
                            // Active vs hover (clean ternary, no logic leak)
                            isActive ? styles.linkActive : styles.linkHover,
                        )}
                    >
                        {link.icon && (
                            <span className="material-symbols-outlined text-[clamp(14px,0.2vw+12px,18px)]">
                                {link.icon}
                            </span>
                        )}
                        {link.label}
                    </Link>
                );
            })}
        </nav>
    );
});
