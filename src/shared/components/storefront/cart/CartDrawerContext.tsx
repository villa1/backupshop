"use client";

import { createContext, useContext, useState, type ReactNode } from "react";

interface CartDrawerContextValue {
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartDrawerContext = createContext<CartDrawerContextValue | null>(null);

export function CartDrawerProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <CartDrawerContext.Provider
      value={{
        isOpen,
        openCart: () => setIsOpen(true),
        closeCart: () => setIsOpen(false),
      }}
    >
      {children}
    </CartDrawerContext.Provider>
  );
}

/**
 * Safe cart drawer hook — NEVER crashes the app.
 *
 * If called outside provider (e.g. hydration race, parallel route timing),
 * returns a no-op fallback so the UI degrades gracefully instead of
 * blanking the entire page.
 */
const NOOP_CART_DRAWER: CartDrawerContextValue = {
  isOpen: false,
  openCart: () => { },
  closeCart: () => { },
};

export function useCartDrawer(): CartDrawerContextValue {
  const ctx = useContext(CartDrawerContext);

  if (!ctx) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[useCartDrawer] Called outside CartDrawerProvider — returning no-op fallback. " +
        "This may indicate a hydration timing issue or missing provider."
      );
    }
    return NOOP_CART_DRAWER;
  }

  return ctx;
}
