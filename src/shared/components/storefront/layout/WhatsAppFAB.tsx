"use client";

/* WhatsApp Floating Action Button — mobile only */

import { useMobileBottomBar } from "./MobileBottomBarContext";

export function WhatsAppFAB() {
  const { override } = useMobileBottomBar();

  // Hide when PDP bottom bar override is active to avoid overlap
  if (override) return null;

  return (
    <a
      href="https://wa.me/6281586664516"
      target="_blank"
      rel="noopener noreferrer"
      className="bg-whatsapp hover:bg-whatsapp-hover shadow-whatsapp/30 fixed right-4 bottom-20 z-40 flex h-14 w-14 items-center justify-center rounded-full text-white shadow-lg transition-all hover:scale-110 md:hidden"
      aria-label="Chat on WhatsApp"
    >
      <span className="material-icons text-3xl">chat</span>
    </a>
  );
}
