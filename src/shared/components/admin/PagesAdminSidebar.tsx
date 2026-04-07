// Server Component — no "use client" needed
import Link from "next/link";
import { PAGE_REGISTRY, type PageKey } from "@/shared/lib/schemas/page-registry";

const ICONS: Record<string, string> = {
  homepage: "home",
  products: "inventory_2",
  layanan: "build",
  overview: "info",
  "knowledge-page": "history_edu",
  "portfolio-page": "cases",
  navbar: "menu",
};

export function PagesAdminSidebar() {
  return (
    <aside className="bg-brand-dark text-brand-bg sticky top-0 flex h-screen w-56 shrink-0 flex-col">
      {/* Back to admin */}
      <Link
        href="/dashboard"
        className="flex items-center gap-2 border-b border-white/10 px-5 py-4 text-sm font-semibold hover:bg-white/5"
      >
        <span className="material-symbols-outlined text-base">arrow_back</span>
        Kembali ke Admin
      </Link>

      <div className="px-5 py-4">
        <h2 className="text-brand-accent mb-1 text-xs font-bold tracking-wider uppercase">
          Pages Settings
        </h2>
        <p className="text-[11px] text-white/50">Kelola konten halaman</p>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3">
        {(Object.entries(PAGE_REGISTRY) as [PageKey, (typeof PAGE_REGISTRY)[PageKey]][]).map(
          ([key, page]) => (
            <Link
              key={key}
              href={`/pages/${key}`}
              className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/70 transition-colors hover:bg-white/10 hover:text-white"
            >
              <span className="material-symbols-outlined text-lg">{ICONS[key] ?? "article"}</span>
              {page.label}
            </Link>
          )
        )}
      </nav>

      <div className="border-t border-white/10 px-5 py-4">
        <Link
          href="/"
          target="_blank"
          className="flex items-center gap-2 text-xs text-white/40 hover:text-white/70"
        >
          <span className="material-symbols-outlined text-sm">open_in_new</span>
          Lihat Website
        </Link>
      </div>
    </aside>
  );
}
