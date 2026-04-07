"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import { Separator } from "@/shared/ui/separator";
import {
  ArrowLeft,
  Package,
  MapPin,
  Truck,
  CreditCard,
  Clock,
  CheckCircle2,
  XCircle,
  RotateCcw,
  AlertCircle,
  Copy,
  Check,
  Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { getOrderDetail } from "@/shared/lib/actions/order-actions";
import { formatPrice } from "@/shared/lib/utils/format";
import { PaymentSection } from "./PaymentSection";
import { Skeleton } from "@/shared/ui/skeleton";
import type { OrderStatus } from "@/shared/lib/data/types/ecommerce";

interface OrderDetailData {
  id: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  paymentMethod: string | null;
  paymentProof: string | null;
  shippingMethod: string | null;
  trackingNumber: string | null;
  subtotal: number;
  shippingCost: number;
  discount: number;
  totalAmount: number;
  createdAt: Date;
  address: {
    label: string;
    recipientName: string;
    phone: string;
    addressLine1: string;
    addressLine2: string | null;
    city: string;
    province: string;
    postalCode: string;
  } | null;
  items: {
    id: string;
    plantId: string | null;
    plantName: string;
    plantImage: string | null;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
  statusHistory: { id: string; status: string; notes: string | null; createdAt: Date }[];
}

const formatDate = (date: Date) =>
  new Date(date).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const statusSteps: OrderStatus[] = [
  "pending",
  "paid",
  "processing",
  "shipped",
  "delivered",
  "completed",
];

const getStatusConfig = (status: OrderStatus) => {
  const map: Record<OrderStatus, { label: string; color: string; icon: typeof Clock }> = {
    pending: { label: "Menunggu Pembayaran", color: "text-amber-500", icon: Clock },
    paid: { label: "Dibayar", color: "text-blue-500", icon: CreditCard },
    processing: { label: "Diproses", color: "text-blue-500", icon: Package },
    shipped: { label: "Dikirim", color: "text-indigo-500", icon: Truck },
    delivered: { label: "Terkirim", color: "text-emerald-500", icon: CheckCircle2 },
    completed: { label: "Selesai", color: "text-emerald-500", icon: CheckCircle2 },
    cancelled: { label: "Dibatalkan", color: "text-destructive", icon: XCircle },
    returned: { label: "Dikembalikan", color: "text-destructive", icon: RotateCcw },
    expired: { label: "Kadaluarsa", color: "text-destructive", icon: AlertCircle },
  };
  return map[status] || { label: status, color: "text-muted-foreground", icon: AlertCircle };
};

interface OrderDetailContentProps {
  orderId: string;
}

const OrderDetailContent = ({ orderId }: OrderDetailContentProps) => {
  const router = useRouter();
  const [copiedTracking, setCopiedTracking] = useState(false);
  const [order, setOrder] = useState<OrderDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadOrder = () => {
    setIsLoading(true);
    getOrderDetail(orderId).then((data) => {
      setOrder(data as unknown as OrderDetailData | null);
      setIsLoading(false);
    });
  };

  useEffect(() => {
    loadOrder();
  }, [orderId]);

  const copyTracking = () => {
    if (order?.trackingNumber) {
      navigator.clipboard.writeText(order.trackingNumber);
      setCopiedTracking(true);
      toast.success("Nomor resi disalin");
      setTimeout(() => setCopiedTracking(false), 2000);
    }
  };

  if (isLoading)
    return (
      <div className="mx-auto max-w-[1000px] px-4 py-6">
        {/* Header skeleton */}
        <div className="mt-4 mb-6 flex items-center gap-4">
          <Skeleton className="h-10 w-10 rounded-md" />
          <div className="space-y-2">
            <Skeleton className="h-6 w-48" />
            <Skeleton className="h-4 w-32" />
          </div>
        </div>
        {/* Status timeline skeleton */}
        <div className="border-border bg-card mb-6 rounded-xl border p-6">
          <div className="flex items-center justify-between">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <Skeleton className="h-10 w-10 rounded-full" />
                <Skeleton className="h-3 w-16" />
              </div>
            ))}
          </div>
        </div>
        {/* Content grid skeleton */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2">
            <div className="border-border bg-card space-y-4 rounded-xl border p-6">
              <Skeleton className="h-5 w-40" />
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex gap-4 py-3">
                  <Skeleton className="h-16 w-16 rounded-lg" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-3 w-1/2" />
                  </div>
                  <Skeleton className="h-5 w-24" />
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-6">
            <div className="border-border bg-card space-y-3 rounded-xl border p-6">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </div>
        </div>
      </div>
    );

  if (!order) {
    return (
      <div className="py-12 text-center">
        <Package className="text-muted-foreground/30 mx-auto mb-4 h-16 w-16" />
        <h2 className="mb-2 text-lg font-semibold">Pesanan tidak ditemukan</h2>
        <Button variant="outline" asChild>
          <Link href="/dashboard?tab=orders">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Kembali ke Pesanan
          </Link>
        </Button>
      </div>
    );
  }

  const statusConfig = getStatusConfig(order.status as OrderStatus);
  const isCancelled = order.status === "cancelled" || order.status === "returned";
  const currentStepIndex = statusSteps.indexOf(order.status as OrderStatus);
  const items = order.items;
  const history = order.statusHistory;

  return (
    <div className="mx-auto max-w-[1000px] px-4 py-6">
      <div className="mt-4 mb-6 flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => router.push("/dashboard?tab=orders")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="flex items-center gap-3 font-serif text-xl font-bold md:text-2xl">
            {order.orderNumber}
          </h1>
          <p className="text-muted-foreground text-sm">{formatDate(order.createdAt)}</p>
        </div>
      </div>

      {!isCancelled && (
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex items-center justify-between overflow-x-auto pb-2">
              {statusSteps.slice(0, -1).map((step, i) => {
                const config = getStatusConfig(step);
                const Icon = config.icon;
                const isActive = i <= currentStepIndex;
                const isCurrent = step === order.status;
                return (
                  <div key={step} className="flex flex-1 items-center last:flex-none">
                    <div className="flex min-w-[60px] flex-col items-center">
                      <div
                        className={`flex h-10 w-10 items-center justify-center rounded-full border-2 transition-all ${isCurrent ? "border-primary bg-primary text-primary-foreground" : isActive ? "border-primary bg-primary/10 text-primary" : "border-muted text-muted-foreground"}`}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <span
                        className={`mt-2 text-center text-xs whitespace-nowrap ${isCurrent ? "text-primary font-semibold" : "text-muted-foreground"}`}
                      >
                        {config.label}
                      </span>
                    </div>
                    {i < statusSteps.length - 2 && (
                      <div
                        className={`mx-2 h-0.5 flex-1 ${i < currentStepIndex ? "bg-primary" : "bg-muted"}`}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {isCancelled && (
        <Card className="border-destructive/30 bg-destructive/5 mb-6">
          <CardContent className="flex items-center gap-3 p-4">
            <statusConfig.icon className={`h-6 w-6 ${statusConfig.color}`} />
            <div>
              <p className="font-semibold">{statusConfig.label}</p>
              <p className="text-muted-foreground text-sm">Pesanan ini telah dibatalkan</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment Section — renders based on state machine */}
      <PaymentSection
        orderId={order.id}
        status={order.status}
        paymentMethod={order.paymentMethod}
        paymentProof={order.paymentProof}
        totalAmount={order.totalAmount}
        createdAt={String(order.createdAt)}
        statusHistory={order.statusHistory}
        onProofUploaded={loadOrder}
      />

      {order.trackingNumber && (
        <Card className="border-primary/30 bg-primary/5 mb-6">
          <CardContent className="flex items-center justify-between p-4">
            <div className="flex items-center gap-3">
              <Truck className="text-primary h-5 w-5" />
              <div>
                <p className="text-muted-foreground text-sm">No. Resi</p>
                <p className="font-mono font-bold">{order.trackingNumber}</p>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={copyTracking}>
              {copiedTracking ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Package className="h-5 w-5" />
                Item Pesanan ({items.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="border-border flex gap-4 border-b py-3 last:border-0"
                  >
                    <div className="bg-muted h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg">
                      {item.plantImage ? (
                        <Image
                          src={item.plantImage}
                          alt={item.plantName}
                          width={64}
                          height={64}
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center">
                          <Package className="text-muted-foreground/50 h-6 w-6" />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      {item.plantId ? (
                        <Link
                          href={`/product/${item.plantId}`}
                          className="hover:text-primary font-medium"
                        >
                          {item.plantName}
                        </Link>
                      ) : (
                        <p className="font-medium">{item.plantName}</p>
                      )}
                      <p className="text-muted-foreground text-sm">
                        {item.quantity}x @ IDR {formatPrice(item.unitPrice)}
                      </p>
                    </div>
                    <p className="font-semibold">IDR {formatPrice(item.subtotal)}</p>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>IDR {formatPrice(order.subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Ongkos Kirim</span>
                  <span>IDR {formatPrice(order.shippingCost)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Diskon</span>
                    <span>-IDR {formatPrice(order.discount)}</span>
                  </div>
                )}
                <Separator />
                <div className="flex justify-between text-lg font-semibold">
                  <span>Total</span>
                  <span className="text-primary">IDR {formatPrice(order.totalAmount)}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          {order.address && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <MapPin className="h-5 w-5" />
                  Alamat Pengiriman
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-1 text-sm">
                  <p className="font-medium">{order.address.label}</p>
                  <p>
                    {order.address.recipientName} • {order.address.phone}
                  </p>
                  <p className="text-muted-foreground">
                    {order.address.addressLine1}
                    {order.address.addressLine2 && `, ${order.address.addressLine2}`}
                  </p>
                  <p className="text-muted-foreground">
                    {order.address.city}, {order.address.province} {order.address.postalCode}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Clock className="h-5 w-5" />
                Riwayat Pesanan
              </CardTitle>
            </CardHeader>
            <CardContent>
              {history.length === 0 ? (
                <p className="text-muted-foreground py-4 text-center text-sm">Belum ada riwayat</p>
              ) : (
                <div className="space-y-0">
                  {history.map((entry, i) => {
                    const entryConfig = getStatusConfig(entry.status as OrderStatus);
                    const EntryIcon = entryConfig.icon;
                    const isLatest = i === history.length - 1;
                    return (
                      <div key={entry.id} className="relative flex gap-3 text-sm">
                        <div className="flex flex-col items-center">
                          <div
                            className={`flex h-8 w-8 items-center justify-center rounded-full border-2 ${isLatest ? "border-primary bg-primary text-primary-foreground" : "border-muted bg-muted/50 text-muted-foreground"}`}
                          >
                            <EntryIcon className="h-4 w-4" />
                          </div>
                          {i < history.length - 1 && (
                            <div className="bg-border min-h-[24px] w-px flex-1" />
                          )}
                        </div>
                        <div className="pt-1 pb-5">
                          <p className={`font-medium ${isLatest ? "text-primary" : ""}`}>
                            {entryConfig.label}
                          </p>
                          {entry.notes && (
                            <p className="text-muted-foreground mt-0.5 text-xs">{entry.notes}</p>
                          )}
                          <p className="text-muted-foreground mt-1 text-xs">
                            {formatDate(entry.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailContent;
