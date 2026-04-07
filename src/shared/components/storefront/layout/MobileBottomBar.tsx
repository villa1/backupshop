"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/shared/hooks/use-cart";
import { useCartDrawer } from "../cart/CartDrawerContext";
import { useMobileBottomBar } from "./MobileBottomBarContext";

const TABS = [
  { id: "home", label: "Beranda", icon: "home", href: "/" },
  { id: "products", label: "Produk", icon: "storefront", href: "/product" },
  { id: "cart", label: "Keranjang", icon: "shopping_bag", href: null },
  { id: "chat", label: "Chat", icon: "chat", href: null },
  { id: "menu", label: "Menu", icon: "menu", href: null },
] as const;

/* ── Tailwind style constants ──
   Replaces legacy #mobile-bottom-bar BEM selectors → Tailwind-first */
const TAB_BASE =
  "flex flex-1 flex-col items-center justify-center gap-0.5 " +
  "border-none bg-none py-1.5 no-underline cursor-pointer relative " +
  "text-white/55 transition-colors duration-200 " +
  "[-webkit-tap-highlight-color:transparent]";
const TAB_ACTIVE = "text-brand-accent";
const TAB_ICON = "text-[22px] leading-none";
const TAB_LABEL = "text-[10px] font-semibold tracking-[0.02em] leading-none";
const TAB_BADGE =
  "absolute top-0.5 right-1/2 translate-x-3.5 " +
  "min-w-4 h-4 flex items-center justify-center " +
  "rounded-lg bg-brand-accent text-brand-dark " +
  "text-[9px] font-extrabold px-1";
const TABS_CONTAINER =
  "flex items-center justify-around h-14 " +
  "bg-brand-dark/95 backdrop-blur-[12px] " +
  "border-t border-white/[0.08] px-1";
const OVERRIDE_CONTAINER =
  "bg-white/[0.97] backdrop-blur-[12px] " +
  "border-t border-brand-dark/[0.08] " +
  "px-4 py-2.5 pb-[calc(10px+env(safe-area-inset-bottom,0px))]";

export function MobileBottomBar() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const { openCart } = useCartDrawer();
  const { override } = useMobileBottomBar();

  const handleTabClick = (tabId: string) => {
    if (tabId === "cart") {
      openCart();
    } else if (tabId === "chat") {
      window.open("https://wa.me/6281586664516", "_blank", "noopener,noreferrer");
    } else if (tabId === "menu") {
      // Dispatch custom event — Navbar.tsx listens for this
      window.dispatchEvent(new CustomEvent("mobile-menu-open"));
    }
  };

  const isActive = (tab: (typeof TABS)[number]) => {
    if (!tab.href) return false;
    if (tab.href === "/") return pathname === "/";
    return pathname?.startsWith(tab.href);
  };

  return (
    <nav
      id="mobile-bottom-bar"
      className="fixed right-0 bottom-0 left-0 z-50 md:hidden pb-[env(safe-area-inset-bottom,0px)] animate-[slideUpBottomBar_0.3s_ease-out]"
      aria-label="Mobile navigation"
    >
      {override ? (
        <div className={OVERRIDE_CONTAINER}>{override}</div>
      ) : (
        <div className={TABS_CONTAINER}>
          {TABS.map((tab) => {
            const active = isActive(tab);
            if (tab.href) {
              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  className={`${TAB_BASE} ${active ? TAB_ACTIVE : ""} active:text-white`}
                >
                  <span className={`material-symbols-outlined ${TAB_ICON}`}>
                    {tab.icon}
                  </span>
                  <span className={TAB_LABEL}>{tab.label}</span>
                </Link>
              );
            }
            return (
              <button
                key={tab.id}
                className={`${TAB_BASE} active:text-white`}
                onClick={() => handleTabClick(tab.id)}
              >
                {tab.id === "cart" && itemCount > 0 && (
                  <span className={TAB_BADGE}>
                    {itemCount > 99 ? "99+" : itemCount}
                  </span>
                )}
                <span className={`material-symbols-outlined ${TAB_ICON}`}>
                  {tab.icon}
                </span>
                <span className={TAB_LABEL}>{tab.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </nav>
  );
}
