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

export default function PagesListPage() {
  return (
    <div className="max-w-4xl">
      <h1 className="text-brand-dark mb-2 text-2xl font-bold">Pages Settings</h1>
      <p className="text-brand-dark/60 mb-8 text-sm">
        Pilih halaman untuk mengedit konten sections-nya.
      </p>

      <div className="grid gap-4 sm:grid-cols-2">
        {(Object.entries(PAGE_REGISTRY) as [PageKey, (typeof PAGE_REGISTRY)[PageKey]][]).map(
          ([key, page]) => {
            const sectionCount = Object.keys(page.registry).length;
            return (
              <Link
                key={key}
                href={`/pages/${key}`}
                className="group border-brand-border hover:border-brand-accent/30 rounded-xl border bg-white p-5 transition-all hover:shadow-md"
              >
                <div className="flex items-start gap-3">
                  <span className="material-symbols-outlined text-brand-accent text-2xl">
                    {ICONS[key] ?? "article"}
                  </span>
                  <div className="flex-1">
                    <h3 className="text-brand-dark group-hover:text-brand-accent font-semibold transition-colors">
                      {page.label}
                    </h3>
                    <p className="text-brand-dark/50 mt-1 text-xs">{page.description}</p>
                    <p className="text-brand-accent/70 mt-2 text-xs font-medium">
                      {sectionCount} sections
                    </p>
                  </div>
                  <span className="material-symbols-outlined text-brand-dark/20 group-hover:text-brand-accent transition-colors">
                    chevron_right
                  </span>
                </div>
              </Link>
            );
          }
        )}
      </div>
    </div>
  );
}
