"use client";

import { CartDrawerProvider } from "@/shared/components/storefront/cart/CartDrawerContext";

/**
 * AppProviders — Centralized Global Provider Layer
 *
 * Wraps the entire app tree so context is available across ALL routes:
 * - Public storefront (PDP, homepage)
 * - Protected customer dashboard
 * - Protected writer dashboard
 * - Protected admin dashboard
 *
 * This eliminates context boundary leaks that caused useCartDrawer errors
 * when components like ProductCard were used outside of StorefrontShell.
 */
export function AppProviders({ children }: { children: React.ReactNode }) {
    return (
        <CartDrawerProvider>
            {children}
        </CartDrawerProvider>
    );
}
