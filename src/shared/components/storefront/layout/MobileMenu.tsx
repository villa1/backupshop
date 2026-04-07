"use client";

import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { Sheet, SheetContent } from "@/shared/ui/sheet";
import type { NavbarSettingsData } from "@/shared/lib/schemas/global-sections";
import { ROLE_IDS } from "@/shared/lib/constants/roles";

interface MobileMenuProps {
  isOpen: boolean;
  onClose: () => void;
  settings?: NavbarSettingsData;
}

export function MobileMenu({ isOpen, onClose, settings }: MobileMenuProps) {
  const s = settings || ({} as NavbarSettingsData);
  const links = s.links || [];
  const loginUrl = s.loginUrl || "/login";
  const registerUrl = s.registerUrl || "/register";
  const siteName = s.siteName || "BMJ";
  const logoUrl = s.logoUrl || "";
  const { data: session } = useSession();

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent side="left" className="bg-brand-bg w-[300px] sm:w-[400px]">
        <div className="flex h-full flex-col">
          <div className="mb-8 flex items-center justify-between px-2">
            <Link
              href="/"
              onClick={onClose}
              className="text-brand-dark flex items-center font-serif text-2xl font-bold tracking-tight"
            >
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt={siteName}
                  width={120}
                  height={40}
                  className="h-8 w-auto object-contain"
                />
              ) : (
                <>
                  {siteName.split(" ")[0]}
                  <span className="text-brand-accent">.</span>
                </>
              )}
            </Link>
            <button
              onClick={onClose}
              className="border-brand-dark/20 hover:bg-brand-dark flex h-10 w-10 items-center justify-center rounded-full border transition-colors hover:text-white"
              aria-label="Close menu"
            >
              <span className="material-icons text-xl">close</span>
            </button>
          </div>

          <nav className="flex-1 px-2" aria-label="Mobile navigation">
            <ul className="space-y-2">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={onClose}
                    className="text-brand-dark hover:text-brand-accent hover:bg-brand-off-white flex items-center gap-3 rounded-xl px-4 py-3 text-lg font-medium transition-colors"
                  >
                    {link.icon && (
                      <span className="material-symbols-outlined text-[20px]">{link.icon}</span>
                    )}
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="border-brand-dark/10 space-y-3 border-t px-2 pt-6">
            {session?.user ? (
              <>
                <div className="mb-3 flex items-center gap-3 px-2">
                  <span className="bg-brand-accent flex h-10 w-10 items-center justify-center rounded-full text-sm font-bold text-white">
                    {(session.user.name || "U")
                      .split(" ")
                      .map((w) => w[0])
                      .join("")
                      .toUpperCase()
                      .slice(0, 2)}
                  </span>
                  <div>
                    <div className="text-brand-dark text-sm font-semibold">{session.user.name}</div>
                    <div className="text-brand-dark/50 text-xs">{session.user.email}</div>
                  </div>
                </div>
                <div className="flex gap-3">
                  {session.user.role === "user" ? (
                    <Link href="/dashboard" onClick={onClose} className="flex-1">
                      <button className="bg-brand-dark hover:bg-brand-dark/90 w-full rounded-full px-4 py-2.5 text-sm font-semibold text-white transition-colors">
                        Dashboard
                      </button>
                    </Link>
                  ) : (
                    <Link href="/dashboard" onClick={onClose} className="flex-1">
                      <button className="border-brand-accent text-brand-accent hover:bg-brand-accent/10 w-full rounded-full border-2 px-4 py-2.5 text-sm font-semibold transition-colors">
                        {session.user.role === ROLE_IDS.ADMIN ? "Admin" : "Staff"}
                      </button>
                    </Link>
                  )}
                </div>
                <button
                  onClick={() => {
                    onClose();
                    signOut({ callbackUrl: "/" });
                  }}
                  className="w-full rounded-full border-2 border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
                >
                  Keluar
                </button>
              </>
            ) : (
              <div className="flex gap-3">
                <Link href={loginUrl} onClick={onClose} className="flex-1">
                  <button className="bg-brand-dark hover:bg-brand-dark/90 w-full rounded-full px-4 py-2.5 text-sm font-semibold text-white transition-colors">
                    Masuk
                  </button>
                </Link>
                <Link href={registerUrl} onClick={onClose} className="flex-1">
                  <button className="border-brand-dark text-brand-dark hover:bg-brand-off-white w-full rounded-full border-2 px-4 py-2.5 text-sm font-semibold transition-colors">
                    Daftar
                  </button>
                </Link>
              </div>
            )}
            <Link href="/checkout" onClick={onClose}>
              <button className="bg-brand-dark hover:bg-brand-dark/90 flex w-full items-center justify-center gap-2 rounded-full px-6 py-3 text-sm font-semibold text-white transition-colors">
                <span className="material-icons text-base">shopping_bag</span>
                View Cart
              </button>
            </Link>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
