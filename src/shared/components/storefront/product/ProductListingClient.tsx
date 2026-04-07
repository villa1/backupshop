"use client";

import { useState } from "react";
import { EmptySearchResults } from "@/shared/ui/empty-states";
import SearchStrip from "./SearchStrip";
import ShopToolbar from "./ShopToolbar";
import ShopSidebar from "./ShopSidebar";
import MobileFilterDrawer from "./MobileFilterDrawer";
import ProductCard from "./ProductCard";
import ShippingStrip from "./ShippingStrip";
import GuaranteeBanner from "./GuaranteeBanner";
import B2BCta from "./B2BCta";

type PlantItem = {
  id: string;
  name: string;
  slug: string;
  scientificName: string | null;
  price: number;
  stock: number;
  plantGroup: { name: string; slug: string } | null;
  plantType: { name: string; slug: string } | null;
  images: { src: string; alt: string | null }[];
  family?: string | null;
  usageIndoor?: boolean;
  usageOutdoor?: boolean;
  usageAirPurifier?: boolean;
  usageHanging?: boolean;
  usageTerrarium?: boolean;
  usageGift?: boolean;
};

type GroupItem = {
  id: string;
  name: string;
  slug: string;
  tagline: string | null;
  description: string | null;
  _count: { plants: number };
};

export type ActiveFilters = {
  minPrice?: number;
  maxPrice?: number;
  sort: string;
  group?: string;
  q?: string;
  care?: string; // "easy" | "medium" | "hard"
};

export type PriceRange = {
  min: number;
  max: number;
};

interface ProductListingClientProps {
  plants: PlantItem[];
  groups: GroupItem[];
  totalPlants: number;
  activeFilters: ActiveFilters;
  priceRange: PriceRange;
  sidebarSettings?: Record<string, unknown>;
}

const ITEMS_PER_PAGE = 12;

export default function ProductListingClient({
  plants,
  groups,
  totalPlants,
  activeFilters,
  priceRange,
  sidebarSettings,
}: ProductListingClientProps) {
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(ITEMS_PER_PAGE);

  const visiblePlants = plants.slice(0, visibleCount);
  const hasMore = visibleCount < plants.length;

  return (
    <div id="page-products">
      {/* V4D: Dark Search Strip (replaces ShopHero) */}
      <SearchStrip defaultValue={activeFilters.q} />

      {/* V4D: HeaderBar (mobile pills + desktop breadcrumb/H1/sort pills) */}
      <ShopToolbar
        onOpenFilter={() => setIsFilterOpen(true)}
        groups={groups}
        totalCount={totalPlants}
        activeSort={activeFilters.sort}
      />

      {/* Main Content: Sidebar + Grid */}
      <div className="container-page flex gap-6 pt-4 pb-4 md:pt-6 md:pb-8">
        {/* Desktop Sidebar */}
        <ShopSidebar
          groups={groups}
          activeFilters={activeFilters}
          priceRange={priceRange}
          sidebarSettings={sidebarSettings}
        />

        {/* Product Grid + Bottom Sections */}
        <section className="min-w-0 flex-1">
          {/* Product Grid */}
          <ul role="list" id="product-grid" className="grid grid-cols-2 gap-2 min-[400px]:gap-3 lg:grid-cols-3 lg:gap-5 xl:grid-cols-4 pb-[72px] md:pb-0">
            {visiblePlants.map((plant) => {
              const featuredImage = plant.images[0];
              return (
                <li key={plant.id}>
                  <ProductCard
                    plantId={plant.id}
                    name={plant.name}
                    scientificName={plant.scientificName}
                    price={plant.price}
                    slug={plant.slug}
                    image={featuredImage?.src ?? null}
                    imageAlt={featuredImage?.alt ?? null}
                    stock={plant.stock}
                    family={plant.family}
                    usageIndoor={plant.usageIndoor}
                    usageOutdoor={plant.usageOutdoor}
                    usageAirPurifier={plant.usageAirPurifier}
                    usageHanging={plant.usageHanging}
                    usageTerrarium={plant.usageTerrarium}
                    usageGift={plant.usageGift}
                  />
                </li>
              );
            })}
          </ul>

          {/* Load More Button */}
          {hasMore && (
            <div className="flex flex-col items-center gap-3 py-8">
              <button
                onClick={() => setVisibleCount((prev) => prev + ITEMS_PER_PAGE)}
                className="flex items-center gap-2 rounded-full border border-[hsl(var(--border-soft)/0.1)] bg-transparent px-8 py-3 text-sm font-bold text-brand-dark cursor-pointer transition-colors duration-200 hover:bg-brand-dark hover:text-white"
              >
                <span className="material-symbols-outlined text-lg">add</span>
                Muat Lebih Banyak
                <span className="text-xs opacity-40">({plants.length - visibleCount} tersisa)</span>
              </button>
              <p className="text-xs text-[hsl(var(--border-soft)/0.4)]">
                Menampilkan {visibleCount} dari {plants.length} produk
              </p>
            </div>
          )}

          {/* All Loaded Indicator */}
          {!hasMore && plants.length > ITEMS_PER_PAGE && (
            <div className="flex flex-col items-center gap-3 py-8">
              <p className="flex items-center gap-2 text-sm text-[hsl(var(--border-soft)/0.4)]">
                <span className="material-symbols-outlined text-sm">check_circle</span>
                Semua {plants.length} produk ditampilkan
              </p>
            </div>
          )}

          {/* Empty State */}
          {plants.length === 0 && <EmptySearchResults query={activeFilters.q} />}

          {/* Bottom Sections */}
          <div className="mt-8 border-t border-[hsl(var(--border-soft)/0.05)] pt-8">
            <ShippingStrip />
            <GuaranteeBanner />
            <B2BCta />
          </div>
        </section>
      </div>

      {/* Mobile Filter Drawer */}
      <MobileFilterDrawer
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        groups={groups}
        activeFilters={activeFilters}
        priceRange={priceRange}
      />
    </div>
  );
}
