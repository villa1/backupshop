"use client";

import { createPortal } from "react-dom";

/**
 * Renders children into document.body via React portal.
 * Use this for all custom overlays/modals/drawers to avoid
 * being clipped by parent overflow-hidden/overflow-x-hidden.
 *
 * SSR-safe: `typeof window` check — no useEffect, no setState.
 */
export function Portal({ children }: { children: React.ReactNode }) {
  if (typeof window === "undefined") return null;

  return createPortal(children, document.body);
}
