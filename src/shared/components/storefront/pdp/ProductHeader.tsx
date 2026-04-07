"use client";

import MaterialIcon from "./MaterialIcon";
import { formatRupiah } from "@/shared/lib/utils/format";
import { useState } from "react";

interface ProductHeaderProps {
  category: string;
  name: string;
  cultivarName?: string;
  scientificName?: string;
  price: number;
  originalPrice?: number;
  stock: number;
  isToxic?: boolean;
  petSafe?: boolean;
}

export default function ProductHeader({
  category,
  name,
  cultivarName,
  scientificName,
  price,
  originalPrice,
  stock,
  isToxic,
  petSafe,
}: ProductHeaderProps) {
  const [wishlisted, setWishlisted] = useState(false);
  const inStock = stock > 0;
  const hasDiscount = originalPrice && originalPrice > price;

  return (
    <section aria-label="Informasi produk" className="space-y-0">
      {/* ── ZONE 1: Header ── */}
      <header className="pb-4">
        <span className="text-accent text-[10px] font-bold tracking-[0.25em] uppercase">
          {category}
        </span>
        <div className="mt-0.5 flex items-start justify-between gap-3">
          <h1
            className="text-foreground font-serif text-3xl leading-[1.1] font-bold lg:text-[2.5rem]"
            itemProp="name"
          >
            {name}
            {cultivarName && (
              <>
                <br className="hidden sm:block" />{" "}
                <span className="text-foreground/60 text-2xl font-normal italic">
                  '{cultivarName}'
                </span>
              </>
            )}
          </h1>
          <button
            onClick={() => setWishlisted(!wishlisted)}
            className={`mt-1 shrink-0 rounded-full p-2.5 transition-all ${wishlisted ? "bg-destructive/10 text-destructive" : "text-muted-foreground hover:text-destructive hover:bg-destructive/5"}`}
            aria-label={wishlisted ? "Hapus dari wishlist" : "Simpan ke wishlist"}
            aria-pressed={wishlisted}
          >
            <MaterialIcon name="favorite" size={22} filled={wishlisted} />
          </button>
        </div>
        {scientificName && (
          <p
            className="text-muted-foreground mt-2 text-[13px] leading-relaxed italic"
            itemProp="description"
          >
            {scientificName}
          </p>
        )}
      </header>

      {/* ── ZONE 2: Price + Scarcity ── */}
      <div
        className="border-border border-t pt-4 pb-4"
        itemProp="offers"
        itemScope
        itemType="https://schema.org/Offer"
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
            <p className="text-foreground font-serif text-[1.75rem] font-bold tracking-tight sm:text-3xl">
              <data itemProp="price" value={price}>
                {formatRupiah(price)}
              </data>
            </p>
            <meta itemProp="priceCurrency" content="IDR" />
            {hasDiscount && (
              <span className="text-muted-foreground text-sm line-through">
                {formatRupiah(originalPrice)}
              </span>
            )}
            <span className="text-plant-green-light inline-flex items-center gap-1 text-[11px] font-bold tracking-wide uppercase">
              <span
                className={`h-1.5 w-1.5 rounded-full ${inStock ? "bg-plant-green-light" : "bg-destructive"}`}
                aria-hidden="true"
              />
              <link
                itemProp="availability"
                href={inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"}
              />
              {inStock ? "Tersedia" : "Habis"}
            </span>
          </div>
          {inStock && stock <= 10 && (
            <span
              className="bg-destructive/10 text-destructive inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold"
              role="status"
            >
              <MaterialIcon name="local_fire_department" size={12} />
              Sisa {stock}
            </span>
          )}
        </div>

        {/* Alert Badges */}
        <div className="mt-2 flex items-center gap-3">
          {isToxic && (
            <span className="text-destructive inline-flex items-center gap-1 text-[11px] font-semibold">
              <MaterialIcon name="warning" size={13} />
              Beracun
            </span>
          )}
          {petSafe === true && (
            <span className="text-primary inline-flex items-center gap-1 text-[11px] font-semibold">
              <MaterialIcon name="pets" size={13} />
              Pet Safe
            </span>
          )}
        </div>

        {/* Payment methods */}
        <div className="border-border/60 mt-3 flex items-center gap-2 border-t border-dashed pt-3">
          <MaterialIcon
            name="account_balance_wallet"
            size={14}
            className="text-muted-foreground/50 shrink-0"
          />
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { label: "QRIS", icon: "qr_code_2" },
              { label: "DANA", icon: "account_balance" },
              { label: "BCA", icon: "account_balance" },
              { label: "Mandiri", icon: "account_balance" },
            ].map(({ label, icon }) => (
              <span
                key={label}
                className="bg-secondary/80 border-border/50 text-muted-foreground inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[9px] font-semibold"
              >
                <MaterialIcon name={icon} size={10} className="text-primary/50" />
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
