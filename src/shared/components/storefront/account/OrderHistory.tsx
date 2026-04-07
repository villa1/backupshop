"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { Button } from "@/shared/ui/button";
import { Badge } from "@/shared/ui/badge";
import {
  Package,
  ChevronRight,
  Clock,
  CreditCard,
  Truck,
  CheckCircle2,
  XCircle,
  RotateCcw,
  AlertCircle,
  Timer,
} from "lucide-react";
import { getOrders } from "@/shared/lib/actions/order-actions";
import { formatPrice } from "@/shared/lib/utils/format";
import { EmptyOrders } from "@/shared/ui/empty-states";
import { OrderCardSkeleton } from "@/shared/ui/skeletons";
import type { OrderStatus, PaymentStatus } from "@/shared/lib/data/types/ecommerce";

interface OrderData {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  shippingMethod: string | null;
  trackingNumber: string | null;
  totalAmount: number;
  createdAt: Date;
  items: { id: string }[];
}

const formatDate = (date: Date) =>
  new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const getStatusConfig = (status: OrderStatus) => {
  switch (status) {
    case "pending":
      return {
        label: "Menunggu Pembayaran",
        variant: "outline" as const,
        icon: Clock,
        color: "text-amber-500",
      };
    case "paid":
      return {
        label: "Dibayar",
        variant: "default" as const,
        icon: CreditCard,
        color: "text-blue-500",
      };
    case "processing":
      return {
        label: "Diproses",
        variant: "default" as const,
        icon: Package,
        color: "text-blue-500",
      };
    case "shipped":
      return {
        label: "Dikirim",
        variant: "default" as const,
        icon: Truck,
        color: "text-indigo-500",
      };
    case "delivered":
      return {
        label: "Terkirim",
        variant: "default" as const,
        icon: CheckCircle2,
        color: "text-emerald-500",
      };
    case "completed":
      return {
        label: "Selesai",
        variant: "secondary" as const,
        icon: CheckCircle2,
        color: "text-emerald-500",
      };
    case "cancelled":
      return {
        label: "Dibatalkan",
        variant: "destructive" as const,
        icon: XCircle,
        color: "text-destructive",
      };
    case "returned":
      return {
        label: "Dikembalikan",
        variant: "destructive" as const,
        icon: RotateCcw,
        color: "text-destructive",
      };
    case "expired":
      return {
        label: "Kedaluwarsa",
        variant: "secondary" as const,
        icon: Timer,
        color: "text-muted-foreground",
      };
    default:
      return {
        label: status,
        variant: "outline" as const,
        icon: AlertCircle,
        color: "text-muted-foreground",
      };
  }
};

const getPaymentStatusBadge = (status: PaymentStatus) => {
  switch (status) {
    case "paid":
      return { label: "Lunas", variant: "default" as const };
    case "pending":
      return { label: "Pending", variant: "outline" as const };
    case "unpaid":
      return { label: "Belum Bayar", variant: "destructive" as const };
    case "failed":
      return { label: "Gagal", variant: "destructive" as const };
    case "refunded":
      return { label: "Refund", variant: "secondary" as const };
    default:
      return { label: status, variant: "outline" as const };
  }
};

function OrderCard({ order }: { order: OrderData }) {
  const statusConfig = getStatusConfig(order.status as OrderStatus);
  const paymentBadge = getPaymentStatusBadge(order.paymentStatus as PaymentStatus);
  const StatusIcon = statusConfig.icon;

  return (
    <article className="rounded-xl border bg-card p-4 shadow-sm transition-shadow hover:shadow-md">
      <div className="mb-3 flex items-start justify-between">
        <div>
          <p className="font-mono text-sm font-medium">{order.orderNumber}</p>
          <p className="text-muted-foreground mt-0.5 text-xs">{formatDate(order.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={paymentBadge.variant} className="text-xs">
            {paymentBadge.label}
          </Badge>
          <Badge variant={statusConfig.variant} className="gap-1 text-xs">
            <StatusIcon className={`h-3 w-3 ${statusConfig.color}`} />
            {statusConfig.label}
          </Badge>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-lg font-semibold">IDR {formatPrice(order.totalAmount)}</p>
          <p className="text-muted-foreground text-xs">
            {order.shippingMethod || "Standard Shipping"}
          </p>
        </div>
        <Button variant="ghost" size="sm" asChild>
          <Link href={`/dashboard/orders/${order.id}`}>
            Detail <ChevronRight className="ml-1 h-4 w-4" />
          </Link>
        </Button>
      </div>
      {order.trackingNumber && (
        <div className="border-border mt-3 border-t pt-3">
          <p className="text-muted-foreground text-xs">
            No. Resi:{" "}
            <span className="text-foreground font-mono font-medium">{order.trackingNumber}</span>
          </p>
        </div>
      )}
    </article>
  );
}

export function OrderHistory() {
  const [orders, setOrders] = useState<OrderData[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    getOrders().then((data) => {
      setOrders(data as unknown as OrderData[]);
      setIsLoading(false);
    });
  }, []);

  if (isLoading)
    return (
      <div className="space-y-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <OrderCardSkeleton key={i} />
        ))}
      </div>
    );

  if (orders.length === 0) return <EmptyOrders />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Riwayat Pesanan</h2>
        <p className="text-muted-foreground text-sm">{orders.length} pesanan</p>
      </div>
      <div className="space-y-3">
        {orders.map((order) => (
          <OrderCard key={order.id} order={order} />
        ))}
      </div>
    </div>
  );
}
