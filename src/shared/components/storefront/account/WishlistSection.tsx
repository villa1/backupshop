"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import { Card } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Package, ShoppingCart, Trash2 } from "lucide-react";
import { getWishlist, removeFromWishlist } from "@/shared/lib/actions/wishlist-actions";
import { addToCart } from "@/shared/lib/actions/cart-actions";
import { toast } from "sonner";
import { formatPrice } from "@/shared/lib/utils/format";
import { EmptyWishlist } from "@/shared/ui/empty-states";
import { WishlistCardSkeleton } from "@/shared/ui/skeletons";

interface WishlistItemData {
  id: string;
  plantId: string;
  plant: {
    id: string;
    slug: string;
    name: string;
    scientificName: string | null;
    price: number;
    stock: number;
    stockStatus: string | null;
    images: { src: string }[];
    plantType: { name: string } | null;
  };
}

export function WishlistSection() {
  const [wishlist, setWishlist] = useState<WishlistItemData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getWishlist().then((data) => {
      setWishlist(data as unknown as WishlistItemData[]);
      setIsLoading(false);
    });
  }, []);

  const handleRemove = async (plantId: string) => {
    await removeFromWishlist(plantId);
    setWishlist((prev) => prev.filter((item) => item.plantId !== plantId));
    toast.success("Dihapus dari wishlist");
  };

  const handleAddToCart = async (plantId: string) => {
    const result = await addToCart(plantId);
    if (result.error) {
      toast.error(result.error);
    } else {
      toast.success("Ditambahkan ke keranjang");
    }
  };

  if (isLoading)
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <WishlistCardSkeleton key={i} />
        ))}
      </div>
    );

  if (wishlist.length === 0) return <EmptyWishlist />;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {wishlist.map((item) => {
        const imageUrl = item.plant?.images?.[0]?.src;
        return (
          <Card key={item.id} className="group overflow-hidden">
            <Link href={`/product/${item.plant?.slug || item.plantId}`}>
              <div className="bg-muted relative aspect-square overflow-hidden">
                {imageUrl ? (
                  <Image
                    src={imageUrl}
                    alt={item.plant.name}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center">
                    <Package className="text-muted-foreground/50 h-12 w-12" />
                  </div>
                )}
              </div>
            </Link>
            <div className="p-4">
              <p className="text-muted-foreground mb-1 text-xs">
                {item.plant?.plantType?.name || "Tanaman"}
              </p>
              <Link
                href={`/product/${item.plant?.slug || item.plantId}`}
                className="hover:text-primary mb-2 line-clamp-2 block text-sm font-medium"
              >
                {item.plant?.name}
              </Link>
              {item.plant?.price > 0 && (
                <p className="text-foreground mb-3 font-semibold">
                  <span className="text-muted-foreground text-xs font-normal">IDR </span>
                  {formatPrice(item.plant.price)}
                </p>
              )}
              <div className="flex gap-2">
                <Button
                  size="sm"
                  className="flex-1 gap-1.5"
                  onClick={() => handleAddToCart(item.plantId)}
                >
                  <ShoppingCart className="h-3.5 w-3.5" />
                  Keranjang
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-destructive hover:text-destructive"
                  onClick={() => handleRemove(item.plantId)}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
