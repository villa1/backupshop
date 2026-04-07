"use client";

import { useState, useEffect, useRef, useActionState } from "react";
import Image from "next/image";
import { Button } from "@/shared/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/ui/card";
import {
  CreditCard,
  Upload,
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Loader2,
  ImageIcon,
} from "lucide-react";
import { toast } from "sonner";
import { submitPaymentProofAction } from "@/shared/lib/actions/payment-actions";
import { BANK_DETAILS, ORDER_EXPIRY_MS, isOrderExpired } from "@/shared/lib/constants/checkout";
import { formatPrice } from "@/shared/lib/utils/format";

// ══════════════════════════════════════
// Payment State Machine
// ══════════════════════════════════════
// This component is a PURE RENDERER of server state.
// It does NOT make decisions — it reflects the action matrix.
//
// State matrix:
// pending + !proof + !expired  → UPLOAD     (show upload CTA)
// pending + proof  + !expired  → WAITING    (show "menunggu verifikasi")
// pending + expired            → EXPIRED    (disable all)
// processing+                  → NO_PAYMENT (hide payment section)
// cancelled                    → NO_PAYMENT (hide payment section)

type PaymentState = "upload" | "waiting" | "expired" | "no_payment";

function derivePaymentState(
  status: string,
  paymentProof: string | null | undefined,
  createdAt: string
): PaymentState {
  // Expired takes priority over everything (TA directive)
  if (status === "pending" && isOrderExpired(createdAt)) return "expired";
  if (status === "pending" && !paymentProof) return "upload";
  if (status === "pending" && paymentProof) return "waiting";
  return "no_payment";
}

// ══════════════════════════════════════
// Countdown Hook (pure, no side effects beyond timer)
// ══════════════════════════════════════

function useCountdown(createdAt: string) {
  const [remaining, setRemaining] = useState(() => {
    const ms = new Date(createdAt).getTime() + ORDER_EXPIRY_MS - Date.now();
    return Math.max(0, ms);
  });

  useEffect(() => {
    if (remaining <= 0) return;
    const interval = setInterval(() => {
      const ms = new Date(createdAt).getTime() + ORDER_EXPIRY_MS - Date.now();
      setRemaining(Math.max(0, ms));
    }, 1000);
    return () => clearInterval(interval);
  }, [createdAt, remaining]);

  const hours = Math.floor(remaining / (1000 * 60 * 60));
  const minutes = Math.floor((remaining % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((remaining % (1000 * 60)) / 1000);

  return {
    remaining,
    isExpired: remaining <= 0,
    display: `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`,
  };
}

// ══════════════════════════════════════
// Props
// ══════════════════════════════════════

interface PaymentSectionProps {
  orderId: string;
  status: string;
  paymentMethod: string | null;
  paymentProof: string | null | undefined;
  totalAmount: number;
  createdAt: string;
  /** Status history for extracting rejection reasons */
  statusHistory?: { status: string; notes: string | null; createdAt: string | Date }[];
  /** Called after successful proof upload to refresh order data */
  onProofUploaded?: () => void;
}

// ══════════════════════════════════════
// Component
// ══════════════════════════════════════

export function PaymentSection({
  orderId,
  status,
  paymentMethod,
  paymentProof,
  totalAmount,
  createdAt,
  statusHistory,
  onProofUploaded,
}: PaymentSectionProps) {
  const paymentState = derivePaymentState(status, paymentProof, createdAt);

  // Don't render if no payment UI needed
  if (paymentState === "no_payment") return null;

  // Extract last rejection reason from statusHistory (if any)
  const lastRejection = statusHistory
    ?.slice()
    .reverse()
    .find((h) => h.notes?.includes("ditolak"));

  return (
    <Card className="mb-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <CreditCard className="h-5 w-5" />
          Pembayaran
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Bank Info */}
        <BankInfo paymentMethod={paymentMethod} totalAmount={totalAmount} />

        {/* Countdown */}
        {paymentState !== "expired" && <CountdownDisplay createdAt={createdAt} />}

        {/* Rejection banner — show when proof was rejected and user needs to re-upload */}
        {paymentState === "upload" && lastRejection && (
          <RejectedBanner reason={lastRejection.notes!} />
        )}

        {/* State-specific UI */}
        {paymentState === "upload" && (
          <UploadSection orderId={orderId} onSuccess={onProofUploaded} />
        )}
        {paymentState === "waiting" && <WaitingState paymentProof={paymentProof!} />}
        {paymentState === "expired" && <ExpiredState />}
      </CardContent>
    </Card>
  );
}

// ── Sub-components ──

function BankInfo({
  paymentMethod,
  totalAmount,
}: {
  paymentMethod: string | null;
  totalAmount: number;
}) {
  const bankInfo = paymentMethod ? BANK_DETAILS[paymentMethod] : null;

  if (!bankInfo) return null;

  return (
    <div className="bg-muted/50 rounded-lg p-4">
      <p className="text-muted-foreground mb-2 text-xs font-medium uppercase tracking-wider">
        Transfer ke
      </p>
      <p className="text-lg font-bold">{bankInfo.bank}</p>
      <p className="font-mono text-base font-semibold">{bankInfo.number}</p>
      <p className="text-muted-foreground text-sm">a.n. {bankInfo.holder}</p>
      <div className="border-border mt-3 border-t pt-3">
        <p className="text-muted-foreground text-xs">Total yang harus ditransfer</p>
        <p className="text-primary text-xl font-bold">IDR {formatPrice(totalAmount)}</p>
      </div>
    </div>
  );
}

function CountdownDisplay({ createdAt }: { createdAt: string }) {
  const { display, remaining } = useCountdown(createdAt);
  const isUrgent = remaining < 60 * 60 * 1000; // < 1 hour

  return (
    <div
      className={`flex items-center gap-2 rounded-lg p-3 ${isUrgent ? "bg-destructive/10 text-destructive" : "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400"}`}
    >
      <Clock className="h-4 w-4 shrink-0" />
      <div className="flex-1">
        <p className="text-xs font-medium">Batas waktu pembayaran</p>
        <p className="font-mono text-lg font-bold">{display}</p>
      </div>
    </div>
  );
}

function UploadSection({
  orderId,
  onSuccess,
}: {
  orderId: string;
  onSuccess?: () => void;
}) {
  const [isUploading, setIsUploading] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [actionState, formAction, isPending] = useActionState(submitPaymentProofAction, {
    success: false,
    error: undefined,
    data: undefined,
  });

  // Handle action result
  useEffect(() => {
    if (actionState.success) {
      toast.success("Bukti pembayaran berhasil dikirim!");
      onSuccess?.();
    } else if (actionState.error) {
      toast.error(actionState.error);
    }
  }, [actionState, onSuccess]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate client-side
    if (!file.type.startsWith("image/")) {
      toast.error("Hanya file gambar yang diperbolehkan");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Ukuran file maksimal 5MB");
      return;
    }

    setSelectedFile(file);
    // Generate preview
    const reader = new FileReader();
    reader.onload = (ev) => setPreview(ev.target?.result as string);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      toast.error("Pilih file terlebih dahulu");
      return;
    }

    setIsUploading(true);

    try {
      // Step 1: Upload file to /api/upload
      const uploadForm = new FormData();
      uploadForm.append("file", selectedFile);
      uploadForm.append("bucket", "payment-proofs");

      const uploadRes = await fetch("/api/upload", {
        method: "POST",
        body: uploadForm,
      });

      const uploadData = await uploadRes.json();
      if (!uploadData.success) {
        toast.error(uploadData.error || "Upload gagal");
        setIsUploading(false);
        return;
      }

      // Step 2: Submit proof URL via server action
      const actionForm = new FormData();
      actionForm.append("orderId", orderId);
      actionForm.append("proofUrl", uploadData.url);
      formAction(actionForm);
    } catch {
      toast.error("Terjadi kesalahan saat upload");
    } finally {
      setIsUploading(false);
    }
  };

  const isSubmitting = isUploading || isPending;

  return (
    <div className="space-y-3">
      {/* File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileSelect}
        className="hidden"
        disabled={isSubmitting}
      />

      {/* Preview or Picker */}
      {preview ? (
        <div className="relative">
          <div className="bg-muted relative aspect-video overflow-hidden rounded-lg">
            <Image src={preview} alt="Preview bukti transfer" fill className="object-contain" />
          </div>
          <Button
            variant="outline"
            size="sm"
            className="mt-2"
            onClick={() => fileInputRef.current?.click()}
            disabled={isSubmitting}
          >
            Ganti Foto
          </Button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isSubmitting}
          className="border-border hover:border-primary/50 hover:bg-muted/50 flex w-full flex-col items-center gap-2 rounded-lg border-2 border-dashed p-8 transition-colors"
        >
          <ImageIcon className="text-muted-foreground h-8 w-8" />
          <p className="text-muted-foreground text-sm font-medium">
            Klik untuk pilih foto bukti transfer
          </p>
          <p className="text-muted-foreground/70 text-xs">JPG, PNG, atau WebP — maks 5MB</p>
        </button>
      )}

      {/* Submit */}
      <Button onClick={handleSubmit} disabled={!selectedFile || isSubmitting} className="w-full">
        {isSubmitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Mengirim...
          </>
        ) : (
          <>
            <Upload className="mr-2 h-4 w-4" />
            Kirim Bukti Transfer
          </>
        )}
      </Button>
    </div>
  );
}

function WaitingState({ paymentProof }: { paymentProof: string }) {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 rounded-lg bg-blue-50 p-3 text-blue-700 dark:bg-blue-950/30 dark:text-blue-400">
        <CheckCircle2 className="h-4 w-4 shrink-0" />
        <div>
          <p className="text-sm font-medium">Bukti pembayaran sudah dikirim</p>
          <p className="text-xs opacity-80">Menunggu verifikasi admin</p>
        </div>
      </div>
      {/* Proof preview */}
      <div className="bg-muted relative aspect-video overflow-hidden rounded-lg">
        <Image src={paymentProof} alt="Bukti pembayaran" fill className="object-contain" />
      </div>
    </div>
  );
}

function ExpiredState() {
  return (
    <div className="space-y-3">
      <div className="bg-destructive/10 text-destructive flex items-center gap-2 rounded-lg p-3">
        <XCircle className="h-4 w-4 shrink-0" />
        <div>
          <p className="text-sm font-medium">Pesanan kadaluarsa</p>
          <p className="text-xs opacity-80">Batas waktu pembayaran telah habis</p>
        </div>
      </div>
      <div className="bg-muted/50 rounded-lg p-4 text-center">
        <AlertTriangle className="text-muted-foreground/50 mx-auto mb-2 h-8 w-8" />
        <p className="text-muted-foreground text-sm">
          Silakan buat pesanan baru jika ingin melanjutkan pembelian.
        </p>
      </div>
    </div>
  );
}

function RejectedBanner({ reason }: { reason: string }) {
  // Extract clean reason: "Bukti pembayaran ditolak: Foto tidak jelas (oleh admin@...)"
  // Show user the part after "ditolak: " and before " (oleh"
  const match = reason.match(/ditolak:\s*(.+?)(?:\s*\(oleh|$)/);
  const cleanReason = match?.[1]?.trim() || reason;

  return (
    <div className="bg-destructive/10 text-destructive rounded-lg p-3">
      <div className="flex items-start gap-2">
        <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          <p className="text-sm font-medium">Bukti pembayaran ditolak</p>
          <p className="text-xs opacity-80">Alasan: {cleanReason}</p>
          <p className="mt-1 text-xs font-medium">Silakan upload ulang bukti yang benar.</p>
        </div>
      </div>
    </div>
  );
}
