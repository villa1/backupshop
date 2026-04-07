"use client";

import { useEffect } from "react";
import { useMobileBottomBar } from "../layout/MobileBottomBarContext";
import MaterialIcon from "./MaterialIcon";
import { Button } from "@/shared/ui/button";

interface MobileBottomBarProps {
  plantId: string;
  price: number;
}

function formatShortIDR(amount: number): string {
  if (amount >= 1000000) return `IDR ${(amount / 1000000).toFixed(1)}jt`;
  if (amount >= 1000) return `IDR ${(amount / 1000).toFixed(0)}k`;
  return `IDR ${amount}`;
}

/**
 * PDP-specific mobile bottom bar that overrides the global layout bar
 * via MobileBottomBarContext. Shows price + Keranjang + Beli buttons.
 */
export default function MobileBottomBar({ plantId: _plantId, price }: MobileBottomBarProps) {
  const { setOverride, clearOverride } = useMobileBottomBar();

  useEffect(() => {
    setOverride(
      <div
        className="bg-card/95 border-border flex items-center gap-2 border-t px-4 py-3 shadow-lg backdrop-blur-md"
        style={{ paddingBottom: `calc(0.75rem + env(safe-area-inset-bottom, 0px))` }}
      >
        <div className="min-w-0 flex-1">
          <p className="text-primary truncate font-serif text-sm font-bold">
            {formatShortIDR(price)}
          </p>
          <p className="text-muted-foreground text-[10px]">Pengiriman aman • Garansi 7 hari</p>
        </div>
        <Button
          size="sm"
          className="bg-primary text-primary-foreground gap-1.5 rounded-lg px-3 text-xs font-semibold"
        >
          <MaterialIcon name="shopping_cart" size={16} />
          Keranjang
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="border-primary text-primary hover:bg-primary hover:text-primary-foreground gap-1.5 rounded-lg px-3 text-xs font-semibold"
        >
          <MaterialIcon name="credit_card" size={16} />
          Beli
        </Button>
      </div>
    );

    return () => clearOverride();
  }, [price, setOverride, clearOverride]);

  return null;
}
