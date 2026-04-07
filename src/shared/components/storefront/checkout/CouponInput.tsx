"use client";

import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Badge } from "@/shared/ui/badge";
import { Tag, X, Check, Loader2, Percent, Truck } from "lucide-react";
import { validateCouponAction } from "@/shared/lib/actions/coupon-actions";
import type { Coupon } from "@/shared/lib/data/types/coupon";
import { formatPrice } from "@/shared/lib/utils/format";

interface CouponInputProps {
  subtotal: number;
  appliedCoupon: Coupon | null;
  discount: number;
  onApply: (coupon: Coupon, discount: number) => void;
  onRemove: () => void;
}

export function CouponInput({
  subtotal,
  appliedCoupon,
  discount,
  onApply,
  onRemove,
}: CouponInputProps) {
  const [code, setCode] = useState("");
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleApply = async () => {
    if (!code.trim()) return;
    setIsValidating(true);
    setError(null);

    const result = await validateCouponAction(code, subtotal);
    setIsValidating(false);

    if (!result.valid) {
      setError(result.error || "Kode kupon tidak valid");
      return;
    }

    if (result.valid && result.coupon) {
      // Map server result to Coupon type expected by onApply
      const couponForApply: Coupon = {
        code: result.coupon.code,
        description: result.coupon.description,
        type: result.coupon.type as Coupon["type"],
        value: result.coupon.value,
        minOrderAmount: 0,
        maxDiscount: null,
        isActive: true,
        validUntil: "",
      };
      onApply(couponForApply, result.coupon.discount || 0);
      setCode("");
      setError(null);
    }
  };

  if (appliedCoupon) {
    return (
      <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100">
              {appliedCoupon.type === "free_shipping" ? (
                <Truck className="h-4 w-4 text-emerald-600" />
              ) : (
                <Percent className="h-4 w-4 text-emerald-600" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <Badge
                  variant="secondary"
                  className="bg-emerald-100 font-mono text-xs text-emerald-700"
                >
                  {appliedCoupon.code}
                </Badge>
                <Check className="h-3.5 w-3.5 text-emerald-600" />
              </div>
              <p className="mt-0.5 text-xs text-emerald-700">
                {appliedCoupon.type === "free_shipping"
                  ? "Gratis ongkos kirim"
                  : `Hemat IDR ${formatPrice(discount)}`}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive h-7 w-7"
            onClick={onRemove}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Tag className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2" />
          <Input
            placeholder="Masukkan kode kupon"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase());
              setError(null);
            }}
            onKeyDown={(e) => e.key === "Enter" && handleApply()}
            className="pl-9 font-mono tracking-wider uppercase"
            disabled={isValidating}
          />
        </div>
        <Button
          variant="outline"
          onClick={handleApply}
          disabled={!code.trim() || isValidating}
          className="min-w-[90px]"
        >
          {isValidating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Pakai"}
        </Button>
      </div>
      {error && (
        <p className="text-destructive flex items-center gap-1 text-xs">
          <X className="h-3 w-3" />
          {error}
        </p>
      )}
      <p className="text-muted-foreground text-xs">Coba: WELCOME10, HEMAT50K, GRATISONGKIR</p>
    </div>
  );
}
