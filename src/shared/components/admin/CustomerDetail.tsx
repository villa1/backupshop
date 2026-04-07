"use client";

import { useState, useEffect, useCallback } from "react";
import { Portal } from "@/shared/ui/portal";
import { useOverlay } from "@/shared/hooks/use-overlay";
import { X, ShoppingBag, TrendingUp, Star } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { formatRupiah } from "@/shared/lib/utils/format";
import { fetchAdminOrders } from "@/shared/lib/actions/admin-actions";
import type { OrderStatus } from "@/shared/lib/constants/order-status";
import { ORDER_STATUS_CONFIG } from "@/shared/lib/constants/order-status";

const statusConfig = ORDER_STATUS_CONFIG;

const tierColors: Record<string, string> = {
  Platinum: "bg-violet-100 text-violet-700 border-violet-200",
  Gold: "bg-amber-100 text-amber-700 border-amber-200",
  Silver: "bg-gray-100 text-gray-600 border-gray-200",
  Bronze: "bg-orange-100 text-orange-700 border-orange-200",
};

interface Customer {
  id: string;
  name: string;
  email: string;
  orders: number;
  totalSpent: number;
  lastOrder: string;
  tier: string;
}

type CustomerOrder = {
  id: string;
  customer: string;
  date: string;
  status: OrderStatus;
  total: number;
  items: number;
};

interface Props {
  customer: Customer;
  onClose: () => void;
}

export function CustomerDetail({ customer, onClose }: Props) {
  const stableClose = useCallback(() => onClose(), [onClose]);
  useOverlay(true, stableClose);

  const [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const allOrders = await fetchAdminOrders();
      const filtered = allOrders.filter((o) => o.customer === customer.name);
      setCustomerOrders(filtered);
      setIsLoading(false);
    }
    load();
  }, [customer.name]);

  return (
    <Portal>
      <div
        className="fixed top-0 left-0 z-[100] flex w-screen justify-end"
        style={{ height: "100dvh" }}
      >
        <div className="absolute inset-0 bg-black/50" onClick={onClose} />
        <div
          className="bg-background animate-in slide-in-from-right relative w-full max-w-md overflow-y-auto shadow-2xl duration-300"
          style={{ height: "100%" }}
        >
          <div className="bg-background sticky top-0 z-10 flex items-center justify-between border-b px-5 py-4">
            <h2 className="text-lg font-bold">Detail Pelanggan</h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="space-y-6 p-5">
            {/* Profile Card */}
            <div className="text-center">
              <div className="bg-primary text-primary-foreground mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold">
                {customer.name
                  .split(" ")
                  .map((w) => w[0])
                  .join("")
                  .slice(0, 2)}
              </div>
              <h3 className="text-lg font-bold">{customer.name}</h3>
              <p className="text-muted-foreground text-sm">{customer.email}</p>
              <div className="mt-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${tierColors[customer.tier] || "bg-muted"}`}
                >
                  <Star className="h-3 w-3" /> {customer.tier}
                </span>
              </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-muted/50 rounded-lg p-3 text-center">
                <ShoppingBag className="text-muted-foreground mx-auto mb-1 h-4 w-4" />
                <p className="text-lg font-bold">{customer.orders}</p>
                <p className="text-2xs text-muted-foreground">Pesanan</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-3 text-center">
                <TrendingUp className="text-muted-foreground mx-auto mb-1 h-4 w-4" />
                <p className="text-sm font-bold">{formatRupiah(customer.totalSpent)}</p>
                <p className="text-2xs text-muted-foreground">Total Belanja</p>
              </div>
              <div className="bg-muted/50 rounded-lg p-3 text-center">
                <p className="mt-1 text-sm font-bold">
                  {formatRupiah(Math.round(customer.totalSpent / customer.orders))}
                </p>
                <p className="text-2xs text-muted-foreground mt-1">Rata-rata</p>
              </div>
            </div>

            {/* Order History */}
            <div>
              <h4 className="mb-3 text-sm font-semibold">Riwayat Pesanan</h4>
              {isLoading ? (
                <div className="flex items-center justify-center py-6">
                  <span className="material-symbols-outlined text-brand-dark/30 animate-spin text-sm">
                    progress_activity
                  </span>
                </div>
              ) : customerOrders.length > 0 ? (
                <div className="space-y-2">
                  {customerOrders.map((o) => (
                    <div
                      key={o.id}
                      className="bg-muted/30 flex items-center justify-between rounded-lg p-3"
                    >
                      <div>
                        <p className="font-mono text-xs">{o.id}</p>
                        <p className="text-muted-foreground text-xs">
                          {new Date(o.date).toLocaleDateString("id-ID")}
                        </p>
                      </div>
                      <div className="text-right">
                        <span
                          className={`text-2xs rounded-full px-2 py-0.5 font-semibold ${statusConfig[o.status].class}`}
                        >
                          {statusConfig[o.status].label}
                        </span>
                        <p className="mt-1 text-xs font-semibold">{formatRupiah(o.total)}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-muted-foreground py-6 text-center text-sm">
                  Belum ada pesanan tercatat
                </p>
              )}
            </div>

            <div className="text-muted-foreground text-center text-xs">
              Member sejak {new Date(customer.lastOrder).toLocaleDateString("id-ID")}
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
}
