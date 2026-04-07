"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useWishlist } from "@/shared/hooks/use-wishlist";
import { resolveProductAction } from "@/shared/lib/actions/product-actions";
import type { ResolvedPlant } from "@/shared/lib/utils/plant-helpers";
import ProductCard from "../product/ProductCard";

export default function WishlistContent() {
  const { items: wishlistIds, count, clearWishlist } = useWishlist();
  const [wishlistedPlants, setWishlistedPlants] = useState<ResolvedPlant[]>([]);
  const [isResolving, setIsResolving] = useState(false);

  // Resolve wishlist IDs → full plant data via server action
  useEffect(() => {
    if (wishlistIds.length === 0) return;

    let cancelled = false;

    (async () => {
      const results = await Promise.all(
        wishlistIds.map(async (id) => {
          const resolved = await resolveProductAction(id);
          if (!resolved) return null;
          return {
            id: resolved.id,
            name: resolved.name,
            slug: resolved.slug,
            scientificName: resolved.scientificName || "",
            price: resolved.price,
            stock: resolved.stock,
            images: resolved.images,
            labels: resolved.labels,
            discountPercentage: resolved.discountPercentage,
          } as ResolvedPlant;
        })
      );

      if (!cancelled) {
        setWishlistedPlants(results.filter((p): p is ResolvedPlant => p !== null));
        setIsResolving(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [wishlistIds]);

  // ── Empty state ──
  if (count === 0) {
    return (
      <div className="py-20 text-center">
        <span className="material-symbols-outlined text-muted-foreground/25 mb-4 block text-6xl">
          favorite
        </span>
        <p className="mb-2 font-serif text-lg font-bold">Wishlist Anda masih kosong</p>
        <p className="text-muted-foreground mb-6 text-sm">
          Temukan tanaman hias favorit dan simpan di sini!
        </p>
        <Link
          href="/product"
          className="bg-brand-dark hover:bg-brand-forest-dark inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white transition-colors"
        >
          <span className="material-symbols-outlined text-lg">local_florist</span>
          Jelajahi Katalog
        </Link>
      </div>
    );
  }

  // ── Loading state while resolving ──
  if (isResolving && wishlistedPlants.length === 0) {
    return (
      <div className="py-20 text-center">
        <p className="text-muted-foreground text-sm">Memuat wishlist...</p>
      </div>
    );
  }

  // ── Wishlist grid ──
  return (
    <div>
      {/* Header row with count + clear button */}
      <div className="mb-6 flex items-center justify-between">
        <p className="text-muted-foreground text-sm">{count} tanaman di wishlist Anda</p>
        <button
          onClick={clearWishlist}
          className="text-destructive hover:text-destructive/80 flex items-center gap-1 text-sm font-medium transition-colors"
        >
          <span className="material-symbols-outlined text-base">delete_sweep</span>
          Hapus Semua
        </button>
      </div>

      {/* Product grid — same layout as ProductListingPage */}
      <ul role="list" className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
        {wishlistedPlants.map((plant) => {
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
                badge={
                  plant.discountPercentage > 0
                    ? { label: `-${plant.discountPercentage}%`, color: "red" }
                    : plant.labels?.includes("Rare")
                      ? { label: "Rare", color: "gold" }
                      : null
                }
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}
