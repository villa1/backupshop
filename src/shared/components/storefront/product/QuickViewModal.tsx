"use client";

import Link from "next/link";
import Image from "next/image";
import { Portal } from "@/shared/ui/portal";
import { useOverlay } from "@/shared/hooks/use-overlay";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import { ShoppingCart, Star, ChevronRight, X } from "lucide-react";
import { useCart } from "@/shared/hooks/use-cart";
import { useCartDrawer } from "../cart/CartDrawerContext";
import { toast } from "sonner";
import { useState, useCallback } from "react";
import WishlistButton from "../pdp/WishlistButton";

interface QuickViewPlant {
  id: string;
  name: string;
  slug: string;
  scientificName: string | null;
  price: number;
  image: string | null;
  stock: number;
  description?: string;
  labels?: string[];
  rating?: number;
  reviewCount?: number;
  specs?: Record<string, string>;
}

interface QuickViewModalProps {
  plant: QuickViewPlant | null;
  open: boolean;
  onClose: () => void;
}

export function QuickViewModal({ plant, open, onClose }: QuickViewModalProps) {
  const stableClose = useCallback(() => onClose(), [onClose]);
  useOverlay(open, stableClose);

  const { addItem } = useCart();
  const { openCart } = useCartDrawer();
  const [isAdding, setIsAdding] = useState(false);

  if (!open || !plant) return null;

  const handleAdd = async () => {
    setIsAdding(true);
    await addItem(plant.id, 1);
    setIsAdding(false);
    toast.success(`${plant.name} ditambahkan!`, {
      action: {
        label: "Lihat",
        onClick: () => {
          onClose();
          openCart();
        },
      },
    });
  };

  return (
    <Portal>
      <div
        className="fixed top-0 left-0 z-[100] flex w-screen items-center justify-center p-4"
        style={{ height: "100dvh" }}
        role="dialog"
        aria-modal="true"
      >
        {/* Backdrop */}
        <div className="absolute inset-0 bg-black/50" onClick={onClose} />

        {/* Modal */}
        <div className="bg-background animate-in fade-in zoom-in-95 relative max-h-[90dvh] w-full max-w-2xl overflow-y-auto rounded-xl shadow-2xl duration-200">
          {/* Close button */}
          <button
            onClick={onClose}
            className="bg-background/80 hover:bg-background absolute top-3 right-3 z-10 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur transition-colors"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Image */}
            <div className="bg-muted relative aspect-square overflow-hidden">
              {plant.image ? (
                <Image
                  src={plant.image}
                  alt={plant.name}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center">
                  <span className="material-symbols-outlined text-muted-foreground/30 text-6xl">
                    eco
                  </span>
                </div>
              )}
              {plant.labels && plant.labels.length > 0 && (
                <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                  {plant.labels.slice(0, 3).map((l) => (
                    <Badge
                      key={l}
                      variant="secondary"
                      className="bg-background/90 text-xs backdrop-blur"
                    >
                      {l}
                    </Badge>
                  ))}
                </div>
              )}
            </div>

            {/* Info */}
            <div className="bg-background flex flex-col p-6">
              <div className="flex-1">
                {plant.scientificName && (
                  <p className="text-muted-foreground mb-1 text-xs italic">
                    {plant.scientificName}
                  </p>
                )}
                <h2 className="text-foreground mb-2 font-serif text-xl font-bold">{plant.name}</h2>

                {plant.rating && (
                  <div className="mb-3 flex items-center gap-1">
                    <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                    <span className="text-sm font-medium">{plant.rating}</span>
                    {plant.reviewCount && (
                      <span className="text-muted-foreground text-xs">
                        ({plant.reviewCount} ulasan)
                      </span>
                    )}
                  </div>
                )}

                <p className="text-primary mb-4 text-2xl font-bold">
                  Rp {new Intl.NumberFormat("id-ID").format(plant.price)}
                </p>

                {plant.description && (
                  <p className="text-muted-foreground mb-4 line-clamp-3 text-sm">
                    {plant.description}
                  </p>
                )}

                {plant.specs && (
                  <div className="mb-4 grid grid-cols-2 gap-2 text-xs">
                    {Object.entries(plant.specs)
                      .slice(0, 4)
                      .map(([k, v]) => (
                        <div key={k} className="bg-muted rounded-lg p-2">
                          <span className="text-muted-foreground capitalize">{k}</span>
                          <p className="truncate font-medium">{v}</p>
                        </div>
                      ))}
                  </div>
                )}

                <p
                  className={`text-xs font-medium ${plant.stock > 0 ? "text-emerald-600" : "text-destructive"}`}
                >
                  {plant.stock > 0 ? `Stok: ${plant.stock} tersedia` : "Stok habis"}
                </p>
              </div>

              <div className="mt-4 space-y-2 border-t pt-4">
                <Button
                  className="w-full"
                  size="lg"
                  disabled={plant.stock <= 0 || isAdding}
                  onClick={handleAdd}
                >
                  <ShoppingCart className="mr-2 h-4 w-4" />
                  {isAdding ? "Menambahkan..." : "Tambah ke Keranjang"}
                </Button>
                <div className="flex gap-2">
                  <WishlistButton
                    plantId={plant.id}
                    className="border-input bg-background hover:bg-accent flex-1 !rounded-md border"
                  />
                  <Button variant="outline" size="sm" className="flex-1" asChild onClick={onClose}>
                    <Link href={`/product/${plant.slug}`}>
                      Detail <ChevronRight className="ml-1 h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
}
