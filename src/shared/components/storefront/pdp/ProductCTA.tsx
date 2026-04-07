"use client";

import MaterialIcon from "./MaterialIcon";
import { Button } from "@/shared/ui/button";
import { AddToCartButton } from "../cart";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCart } from "@/shared/hooks/use-cart";
import { Loader2 } from "lucide-react";

interface ProductCTAProps {
  plantId: string;
  price: number;
  stock: number;
  shippingRisk?: string;
}

export default function ProductCTA({
  plantId,
  price: _price,
  stock,
  shippingRisk: _shippingRisk,
}: ProductCTAProps) {
  const [notifyMe, setNotifyMe] = useState(false);
  const [isBuying, setIsBuying] = useState(false);
  const { addItem } = useCart();
  const router = useRouter();
  const inStock = stock > 0;

  const handleBuyNow = async () => {
    setIsBuying(true);
    try {
      await addItem(plantId, 1);
      router.push("/checkout");
    } catch {
      setIsBuying(false);
    }
  };

  return (
    <div className="border-border space-y-2.5 border-t pt-4 pb-4">
      {/* Primary CTA */}
      <AddToCartButton
        plantId={plantId}
        className="bg-primary hover:bg-primary/85 text-primary-foreground shadow-primary/25 hover:shadow-primary/30 h-12 w-full gap-2.5 rounded-xl text-sm font-bold shadow-lg transition-all hover:-translate-y-0.5 hover:shadow-xl active:translate-y-0"
        size="lg"
      />

      {/* Secondary row */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          className="border-primary/40 text-primary hover:bg-primary hover:text-primary-foreground hover:border-primary hover:shadow-primary/15 h-11 flex-1 gap-2 rounded-xl border-2 text-xs font-bold transition-all hover:shadow-md"
          disabled={!inStock || isBuying}
          onClick={handleBuyNow}
        >
          {isBuying ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <MaterialIcon name="payments" size={16} />
          )}
          {isBuying ? "Memproses..." : "Beli Sekarang"}
        </Button>
        <a
          href="https://wa.me/6281234567890?text=Halo%20BMJ,%20saya%20tertarik%20dengan%20produk%20ini"
          target="_blank"
          rel="noopener noreferrer"
          className="bg-accent/10 text-accent border-accent/30 hover:bg-accent hover:text-accent-foreground hover:border-accent hover:shadow-accent/15 flex h-11 items-center justify-center gap-1.5 rounded-xl border-2 px-5 text-xs font-bold transition-all hover:shadow-md"
        >
          <MaterialIcon name="chat" size={16} />
          WhatsApp
        </a>
      </div>

      {/* Notify Me */}
      <div className="flex items-center justify-end pt-0.5">
        <button
          onClick={() => setNotifyMe(!notifyMe)}
          aria-pressed={notifyMe}
          className={`flex items-center gap-1 text-[11px] font-medium transition-colors ${notifyMe ? "text-accent" : "text-muted-foreground hover:text-accent"}`}
        >
          <MaterialIcon name="notifications" size={14} filled={notifyMe} />
          {notifyMe ? "Notif Aktif" : "Notify Me"}
        </button>
      </div>
    </div>
  );
}
