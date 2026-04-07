import Image from "next/image";
import { Card } from "@/shared/ui/card";
import { Separator } from "@/shared/ui/separator";
import { Badge } from "@/shared/ui/badge";
import { Package, MapPin, Truck, CreditCard, Tag } from "lucide-react";
import type { CartItem, Address, ShippingOption, PaymentMethod } from "./types";
import type { Coupon } from "@/shared/lib/data/types/coupon";
import { formatPrice } from "@/shared/lib/utils/format";

interface CheckoutSummaryProps {
  items: CartItem[];
  subtotal: number;
  shippingCost: number;
  total: number;
  address?: Address | null;
  shippingMethod?: ShippingOption | null;
  paymentMethod?: PaymentMethod | null;
  showDetails?: boolean;
  couponDiscount?: number;
  appliedCoupon?: Coupon | null;
}

export function CheckoutSummary({
  items,
  subtotal,
  shippingCost,
  total,
  address,
  shippingMethod,
  paymentMethod,
  showDetails = false,
  couponDiscount = 0,
  appliedCoupon,
}: CheckoutSummaryProps) {
  return (
    <aside aria-label="Ringkasan pesanan">
      <Card className="p-6">
        <h3 className="mb-4 text-lg font-semibold">Ringkasan Pesanan</h3>

        {/* Items count */}
        <div className="text-muted-foreground mb-4 flex items-center gap-2 text-sm">
          <Package className="h-4 w-4" />
          <span>
            {items.length} produk ({items.reduce((sum, i) => sum + i.quantity, 0)} item)
          </span>
        </div>

        {/* Items list (if showDetails) */}
        {showDetails && items.length > 0 && (
          <div className="mb-4 space-y-3">
            {items.map((item) => (
              <div key={item.id} className="flex gap-3">
                <div className="bg-muted h-12 w-12 flex-shrink-0 overflow-hidden rounded-md">
                  {item.plant?.image_url ? (
                    <Image
                      src={item.plant.image_url}
                      alt={item.plant.name}
                      width={48}
                      height={48}
                      className="object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center">
                      <Package className="text-muted-foreground/50 h-6 w-6" />
                    </div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.plant?.name || "Unknown"}</p>
                  <p className="text-muted-foreground text-xs">
                    {item.quantity}x @ IDR {formatPrice(item.plant?.price || 0)}
                  </p>
                </div>
                <p className="text-sm font-medium">
                  IDR {formatPrice((item.plant?.price || 0) * item.quantity)}
                </p>
              </div>
            ))}
            <Separator />
          </div>
        )}

        {/* Price breakdown */}
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span>IDR {formatPrice(subtotal)}</span>
          </div>

          {/* Coupon discount */}
          {appliedCoupon && couponDiscount > 0 && (
            <div className="text-primary flex justify-between">
              <span className="flex items-center gap-1">
                <Tag className="h-3 w-3" />
                Diskon ({appliedCoupon.code})
              </span>
              <span>- IDR {formatPrice(couponDiscount)}</span>
            </div>
          )}

          {appliedCoupon?.type === "free_shipping" && (
            <div className="text-primary flex justify-between">
              <span className="flex items-center gap-1">
                <Tag className="h-3 w-3" />
                {appliedCoupon.code}
              </span>
              <span>Gratis Ongkir</span>
            </div>
          )}

          <div className="flex justify-between">
            <span className="text-muted-foreground">Ongkos Kirim</span>
            {appliedCoupon?.type === "free_shipping" ? (
              <span className="text-muted-foreground line-through">
                IDR {formatPrice(shippingCost)}
              </span>
            ) : shippingCost > 0 ? (
              <span>IDR {formatPrice(shippingCost)}</span>
            ) : (
              <span className="text-muted-foreground">-</span>
            )}
          </div>
        </div>

        <Separator className="my-4" />

        <div className="flex justify-between text-lg font-semibold">
          <span>Total</span>
          <span className="text-primary">IDR {formatPrice(total)}</span>
        </div>

        {/* Savings callout */}
        {couponDiscount > 0 && (
          <p className="text-primary mt-2 text-right text-xs">
            Anda hemat IDR {formatPrice(couponDiscount)}! 🎉
          </p>
        )}

        {/* Shipping Address */}
        {address && (
          <>
            <Separator className="my-4" />
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-sm font-medium">
                <MapPin className="h-4 w-4" />
                Alamat Pengiriman
              </div>
              <div className="bg-muted rounded-lg p-3 text-sm">
                <p className="font-medium">{address.label}</p>
                <p className="text-muted-foreground">
                  {address.recipient_name} • {address.phone}
                </p>
                <p className="text-muted-foreground mt-1">
                  {address.address_line_1}
                  {address.address_line_2 && `, ${address.address_line_2}`}
                </p>
                <p className="text-muted-foreground">
                  {address.city}, {address.province} {address.postal_code}
                </p>
              </div>
            </div>
          </>
        )}

        {/* Shipping Method */}
        {shippingMethod && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <Truck className="h-4 w-4" />
              Pengiriman
            </div>
            <div className="bg-muted rounded-lg p-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-medium">{shippingMethod.name}</span>
                <Badge variant="secondary" className="text-xs">
                  {shippingMethod.estimatedDays}
                </Badge>
              </div>
              <p className="text-muted-foreground mt-1 text-xs">{shippingMethod.description}</p>
            </div>
          </div>
        )}

        {/* Payment Method */}
        {paymentMethod && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium">
              <CreditCard className="h-4 w-4" />
              Pembayaran
            </div>
            <div className="bg-muted rounded-lg p-3 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-lg">{paymentMethod.icon}</span>
                <span className="font-medium">{paymentMethod.name}</span>
              </div>
            </div>
          </div>
        )}
      </Card>
    </aside>
  );
}
