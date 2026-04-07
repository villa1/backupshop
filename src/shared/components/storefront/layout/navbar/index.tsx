"use client";

import { useSession, signOut } from "next-auth/react";
import { MobileMenu } from "../MobileMenu";
import { MobileMenuGlass } from "../MobileMenuGlass";
import { MobileSearchOverlay } from "../MobileSearchOverlay";
import { NavbarUserMenu } from "../NavbarUserMenu";
import { CartButton } from "../../cart/CartButton";
import { WishlistNavButton } from "../../wishlist/WishlistNavButton";
import { ROLE_IDS } from "@/shared/lib/constants/roles";
import type { NavbarSettingsData } from "@/shared/lib/schemas/global-sections";

// ── New Architecture (same directory) ──
import { useNavbarState } from "./use-navbar-state";
import { NavbarView } from "./navbar-view";
import { NavbarLogo } from "./navbar-logo";
import { NavbarNav } from "./navbar-nav";
import { NavbarSearch } from "./navbar-search";
import { NavbarActions } from "./navbar-actions";
import { NavbarMobile } from "./navbar-mobile";

/* ═══════════════════════════════════════════════════════════
   Navbar — COMPOSITION ROOT (Phase 9.1–9.3)

   This component is the ONLY place where:
     - useNavbarState() is called (state ownership)
     - useSession() is called (auth ownership)
     - Zone subcomponents are assembled into NavbarView slots

   Hard rules:
     1. NO branching on state in this file (zones handle it)
     2. NavbarView receives ONLY slot props (pure)
     3. Auth goes through authSlot (no coupling in zones)
     4. Overlays use state.device for rendering decision
   ═══════════════════════════════════════════════════════════ */

/**
 * NAVBAR STYLE SYSTEM MODE — Phase 9.3 (Hybrid)
 *
 * Root + Logo → 2D (state × device)
 *   Record<NavbarVisualState, Record<DeviceType, string>>
 *
 * Nav / Search / Actions → 1D (state only)
 *   Record<NavbarVisualState, Slots>
 *   Hidden on phone via responsive CSS (hidden md:flex, etc.)
 *
 * Mobile zone → Device branching in component body
 *   (if device === "desktop" return null)
 *
 * DO NOT assume all zones are device-aware.
 * If a zone needs phone-specific styling, promote it to 2D first.
 * DO NOT add inline device checks in zone JSX.
 */

export interface NavbarProps {
    settings?: NavbarSettingsData;
}

export function Navbar({ settings }: NavbarProps) {
    // ── State ownership ──
    const state = useNavbarState();
    const { data: session, status } = useSession();

    // ── Settings extraction ──
    const s = settings || ({} as NavbarSettingsData);
    const links = s.links || [];
    const loginUrl = s.loginUrl || "/login";
    const registerUrl = s.registerUrl || "/register";
    const siteName = s.siteName || "BMJ";
    const logoUrl = s.logoUrl || "";

    // ── Auth status mapping (orthogonal to visualState) ──
    const authStatus: "loading" | "authenticated" | "unauthenticated" =
        status === "loading"
            ? "loading"
            : session?.user
                ? "authenticated"
                : "unauthenticated";

    // ── Auth slot (pre-built, passed to Actions zone) ──
    const authSlot = session?.user ? (
        <NavbarUserMenu
            userName={session.user.name || "Akun"}
            userEmail={session.user.email || ""}
            isAdmin={session.user.role === ROLE_IDS.ADMIN}
            isCustomer={session.user.role === "user"}
            onSignOut={() => signOut({ callbackUrl: "/" })}
        />
    ) : null;

    return (
        <>
            {/* ── Navbar: State → View → Zones ── */}
            <NavbarView
                state={state}
                settings={settings}
                logo={
                    <NavbarLogo
                        siteName={siteName}
                        logoUrl={logoUrl}
                        visualState={state.visualState}
                        device={state.device}
                    />
                }
                navigation={
                    <NavbarNav
                        links={links}
                        pathname={state.pathname}
                        visualState={state.visualState}
                    />
                }
                search={
                    <NavbarSearch visualState={state.visualState} />
                }
                actions={
                    <NavbarActions
                        visualState={state.visualState}
                        authSlot={authSlot}
                        authStatus={authStatus}
                        loginUrl={loginUrl}
                        registerUrl={registerUrl}
                        wishlistSlot={<WishlistNavButton />}
                        cartSlot={<CartButton variant="ghost" size="icon" />}
                    />
                }
                mobile={
                    <NavbarMobile
                        visualState={state.visualState}
                        device={state.device}
                        openMobile={state.openMobile}
                        openSearch={state.openSearch}
                        cartSlot={<CartButton variant="ghost" size="icon" />}
                    />
                }
            />

            {/* ── Fullscreen Overlays ──
          These are OUTSIDE NavbarView because they are
          portal-level UI, not navbar layout children.
          device drives which overlay renders. */}
            <MobileMenuGlass
                isOpen={state.mobileOpen && state.device === "phone"}
                onClose={state.closeMobile}
                settings={settings}
            />
            <MobileMenu
                isOpen={state.mobileOpen && state.device !== "phone"}
                onClose={state.closeMobile}
                settings={settings}
            />
            <MobileSearchOverlay
                isOpen={state.searchOpen && state.device === "phone"}
                onClose={state.closeSearch}
            />
        </>
    );
}
