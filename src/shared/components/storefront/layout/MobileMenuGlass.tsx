"use client";

import Link from "next/link";
import Image from "next/image";
import { useCallback } from "react";
import { useSession, signOut } from "next-auth/react";
import { Portal } from "@/shared/ui/portal";
import { useOverlay } from "@/shared/hooks/use-overlay";
import type { NavbarSettingsData } from "@/shared/lib/schemas/global-sections";
import { useCartDrawer } from "../cart/CartDrawerContext";
import { ROLE_IDS } from "@/shared/lib/constants/roles";

interface MobileMenuGlassProps {
  isOpen: boolean;
  onClose: () => void;
  settings?: NavbarSettingsData;
  className?: string;
}

/* Icon color mapping — matches prototype grid */
const ICON_COLORS: Record<string, string> = {
  inventory_2: "text-green-700",
  cases: "text-amber-600",
  build: "text-blue-600",
  history_edu: "text-purple-600",
  info: "text-teal-600",
  shopping_bag: "text-brand-dark",
  eco: "text-green-700",
  storefront: "text-green-700",
  local_florist: "text-green-700",
};

export function MobileMenuGlass({ isOpen, onClose, settings, className }: MobileMenuGlassProps) {
  const stableClose = useCallback(() => onClose(), [onClose]);
  useOverlay(isOpen, stableClose);

  const { openCart } = useCartDrawer();
  const { data: session } = useSession();
  const s = settings || ({} as NavbarSettingsData);
  const links = s.links || [];
  const loginUrl = s.loginUrl || "/login";
  const registerUrl = s.registerUrl || "/register";

  // Take first 5 links for grid + always add Cart as 6th
  const gridLinks = links.slice(0, 5);

  return (
    <Portal>
      <div
        id="mobile-menu-glass"
        className={`fixed inset-0 z-[100] h-[100dvh] w-screen transition-[opacity,visibility] duration-[350ms] ease-in-out ${isOpen ? "visible opacity-100" : "invisible opacity-0"} ${className || ""}`}
        aria-hidden={!isOpen}
        {...(!isOpen ? { "data-inert": "true" } : {})}
      >
        {/* Content only mounts when open — prevents SEO crawlers
                from indexing duplicate navigation links */}
        {isOpen && (
          <>
            {/* Background image — shared with hero */}
            <div className="absolute inset-0 z-0">
              <Image
                src="/images/homepage/hero-greenhouse.jpg"
                alt="Botanical background"
                fill
                className="object-cover object-center"
                sizes="100vw"
              />
            </div>

            {/* Frosted glass screen */}
            <div
              className="absolute inset-0 z-10 flex flex-col overflow-y-auto overflow-x-hidden [-webkit-overflow-scrolling:touch] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              style={{
                background: "rgba(245, 240, 232, 0.82)",
                backdropFilter: "blur(20px)",
                WebkitBackdropFilter: "blur(20px)",
                padding: "calc(env(safe-area-inset-top, 12px) + 16px) calc(env(safe-area-inset-right, 0px) + 24px) calc(env(safe-area-inset-bottom, 12px) + 16px) calc(env(safe-area-inset-left, 0px) + 24px)",
              }}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-[10px] font-bold uppercase tracking-[0.15em] text-brand-dark/40">Menu Utama</div>
                  <h2 className="text-xl font-bold text-brand-dark">Jelajahi</h2>
                </div>
                <button className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-border bg-brand-surface text-brand-dark shadow-sm" onClick={onClose} aria-label="Close menu">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {/* Search */}
              <div className="relative mb-6">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-xl text-brand-dark/30">search</span>
                <input
                  className="w-full rounded-2xl border border-brand-border bg-white/85 py-3.5 pr-4 pl-11 text-sm text-brand-dark shadow-sm outline-none transition-[border-color] duration-200 placeholder:text-brand-dark/35 focus:border-brand-accent"
                  type="text"
                  placeholder="Cari produk, kategori, dan lainnya"
                />
              </div>

              {/* Navigation Grid */}
              <div className="grid grid-cols-3 gap-3 mb-8">
                {gridLinks.map((link) => {
                  const iconColor = ICON_COLORS[link.icon || ""] || "text-green-700";
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="flex flex-col items-center gap-2 rounded-2xl border border-brand-border/50 bg-white/60 p-4 no-underline transition-[background] duration-200 hover:bg-white/80"
                      onClick={onClose}
                    >
                      <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-brand-dark/5 ${iconColor}`}>
                        <span className="material-symbols-outlined" style={{ fontSize: 26 }}>
                          {link.icon || "link"}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-brand-dark">{link.label}</span>
                    </Link>
                  );
                })}
                {/* Always include Cart — opens drawer instead of navigating */}
                <button
                  className="flex flex-col items-center gap-2 rounded-2xl border border-brand-border/50 bg-white/60 p-4 transition-[background] duration-200 hover:bg-white/80"
                  onClick={() => {
                    onClose();
                    openCart();
                  }}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-dark/10 text-brand-dark">
                    <span className="material-symbols-outlined" style={{ fontSize: 26 }}>
                      shopping_bag
                    </span>
                  </div>
                  <span className="text-[11px] font-semibold text-brand-dark">Keranjang</span>
                </button>
              </div>

              {/* Footer: Auth + Social */}
              <div className="mt-auto flex flex-col items-center gap-4 pt-4 border-t border-brand-dark/5">
                <div className="flex w-full flex-col gap-2">
                  {session?.user ? (
                    <>
                      <div className="flex items-center gap-3 mb-2">
                        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-accent text-xs font-bold text-brand-dark">
                          {(session.user.name || "U")
                            .split(" ")
                            .map((w) => w[0])
                            .join("")
                            .toUpperCase()
                            .slice(0, 2)}
                        </span>
                        <div>
                          <div className="text-sm font-semibold text-brand-dark">{session.user.name}</div>
                          <div className="text-[11px] text-brand-dark/50">{session.user.email}</div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {session.user.role === "user" ? (
                          <Link
                            href="/dashboard"
                            className="flex-1 rounded-lg bg-brand-accent py-2.5 text-center text-xs font-bold text-brand-dark no-underline"
                            onClick={onClose}
                          >
                            Dashboard
                          </Link>
                        ) : (
                          <Link
                            href="/dashboard"
                            className="flex-1 rounded-lg border border-brand-border bg-white/60 py-2.5 text-center text-xs font-bold text-brand-dark no-underline"
                            onClick={onClose}
                          >
                            {session.user.role === ROLE_IDS.ADMIN ? "Admin" : "Staff"}
                          </Link>
                        )}
                        <button
                          className="flex-1 rounded-lg border border-brand-dark/10 bg-brand-dark/5 py-2.5 text-xs font-bold text-brand-dark"
                          onClick={() => {
                            onClose();
                            signOut({ callbackUrl: "/" });
                          }}
                        >
                          Keluar
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <Link
                        href={loginUrl}
                        className="w-full rounded-lg bg-brand-accent py-2.5 text-center text-xs font-bold text-brand-dark no-underline"
                        onClick={onClose}
                      >
                        Masuk
                      </Link>
                      <Link
                        href={registerUrl}
                        className="w-full rounded-lg border border-brand-border bg-white/60 py-2.5 text-center text-xs font-bold text-brand-dark no-underline"
                        onClick={onClose}
                      >
                        Daftar
                      </Link>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-4 text-brand-dark/40">
                  <a href="#" aria-label="Website">
                    <span className="material-symbols-outlined">public</span>
                  </a>
                  <a href="https://instagram.com/bmjplantstore" aria-label="Instagram">
                    <span className="material-symbols-outlined">photo_camera</span>
                  </a>
                  <a href="mailto:bumimekarsarijaya@gmail.com" aria-label="Email">
                    <span className="material-symbols-outlined">alternate_email</span>
                  </a>
                </div>
                <p className="text-[9px] font-bold uppercase tracking-[0.15em] text-brand-dark/25">PT BUMI MEKARSARI JAYA</p>
              </div>
            </div>
          </>
        )}
      </div>
    </Portal>
  );
}
