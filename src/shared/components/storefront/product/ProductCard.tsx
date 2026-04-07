"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useRef } from "react";
import { toast } from "sonner";
import { useCart } from "@/shared/hooks/use-cart";
import { useCartDrawer } from "../cart/CartDrawerContext";
import { Eye } from "lucide-react";
import { spawnFlyingParticle } from "@/shared/lib/utils/cart-animation";
import WishlistButton from "../pdp/WishlistButton";

interface ProductCardProps {
  plantId: string;
  name: string;
  scientificName: string | null;
  price: number;
  slug: string;
  image: string | null;
  imageAlt: string | null;
  stock: number;
  badge?: { label: string; color: "red" | "gold" | "green" } | null;
  family?: string | null;
  usageIndoor?: boolean;
  usageOutdoor?: boolean;
  usageAirPurifier?: boolean;
  usageHanging?: boolean;
  usageTerrarium?: boolean;
  usageGift?: boolean;
  onQuickView?: () => void;
}

function formatPrice(price: number): string {
  return `Rp ${new Intl.NumberFormat("id-ID").format(price)}`;
}

function getUsageTag(
  props: Pick<
    ProductCardProps,
    | "usageIndoor"
    | "usageOutdoor"
    | "usageAirPurifier"
    | "usageHanging"
    | "usageTerrarium"
    | "usageGift"
  >
): string | null {
  if (props.usageAirPurifier) return "Pembersih Udara";
  if (props.usageIndoor) return "Indoor";
  if (props.usageOutdoor) return "Outdoor";
  if (props.usageHanging) return "Gantung";
  if (props.usageTerrarium) return "Terrarium";
  if (props.usageGift) return "Gift";
  return null;
}

export default function ProductCard({
  plantId,
  name,
  scientificName,
  price,
  slug,
  image,
  imageAlt,
  stock,
  badge,
  family,
  usageIndoor,
  usageOutdoor,
  usageAirPurifier,
  usageHanging,
  usageTerrarium,
  usageGift,
  onQuickView,
}: ProductCardProps) {
  const isOutOfStock = stock <= 0;
  const [isAdding, setIsAdding] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { addItem } = useCart();
  const { openCart } = useCartDrawer();
  const addBtnRef = useRef<HTMLButtonElement>(null);
  const usageTag = getUsageTag({
    usageIndoor,
    usageOutdoor,
    usageAirPurifier,
    usageHanging,
    usageTerrarium,
    usageGift,
  });

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.stopPropagation();
    e.preventDefault();
    setIsAdding(true);

    // Spawn flying particle from the button
    if (addBtnRef.current) {
      spawnFlyingParticle(addBtnRef.current);
    }

    await addItem(plantId, 1);
    setIsAdding(false);
    setIsSuccess(true);

    // Trigger cart badge bounce
    window.dispatchEvent(new Event("cart-item-added"));

    toast.success(`${name} ditambahkan ke keranjang!`, {
      action: { label: "Lihat", onClick: () => openCart() },
    });

    setTimeout(() => setIsSuccess(false), 900);
  };

  return (
    <article
      className={`product-card group border-brand-border relative flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl border bg-white shadow-soft transition-all duration-200 hover:-translate-y-0.5 hover:shadow-hover ${isOutOfStock ? "opacity-60" : ""}`}
    >
      <Link href={`/product/${slug}`} className="flex flex-1 flex-col">
        <div className="bg-product-bg-light/50 border-product-green/20 relative h-[160px] w-full shrink-0 border-b sm:h-[200px] md:h-[260px]">
          {image ? (
            <Image
              src={image}
              alt={imageAlt || name}
              fill
              className="rounded-[20px] object-cover p-2 transition-transform duration-300 ease-out group-hover:scale-105 lg:rounded-3xl"
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          ) : (
            <div className="text-brand-dark/20 flex h-full w-full items-center justify-center p-2">
              <div className="bg-brand-gray/20 flex h-full w-full items-center justify-center rounded-[20px]">
                <span className="material-symbols-outlined text-4xl">eco</span>
              </div>
            </div>
          )}
          {isOutOfStock && (
            <div className="absolute top-2 left-2 z-10 md:top-3 md:left-3">
              <span className="text-3xs md:text-3xs bg-brand-dark/90 rounded-full border border-white/20 px-1.5 py-0.5 font-bold tracking-wider text-white uppercase shadow-sm backdrop-blur md:px-2.5 md:py-1">
                Habis
              </span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-2 rounded-[20px] bg-black/0 transition-colors duration-200 group-hover:bg-black/5 lg:rounded-3xl" />
          {/* Wishlist heart overlay — always visible on mobile, hover-reveal on desktop */}
          <div className="absolute top-2 left-2 z-10 transition-opacity duration-200 md:top-3 md:left-3 md:opacity-0 md:group-hover:opacity-100">
            <WishlistButton
              plantId={plantId}
              className="bg-white/80 !p-1.5 shadow-sm backdrop-blur-sm hover:bg-white"
            />
          </div>
          {badge && !isOutOfStock && (
            <div className="absolute top-2 right-2 z-10 md:top-3 md:right-3">
              <span
                className={`text-3xs md:text-2xs rounded-full border px-1.5 py-0.5 font-bold tracking-wider uppercase shadow-sm backdrop-blur md:px-2.5 md:py-1 ${badge.color === "red" ? "bg-brand-danger/90 border-white/20 text-white" : badge.color === "gold" ? "bg-brand-accent/90 border-white/20 text-white" : "bg-brand-dark/90 border-white/20 text-white"}`}
              >
                {badge.label}
              </span>
            </div>
          )}
          {/* Quick View button */}
          {onQuickView && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                onQuickView();
              }}
              className="absolute right-4 bottom-4 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 opacity-0 shadow-md backdrop-blur transition-all duration-200 group-hover:opacity-100 hover:scale-110 hover:bg-white"
              aria-label="Quick view"
            >
              <Eye className="text-brand-dark h-4 w-4" />
            </button>
          )}
        </div>
        <div className="flex h-[100px] flex-1 flex-col justify-between p-2.5 sm:h-[110px] sm:p-3 md:h-[120px] md:p-4">
          <div>
            <h3 className="text-brand-dark group-hover:text-product-green-dark line-clamp-2 font-serif text-sm leading-tight font-bold transition-colors md:text-base">
              {name}
            </h3>
            {scientificName && (
              <p className="text-2xs text-brand-dark/50 mt-0.5 line-clamp-1 font-serif leading-none italic md:text-xs">
                {scientificName}
              </p>
            )}
          </div>
          {(family || usageTag) && (
            <p className="text-2xs text-product-green-dark mt-1.5 truncate leading-tight font-medium md:text-xs">
              {family && <span className="italic">{family}</span>}
              {family && usageTag && <span className="mx-1 opacity-40">·</span>}
              {usageTag && <span>{usageTag}</span>}
            </p>
          )}
        </div>
      </Link>
      <div className="px-2.5 pb-2.5 sm:px-3 sm:pb-3">
        <button
          ref={addBtnRef}
          onClick={handleAddToCart}
          disabled={isOutOfStock || isAdding}
          className={`flex w-full items-center justify-between overflow-hidden rounded-full px-3 py-2 text-xs font-bold whitespace-nowrap transition-all duration-300 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 md:text-sm ${isSuccess
              ? "scale-[1.02] bg-emerald-600 text-white"
              : "bg-brand-dark hover:bg-brand-forest-dark text-white"
            }`}
        >
          <span className="truncate">
            {isAdding ? "Menambahkan..." : isSuccess ? "Ditambahkan ✓" : formatPrice(price)}
          </span>
          <span className="material-symbols-outlined ml-1.5 shrink-0 text-base md:text-lg">
            {isAdding ? "hourglass_empty" : isSuccess ? "check_circle" : "add_shopping_cart"}
          </span>
        </button>
      </div>
    </article>
  );
}
