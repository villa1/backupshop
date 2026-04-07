"use client";

import { useState, useEffect, useCallback } from "react";
import { Portal } from "@/shared/ui/portal";
import { useOverlay } from "@/shared/hooks/use-overlay";
import { Plus, X, Ticket, Percent, Tag, Truck, ToggleLeft, ToggleRight, Save, Trash2 } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { toast } from "sonner";
import { formatRupiah } from "@/shared/lib/utils/format";
import { fetchCoupons, toggleCouponActive } from "@/shared/lib/actions/admin-actions";
import {
  createCouponAction,
  updateCouponAction,
  deleteCouponAction,
} from "@/shared/lib/actions/coupon-admin-actions";
import type { AdminCoupon } from "@/shared/lib/data/types/coupon";

const typeLabel: Record<AdminCoupon["type"], { label: string; icon: typeof Percent }> = {
  percentage: { label: "Persentase", icon: Percent },
  fixed: { label: "Nominal", icon: Tag },
  free_shipping: { label: "Gratis Ongkir", icon: Truck },
};

export function CouponManager() {
  const [coupons, setCoupons] = useState<AdminCoupon[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);

  const loadCoupons = useCallback(async () => {
    try {
      const data = await fetchCoupons();
      setCoupons(data);
    } catch {
      toast.error("Gagal memuat data kupon");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCoupons();
  }, [loadCoupons]);

  const handleToggleActive = async (id: string) => {
    const result = await toggleCouponActive(id);
    if (result.success) {
      setCoupons((prev) => prev.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c)));
      toast.success("Status kupon diubah");
    } else {
      toast.error(result.error || "Gagal mengubah status kupon");
    }
  };

  const handleEdit = (coupon: AdminCoupon) => {
    setEditId(coupon.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`Hapus kupon "${code}"? Aksi ini tidak dapat dibatalkan.`)) return;

    setIsMutating(true);
    const result = await deleteCouponAction(id);
    setIsMutating(false);

    if (result.success) {
      toast.success(`Kupon "${code}" berhasil dihapus`);
      loadCoupons(); // Re-fetch from server — single source of truth
    } else {
      toast.error(result.error || "Gagal menghapus kupon");
    }
  };

  const handleSave = async (data: Omit<AdminCoupon, "id" | "usageCount" | "isActive">) => {
    setIsMutating(true);

    if (editId) {
      // UPDATE — call server action, re-fetch on success
      const result = await updateCouponAction({ id: editId, ...data });
      setIsMutating(false);

      if (result.success) {
        toast.success("Kupon berhasil diupdate");
        setShowForm(false);
        setEditId(null);
        loadCoupons();
      } else {
        toast.error(result.error || "Gagal mengupdate kupon");
      }
    } else {
      // CREATE — call server action, re-fetch on success
      const result = await createCouponAction(data);
      setIsMutating(false);

      if (result.success) {
        toast.success("Kupon berhasil dibuat");
        setShowForm(false);
        loadCoupons();
      } else {
        toast.error(result.error || "Gagal membuat kupon");
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <span className="material-symbols-outlined text-brand-dark/30 animate-spin">
          progress_activity
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-muted-foreground text-xs">{coupons.length} kupon</p>
        <Button
          size="sm"
          onClick={() => {
            setEditId(null);
            setShowForm(true);
          }}
        >
          <Plus className="mr-1.5 h-4 w-4" /> Buat Kupon
        </Button>
      </div>

      {/* Coupon Table */}
      <div className="bg-background overflow-hidden rounded-xl border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold">
                  Kode
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold">
                  Tipe
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold">
                  Nilai
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold">
                  Min. Order
                </th>
                <th className="text-muted-foreground px-4 py-3 text-center text-xs font-semibold">
                  Penggunaan
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold">
                  Kadaluarsa
                </th>
                <th className="text-muted-foreground px-4 py-3 text-center text-xs font-semibold">
                  Status
                </th>
                <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => {
                const expired = new Date(c.expiresAt) < new Date();
                const TypeIcon = typeLabel[c.type].icon;
                return (
                  <tr key={c.id} className="hover:bg-muted/20 border-t">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Ticket className="text-muted-foreground h-4 w-4" />
                        <span className="font-mono text-xs font-semibold">{c.code}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-flex items-center gap-1 text-xs">
                        <TypeIcon className="h-3 w-3" />
                        {typeLabel[c.type].label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs font-semibold">
                      {c.type === "percentage"
                        ? `${c.value}%`
                        : c.type === "fixed"
                          ? formatRupiah(c.value)
                          : "—"}
                    </td>
                    <td className="px-4 py-3 text-xs">{formatRupiah(c.minOrder)}</td>
                    <td className="px-4 py-3 text-center text-xs">
                      <span
                        className={
                          c.usageLimit > 0 && c.usageCount >= c.usageLimit
                            ? "text-destructive font-semibold"
                            : ""
                        }
                      >
                        {c.usageCount}/{c.usageLimit === 0 ? "∞" : c.usageLimit}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className={expired ? "text-destructive" : "text-muted-foreground"}>
                        {new Date(c.expiresAt).toLocaleDateString("id-ID")}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-center">
                      <button onClick={() => handleToggleActive(c.id)}>
                        {c.isActive ? (
                          <ToggleRight className="h-6 w-6 text-emerald-500" />
                        ) : (
                          <ToggleLeft className="text-muted-foreground h-6 w-6" />
                        )}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button variant="ghost" size="xs" onClick={() => handleEdit(c)}>
                          Edit
                        </Button>
                        <Button
                          variant="ghost"
                          size="xs"
                          className="text-destructive hover:text-destructive"
                          onClick={() => handleDelete(c.id, c.code)}
                          disabled={isMutating}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {coupons.length === 0 && (
                <tr>
                  <td colSpan={8} className="text-muted-foreground px-4 py-12 text-center text-sm">
                    Belum ada kupon. Klik &quot;Buat Kupon&quot; untuk membuat kupon baru.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Form Modal */}
      {showForm && (
        <CouponForm
          coupon={editId ? coupons.find((c) => c.id === editId) : undefined}
          onClose={() => {
            setShowForm(false);
            setEditId(null);
          }}
          onSave={handleSave}
          isMutating={isMutating}
        />
      )}
    </div>
  );
}

function CouponForm({
  coupon,
  onClose,
  onSave,
  isMutating,
}: {
  coupon?: AdminCoupon;
  onClose: () => void;
  onSave: (data: Omit<AdminCoupon, "id" | "usageCount" | "isActive">) => void;
  isMutating: boolean;
}) {
  const stableClose = useCallback(() => onClose(), [onClose]);
  useOverlay(true, stableClose);

  const [code, setCode] = useState(coupon?.code || "");
  const [type, setType] = useState<AdminCoupon["type"]>(coupon?.type || "percentage");
  const [value, setValue] = useState(coupon?.value || 0);
  const [minOrder, setMinOrder] = useState(coupon?.minOrder || 0);
  const [maxDiscount, setMaxDiscount] = useState(coupon?.maxDiscount || 0);
  const [usageLimit, setUsageLimit] = useState(coupon?.usageLimit || 50);
  const [expiresAt, setExpiresAt] = useState(
    coupon?.expiresAt
      ? new Date(coupon.expiresAt).toISOString().split("T")[0]
      : new Date(Date.now() + 90 * 24 * 60 * 60 * 1000).toISOString().split("T")[0] // default: 90 days from now
  );

  const handleSave = () => {
    if (!code.trim()) {
      toast.error("Kode kupon wajib diisi");
      return;
    }
    onSave({
      code: code.toUpperCase(),
      type,
      value,
      minOrder,
      maxDiscount: maxDiscount || null,
      usageLimit,
      expiresAt,
    });
    // toast handled by parent after server action response
  };

  return (
    <Portal>
      <div
        className="fixed top-0 left-0 z-[100] flex w-screen items-center justify-center p-4"
        style={{ height: "100dvh" }}
      >
        <div className="absolute inset-0 bg-black/50" onClick={onClose} />
        <div className="bg-background relative max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-xl shadow-2xl">
          <div className="flex items-center justify-between border-b px-5 py-4">
            <h3 className="font-bold">{coupon ? "Edit Kupon" : "Buat Kupon Baru"}</h3>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
          <div className="space-y-4 p-5">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Kode Kupon</Label>
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="WELCOME10"
                className="font-mono"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Tipe</Label>
                <Select value={type} onValueChange={(v) => setType(v as AdminCoupon["type"])}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="percentage">Persentase (%)</SelectItem>
                    <SelectItem value="fixed">Nominal (Rp)</SelectItem>
                    <SelectItem value="free_shipping">Gratis Ongkir</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">
                  {type === "percentage" ? "Diskon (%)" : "Nilai (Rp)"}
                </Label>
                <Input
                  type="number"
                  value={value || ""}
                  onChange={(e) => setValue(Number(e.target.value))}
                  disabled={type === "free_shipping"}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Min. Order (Rp)</Label>
                <Input
                  type="number"
                  value={minOrder || ""}
                  onChange={(e) => setMinOrder(Number(e.target.value))}
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Max Diskon (Rp)</Label>
                <Input
                  type="number"
                  value={maxDiscount || ""}
                  onChange={(e) => setMaxDiscount(Number(e.target.value))}
                  disabled={type !== "percentage"}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Batas Penggunaan</Label>
                <Input
                  type="number"
                  value={usageLimit}
                  onChange={(e) => setUsageLimit(Number(e.target.value))}
                />
                <p className="text-muted-foreground text-2xs">0 = tanpa batas</p>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold">Kadaluarsa</Label>
                <Input
                  type="date"
                  value={expiresAt}
                  onChange={(e) => setExpiresAt(e.target.value)}
                />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={onClose} disabled={isMutating}>
                Batal
              </Button>
              <Button className="flex-1" onClick={handleSave} disabled={isMutating}>
                {isMutating ? (
                  <span className="material-symbols-outlined mr-2 h-4 w-4 animate-spin text-sm">
                    progress_activity
                  </span>
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                {isMutating ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
}
