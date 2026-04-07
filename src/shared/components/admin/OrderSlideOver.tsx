"use client";

import Image from "next/image";
import { useState, useCallback } from "react";
import { Portal } from "@/shared/ui/portal";
import { useOverlay } from "@/shared/hooks/use-overlay";
import {
  X,
  Copy,
  Truck,
  Package,
  CheckCircle2,
  Clock,
  FileText,
  User,
  MapPin,
  CreditCard,
  XCircle,
} from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { toast } from "sonner";
import { formatRupiah } from "@/shared/lib/utils/format";
import {
  adminConfirmPaymentAction,
  adminRejectPaymentAction,
} from "@/shared/lib/actions/payment-actions";
import type { AdminOrderDetail } from "@/shared/lib/data/types/order";
import type { OrderStatus } from "@/shared/lib/constants/order-status";
import { ORDER_STATUS_CONFIG } from "@/shared/lib/constants/order-status";
import { getValidTransitions, isTerminalStatus } from "@/shared/lib/constants/order-transitions";

// Status options are now dynamic — driven by domain state machine.
// getValidTransitions(currentStatus) returns only valid next states.

const statusIcon = (status: string) => {
  switch (status) {
    case "pending":
      return <Clock className="h-4 w-4" />;
    case "processing":
      return <Package className="h-4 w-4" />;
    case "shipped":
      return <Truck className="h-4 w-4" />;
    case "delivered":
      return <CheckCircle2 className="h-4 w-4" />;
    default:
      return <Clock className="h-4 w-4" />;
  }
};

interface Props {
  order: AdminOrderDetail;
  onClose: () => void;
  onStatusChange?: (orderId: string, newStatus: OrderStatus) => void;
}

export function OrderSlideOver({ order, onClose, onStatusChange }: Props) {
  const stableClose = useCallback(() => onClose(), [onClose]);
  useOverlay(true, stableClose);

  const [resiInput, setResiInput] = useState(order.tracking?.resi || "");
  const [courierInput, setCourierInput] = useState(order.tracking?.courier || "JNE REG");
  const [showRejectForm, setShowRejectForm] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [paymentActionLoading, setPaymentActionLoading] = useState(false);

  const handleConfirmPayment = async () => {
    setPaymentActionLoading(true);
    const formData = new FormData();
    formData.append("orderId", order.id);
    const result = await adminConfirmPaymentAction({ success: false }, formData);
    setPaymentActionLoading(false);
    if (result.success) {
      toast.success("Pembayaran dikonfirmasi");
      onStatusChange?.(order.id, "processing");
    } else {
      toast.error(result.error || "Gagal mengkonfirmasi pembayaran");
    }
  };

  const handleRejectPayment = async () => {
    if (!rejectReason.trim()) {
      toast.error("Alasan wajib diisi");
      return;
    }
    setPaymentActionLoading(true);
    const formData = new FormData();
    formData.append("orderId", order.id);
    formData.append("reason", rejectReason);
    const result = await adminRejectPaymentAction({ success: false }, formData);
    setPaymentActionLoading(false);
    if (result.success) {
      toast.success("Bukti pembayaran ditolak");
      setShowRejectForm(false);
      setRejectReason("");
    } else {
      toast.error(result.error || "Gagal menolak pembayaran");
    }
  };

  const handleStatusChange = (val: string) => {
    onStatusChange?.(order.id, val as OrderStatus);
    toast.success(
      `Status pesanan ${order.id} diubah ke ${ORDER_STATUS_CONFIG[val as OrderStatus]?.label ?? val}`
    );
  };

  const handleSaveResi = () => {
    if (!resiInput.trim()) {
      toast.error("Masukkan nomor resi");
      return;
    }
    toast.success(`Resi ${resiInput} berhasil disimpan untuk ${order.id}`);
  };

  return (
    <Portal>
      <div
        className="fixed top-0 left-0 z-[100] flex w-screen justify-end"
        style={{ height: "100dvh" }}
      >
        <div className="absolute inset-0 bg-black/50" onClick={onClose} />
        <div
          className="bg-background animate-in slide-in-from-right relative w-full max-w-lg overflow-y-auto shadow-2xl duration-300"
          style={{ height: "100%" }}
        >
          {/* Header */}
          <div className="bg-background sticky top-0 z-10 flex items-center justify-between border-b px-5 py-4">
            <div>
              <h2 className="text-lg font-bold">{order.id}</h2>
              <p className="text-muted-foreground text-xs">
                {new Date(order.date).toLocaleDateString("id-ID", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="space-y-6 p-5">
            {/* Status Change — domain-driven transitions only */}
            <div className="space-y-2">
              <Label className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                Update Status
              </Label>
              {isTerminalStatus(order.status as OrderStatus) ? (
                <div className="bg-muted/50 flex items-center gap-2 rounded-lg px-3 py-2 text-sm">
                  <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${ORDER_STATUS_CONFIG[order.status as OrderStatus].class}`}>
                    {ORDER_STATUS_CONFIG[order.status as OrderStatus].label}
                  </span>
                  <span className="text-muted-foreground text-xs">— Status Final</span>
                </div>
              ) : (
                <Select value={order.status} onValueChange={handleStatusChange}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {/* Current status shown as disabled option for context */}
                    <SelectItem value={order.status} disabled>
                      {ORDER_STATUS_CONFIG[order.status as OrderStatus]?.label ?? order.status} (saat ini)
                    </SelectItem>
                    {/* Only valid next transitions are shown */}
                    {getValidTransitions(order.status as OrderStatus).map((s) => (
                      <SelectItem key={s} value={s}>
                        {ORDER_STATUS_CONFIG[s].label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>

            {/* Customer Info */}
            <div className="space-y-2">
              <Label className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase">
                <User className="h-3.5 w-3.5" /> Pelanggan
              </Label>
              <div className="bg-muted/50 space-y-1 rounded-lg p-3 text-sm">
                <p className="font-semibold">{order.customer}</p>
                <p className="text-muted-foreground">{order.email}</p>
                <p className="text-muted-foreground">{order.phone}</p>
              </div>
            </div>

            {/* Address */}
            <div className="space-y-2">
              <Label className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase">
                <MapPin className="h-3.5 w-3.5" /> Alamat Pengiriman
              </Label>
              <div className="bg-muted/50 rounded-lg p-3 text-sm">
                <p className="font-medium">{order.address.recipient}</p>
                <p className="text-muted-foreground">{order.address.address}</p>
                <p className="text-muted-foreground">
                  {order.address.city}, {order.address.province} {order.address.postal}
                </p>
              </div>
            </div>

            {/* Items */}
            <div className="space-y-2">
              <Label className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase">
                <Package className="h-3.5 w-3.5" /> Item Pesanan
              </Label>
              <div className="space-y-2">
                {order.items.map((item, i) => (
                  <div key={i} className="bg-muted/50 flex items-center gap-3 rounded-lg p-3">
                    <div className="bg-muted flex h-10 w-10 shrink-0 items-center justify-center rounded">
                      <Package className="text-muted-foreground h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{item.name}</p>
                      <p className="text-muted-foreground text-xs">
                        {item.sku} · x{item.qty}
                      </p>
                    </div>
                    <p className="text-sm font-semibold">{formatRupiah(item.price * item.qty)}</p>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="space-y-1.5 border-t pt-3 text-sm">
                <div className="text-muted-foreground flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatRupiah(order.subtotal)}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Diskon</span>
                    <span>-{formatRupiah(order.discount)}</span>
                  </div>
                )}
                <div className="text-muted-foreground flex justify-between">
                  <span>Ongkir</span>
                  <span>
                    {order.shippingCost === 0 ? "Gratis" : formatRupiah(order.shippingCost)}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-1 text-base font-bold">
                  <span>Total</span>
                  <span>{formatRupiah(order.total)}</span>
                </div>
              </div>
            </div>

            {/* Payment */}
            <div className="space-y-2">
              <Label className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase">
                <CreditCard className="h-3.5 w-3.5" /> Pembayaran
              </Label>
              <div className="bg-muted/50 space-y-3 rounded-lg p-3 text-sm">
                <p className="font-medium">{order.paymentMethod}</p>

                {/* Payment proof image */}
                {order.paymentProof && (
                  <div className="space-y-2">
                    <p className="flex items-center gap-1 text-xs text-emerald-600">
                      <CheckCircle2 className="h-3 w-3" /> Bukti bayar diterima
                    </p>
                    <div className="border-border relative aspect-[3/4] w-full max-w-[200px] overflow-hidden rounded-lg border">
                      <Image
                        src={order.paymentProof}
                        alt="Bukti pembayaran"
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  </div>
                )}

                {/* Waiting for proof */}
                {!order.paymentProof && order.status === "pending" && (
                  <p className="flex items-center gap-1 text-xs text-amber-600">
                    <Clock className="h-3 w-3" /> Menunggu bukti bayar
                  </p>
                )}

                {/* Confirm / Reject buttons — only for pending orders WITH proof */}
                {order.paymentProof && order.status === "pending" && (
                  <div className="border-border space-y-2 border-t pt-2">
                    {!showRejectForm ? (
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          className="flex-1"
                          onClick={handleConfirmPayment}
                          disabled={paymentActionLoading}
                        >
                          <CheckCircle2 className="mr-1 h-4 w-4" />
                          Konfirmasi Bayar
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          className="flex-1"
                          onClick={() => setShowRejectForm(true)}
                          disabled={paymentActionLoading}
                        >
                          <XCircle className="mr-1 h-4 w-4" />
                          Tolak
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <Textarea
                          placeholder="Alasan penolakan (wajib)..."
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          rows={2}
                          className="text-sm"
                        />
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="destructive"
                            className="flex-1"
                            onClick={handleRejectPayment}
                            disabled={paymentActionLoading || !rejectReason.trim()}
                          >
                            Kirim Penolakan
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setShowRejectForm(false);
                              setRejectReason("");
                            }}
                          >
                            Batal
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Tracking / Resi Input */}
            <div className="space-y-2">
              <Label className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase">
                <Truck className="h-3.5 w-3.5" /> Pengiriman
              </Label>
              <div className="space-y-2">
                <Input
                  placeholder="Kurir (JNE REG, SiCepat, dll)"
                  value={courierInput}
                  onChange={(e) => setCourierInput(e.target.value)}
                />
                <div className="flex gap-2">
                  <Input
                    placeholder="Nomor Resi"
                    value={resiInput}
                    onChange={(e) => setResiInput(e.target.value)}
                    className="flex-1"
                  />
                  {resiInput && (
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => {
                        navigator.clipboard.writeText(resiInput);
                        toast.success("Resi disalin!");
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                  )}
                </div>
                <Button size="sm" onClick={handleSaveResi} className="w-full">
                  Simpan Resi & Kirim
                </Button>
              </div>
            </div>

            {/* Notes */}
            {order.notes && (
              <div className="space-y-2">
                <Label className="text-muted-foreground flex items-center gap-1.5 text-xs font-semibold tracking-wider uppercase">
                  <FileText className="h-3.5 w-3.5" /> Catatan Pembeli
                </Label>
                <div className="rounded-lg border border-amber-100 bg-amber-50 p-3 text-sm text-amber-800">
                  {order.notes}
                </div>
              </div>
            )}

            {/* Timeline */}
            <div className="space-y-2">
              <Label className="text-muted-foreground text-xs font-semibold tracking-wider uppercase">
                Riwayat Status
              </Label>
              <div className="space-y-0">
                {order.timeline.map((t, i) => (
                  <div key={i} className="flex gap-3 pb-4 last:pb-0">
                    <div className="flex flex-col items-center">
                      <div className="bg-primary/10 text-primary flex h-8 w-8 items-center justify-center rounded-full">
                        {statusIcon(t.status)}
                      </div>
                      {i < order.timeline.length - 1 && (
                        <div className="bg-border mt-1 w-px flex-1" />
                      )}
                    </div>
                    <div className="pt-1">
                      <p className="text-sm font-medium">{t.note}</p>
                      <p className="text-muted-foreground text-xs">{t.date}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Print */}
            <Button
              variant="outline"
              className="w-full cursor-not-allowed opacity-50"
              disabled
              title="Fitur cetak invoice segera hadir"
            >
              <FileText className="mr-2 h-4 w-4" /> Cetak Invoice
            </Button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
