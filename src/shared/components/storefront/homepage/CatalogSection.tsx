import Link from "next/link";
import type { CatalogSectionData } from "@/shared/lib/schemas/homepage-sections";
import ProductCard from "../product/ProductCard";
import { StaggerChildren } from "../layout/StaggerChildren";

/* ═══════════════════════════════════════════════════════════
   Section 3: Spesimen Terpilih (Catalog)

   Data flow:
   - `settings` from admin (heading, subtitle, ctaLabel, badge config)
   - `plants` from DB (getFeaturedPlants / getPlantsByIds)
   - `topSellerIds` from DB (getTopSellingPlantIds)
   ═══════════════════════════════════════════════════════════ */

// ── Types matching publicPlantSelect shape ──
type PlantCard = {
  id: string;
  name: string;
  slug: string;
  scientificName: string | null;
  price: number;
  stock: number;
  createdAt: Date;
  family: string | null;
  usageIndoor: boolean;
  usageOutdoor: boolean;
  usageAirPurifier: boolean;
  usageHanging: boolean;
  usageTerrarium: boolean;
  usageGift: boolean;
  plantGroup: { name: string; slug: string };
  plantType: { name: string; slug: string };
  images: { src: string; alt: string | null }[];
};

type Props = {
  settings: CatalogSectionData;
  plants: PlantCard[];
  topSellerIds?: string[];
  /** Current timestamp (ms) — passed from parent to avoid Date.now() in Server Components */
  nowMs: number;
};

// ── Badge resolution (priority: Low Stock > Best Seller > New) ──
type BadgeInfo = { label: string; color: "red" | "gold" | "green" };

function getBadge(
  plant: PlantCard,
  topSellerIds: string[],
  settings: CatalogSectionData,
  nowMs: number
): BadgeInfo | null {
  const lowStockThreshold = settings.badgeLowStockThreshold;
  const newDays = settings.badgeNewDays;

  // Priority 1: Low stock (but not zero — zero shows "Habis" separately)
  if (plant.stock > 0 && plant.stock <= lowStockThreshold) {
    return { label: settings.badgeLowStockLabel, color: "red" };
  }

  // Priority 2: Best seller
  if (topSellerIds.includes(plant.id)) {
    return { label: settings.badgeBestSellerLabel, color: "gold" };
  }

  // Priority 3: New arrival (uses passed-in timestamp — no Date.now() in Server Components)
  const daysSinceCreated = Math.floor(
    (nowMs - new Date(plant.createdAt).getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysSinceCreated <= newDays) {
    return { label: settings.badgeNewLabel, color: "green" };
  }

  return null;
}

export function CatalogSection({ settings, plants, topSellerIds = [], nowMs }: Props) {
  // Empty state
  if (plants.length === 0) {
    return null;
  }

  return (
    <section id="catalog-section" className="flex flex-col">
      {/* ── Section Header ── */}
      <header className="flex flex-col gap-5 pb-6 border-b border-brand-border mb-6 md:flex-row md:items-end md:justify-between md:gap-8 md:pb-8 md:mb-8">
        {/* Eyebrow + Title Block */}
        <div className="flex flex-col gap-2">
          <span className="inline-flex items-center gap-[5px] text-[0.7rem] font-medium uppercase tracking-[0.06em] text-brand-text-muted w-fit">
            <span className="material-symbols-outlined text-sm text-brand-dark">eco</span>
            Koleksi Pilihan
          </span>
          <h2 className="font-serif text-[2rem] font-semibold text-brand-dark leading-[1.15] mt-1 md:text-[2.75rem]">
            {settings.heading}
            <span className="font-normal italic text-brand-text-muted ml-[0.25em]">{settings.highlightText}</span>
          </h2>
          <p className="text-[0.9375rem] text-brand-text-muted max-w-[420px] leading-[1.5] md:text-base">{settings.subtitle}</p>
        </div>

        {/* CTA Block */}
        <div className="flex flex-col gap-2 items-start md:items-end md:text-right">
          <Link
            href={settings.ctaHref}
            className="group inline-flex items-center gap-0 bg-brand-dark text-white text-sm font-semibold no-underline rounded-full overflow-hidden shadow-[0_2px_8px_rgba(31,80,56,0.2)] transition-[transform,box-shadow,background-color] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] hover:bg-brand-forest-dark hover:shadow-[0_6px_20px_rgba(31,80,56,0.35)] hover:-translate-y-0.5 active:scale-[0.97] active:translate-y-0 active:shadow-[0_2px_6px_rgba(31,80,56,0.2)] active:duration-100"
          >
            <span className="py-3 pl-5 pr-4">{settings.ctaLabel}</span>
            <span className="flex items-center justify-center bg-white/15 py-3 px-3.5 transition-[background-color,padding] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)] group-hover:bg-white/25 group-hover:px-[18px]">
              <span className="material-symbols-outlined text-[18px] transition-transform duration-300 ease-out group-hover:animate-[arrow-nudge_0.4s_ease_forwards]">arrow_forward</span>
            </span>
          </Link>
        </div>
      </header>

      {/* Product Grid — 2-col mobile, 4-col desktop */}
      <StaggerChildren
        stagger={0.1}
        className="mt-4 grid grid-cols-2 gap-4 md:mt-5 md:gap-6 lg:grid-cols-4"
      >
        {plants.map((plant) => {
          const featuredImage = plant.images[0];
          const badge = getBadge(plant, topSellerIds, settings, nowMs);

          return (
            <ProductCard
              key={plant.id}
              plantId={plant.id}
              name={plant.name}
              scientificName={plant.scientificName}
              price={plant.price}
              slug={plant.slug}
              image={featuredImage?.src || null}
              imageAlt={featuredImage?.alt || null}
              stock={plant.stock}
              badge={badge}
              family={plant.family}
              usageIndoor={plant.usageIndoor}
              usageOutdoor={plant.usageOutdoor}
              usageAirPurifier={plant.usageAirPurifier}
              usageHanging={plant.usageHanging}
              usageTerrarium={plant.usageTerrarium}
              usageGift={plant.usageGift}
            />
          );
        })}
      </StaggerChildren>

      {/* Empty state — should not trigger since parent checks */}
      {plants.length === 0 && (
        <div className="text-brand-dark/40 py-12 text-center">
          <span className="material-symbols-outlined mb-2 block text-4xl">search_off</span>
          <p className="text-sm">Belum ada produk yang tersedia.</p>
        </div>
      )}
    </section>
  );
}
