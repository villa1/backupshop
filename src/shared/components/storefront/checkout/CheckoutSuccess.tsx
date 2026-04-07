"use client";

import Link from "next/link";
import { Card } from "@/shared/ui/card";
import { Button } from "@/shared/ui/button";
import { Separator } from "@/shared/ui/separator";
import { CheckCircle2, Package, ArrowRight, Copy, Check, Clock } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { BANK_DETAILS, ORDER_EXPIRY_MS } from "@/shared/lib/constants/checkout";

interface CheckoutSuccessProps {
  orderNumber: string;
  orderId: string;
  paymentMethod?: string;
  orderCreatedAt?: string; // ISO string from server
  onContinueShopping: () => void;
}

export function CheckoutSuccess({
  orderNumber,
  orderId: _orderId,
  paymentMethod,
  orderCreatedAt,
  onContinueShopping,
}: CheckoutSuccessProps) {
  const [copied, setCopied] = useState(false);

  // ── Payment countdown timer ──
  const [remaining, setRemaining] = useState<number | null>(null);
  useEffect(() => {
    if (!orderCreatedAt) return;
    const createdMs = new Date(orderCreatedAt).getTime();
    const expiresMs = createdMs + ORDER_EXPIRY_MS;

    const tick = () => {
      const diff = expiresMs - Date.now();
      setRemaining(Math.max(0, diff));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [orderCreatedAt]);

  const formatCountdown = (ms: number) => {
    const totalSec = Math.floor(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const copyOrderNumber = () => {
    navigator.clipboard.writeText(orderNumber);
    setCopied(true);
    toast.success("Nomor pesanan disalin");
    setTimeout(() => setCopied(false), 2000);
  };

  const bankDetails = paymentMethod ? BANK_DETAILS[paymentMethod] : null;
  const isExpired = remaining !== null && remaining <= 0;

  return (
    <div className="mx-auto max-w-lg">
      <Card className="p-8 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100">
          <CheckCircle2 className="h-10 w-10 text-emerald-600" />
        </div>
        <h1 className="mb-2 font-serif text-2xl font-bold">Pesanan Berhasil Dibuat!</h1>
        <p className="text-muted-foreground mb-6">Terima kasih atas pesanan Anda.</p>
        <div className="bg-muted mb-6 rounded-lg p-4">
          <p className="text-muted-foreground mb-1 text-sm">Nomor Pesanan</p>
          <div className="flex items-center justify-center gap-2">
            <span className="font-mono text-lg font-bold">{orderNumber}</span>
            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={copyOrderNumber}>
              {copied ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>
        {bankDetails && (
          <div className="mb-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-left">
            <h3 className="mb-2 font-semibold text-amber-900">Instruksi Pembayaran</h3>
            {remaining !== null && !isExpired && (
              <div className="mb-3 flex items-center gap-2 rounded-md bg-amber-100 p-2 text-sm font-semibold text-amber-900">
                <Clock className="h-4 w-4" />
                <span>Batas waktu: {formatCountdown(remaining)}</span>
              </div>
            )}
            {isExpired && (
              <div className="mb-3 rounded-md bg-red-100 p-2 text-sm font-semibold text-red-700">
                ⚠️ Waktu pembayaran telah habis. Silakan buat pesanan baru.
              </div>
            )}
            <p className="mb-3 text-sm text-amber-800">
              Silakan transfer ke rekening berikut dalam waktu <strong>24 jam</strong>:
            </p>
            <div className="rounded-md border border-amber-100 bg-white p-3">
              <p className="text-lg font-bold">{bankDetails.bank}</p>
              <p className="mt-1 font-mono text-xl tracking-wider">{bankDetails.number}</p>
              <p className="text-muted-foreground text-sm">a.n. {bankDetails.holder}</p>
            </div>
          </div>
        )}
        <div className="bg-primary/5 border-primary/20 mb-6 rounded-lg border p-4 text-left">
          <div className="flex items-start gap-3">
            <Package className="text-primary mt-0.5 h-5 w-5" />
            <div className="text-sm">
              <p className="text-primary font-medium">Apa selanjutnya?</p>
              <ul className="text-muted-foreground mt-2 space-y-1">
                <li>• Lakukan transfer sesuai total pesanan</li>
                <li>• Konfirmasi pembayaran di halaman pesanan</li>
                <li>• Pesanan akan diproses setelah pembayaran terverifikasi</li>
              </ul>
            </div>
          </div>
        </div>
        <Separator className="my-6" />
        <div className="space-y-3">
          <Button asChild className="w-full">
            <Link href="/dashboard?tab=orders">
              Lihat Pesanan <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
          <Button variant="outline" className="w-full" onClick={onContinueShopping}>
            Lanjut Belanja
          </Button>
        </div>
      </Card>
    </div>
  );
}
