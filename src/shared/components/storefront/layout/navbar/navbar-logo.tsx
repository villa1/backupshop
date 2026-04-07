import React from "react";
import Link from "next/link";
import Image from "next/image";
import type { NavbarVisualState, DeviceType } from "./use-navbar-state";
import { cn } from "@/shared/lib/utils";

/* ═══════════════════════════════════════════════════════════
   NavbarLogo — Zone 1 (2D Style Map)

   Tailwind-first component. Zero BEM dependency.

   2D Style Architecture: LOGO_STYLES[visualState][device]
     Phone:   always white text (on dark green glass base)
     Desktop: state-dependent (dark on white, white on dark)
     Exception: desktop hero-scrolled = white (dark bg)

   Design tokens used:
     text-brand-dark, text-brand-accent, font-serif
   ═══════════════════════════════════════════════════════════ */

// ── Style Map (2D: state × device) ────────────────────────

interface LogoSlots {
    icon: string;
    text: string;
}

const LOGO_STYLES: Record<NavbarVisualState, Record<DeviceType, LogoSlots>> = {
    default: {
        desktop: { icon: "text-brand-dark", text: "text-brand-dark" },
        tablet: { icon: "text-brand-dark", text: "text-brand-dark" },
        phone: { icon: "text-white", text: "text-white" },
    },
    shrunk: {
        desktop: { icon: "text-brand-dark", text: "text-brand-dark" },
        tablet: { icon: "text-brand-dark", text: "text-brand-dark" },
        phone: { icon: "text-white", text: "text-white" },
    },
    "hero-overlay": {
        desktop: { icon: "text-brand-dark", text: "text-brand-dark" },
        tablet: { icon: "text-brand-dark", text: "text-brand-dark" },
        phone: { icon: "text-white", text: "text-white" },
    },
    "hero-shrunk": {
        desktop: { icon: "text-brand-dark", text: "text-brand-dark" },
        tablet: { icon: "text-brand-dark", text: "text-brand-dark" },
        phone: { icon: "text-white", text: "text-white" },
    },
    "hero-scrolled": {
        desktop: { icon: "text-white", text: "text-white" },
        tablet: { icon: "text-white", text: "text-white" },
        phone: { icon: "text-white", text: "text-white" },
    },
    hidden: {
        desktop: { icon: "text-brand-dark", text: "text-brand-dark" },
        tablet: { icon: "text-brand-dark", text: "text-brand-dark" },
        phone: { icon: "text-white", text: "text-white" },
    },
};

// ── Component ──────────────────────────────────────────────

interface NavbarLogoProps {
    siteName: string;
    logoUrl: string;
    visualState: NavbarVisualState;
    device: DeviceType;
}

export const NavbarLogo = React.memo(function NavbarLogo({ siteName, logoUrl, visualState, device }: NavbarLogoProps) {
    const isShrunk = visualState === "shrunk" || visualState === "hero-shrunk";
    const styles = LOGO_STYLES[visualState][device];

    return (
        <Link
            href="/"
            className="flex shrink-0 items-center gap-2 no-underline transition-opacity duration-200 hover:opacity-85"
            aria-label={`${siteName} — Beranda`}
        >
            {logoUrl ? (
                <Image
                    src={logoUrl}
                    alt={siteName}
                    width={120}
                    height={40}
                    className="h-[clamp(28px,2vw+8px,40px)] w-auto object-contain transition-[height] duration-300 ease-out"
                />
            ) : (
                <>
                    <span
                        className={cn(
                            "material-symbols-outlined transition-[font-size,color] duration-200 ease-out",
                            isShrunk ? "text-[22px]" : "text-[clamp(24px,1.5vw+8px,32px)]",
                            styles.icon,
                        )}
                    >
                        eco
                    </span>
                    <span
                        className={cn(
                            "font-serif font-bold tracking-tight transition-[font-size,color] duration-200 ease-out",
                            isShrunk ? "text-[1.15rem]" : "text-[clamp(1.25rem,1vw+0.5rem,1.75rem)]",
                            styles.text,
                        )}
                    >
                        {siteName.split(" ")[0]}
                        <span className="text-brand-accent">.</span>
                    </span>
                </>
            )}
        </Link>
    );
});
