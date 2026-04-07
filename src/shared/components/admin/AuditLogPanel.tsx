"use client";

import { useCallback } from "react";
import { fetchRecentAuditLog } from "@/shared/lib/actions/article-admin-actions";
import { useSafeDataLoaderWithVisibility } from "@/shared/hooks/use-safe-data-loader";
import { Button } from "@/shared/ui/button";

// ══════════════════════════════════════════════════════════════
// Audit Log Panel — Phase 5
// ══════════════════════════════════════════════════════════════

type AuditEntry = {
    id: string;
    action: string;
    targetType: string;
    targetId: string;
    actorId: string;
    actorRole: string;
    metadata: Record<string, unknown> | null;
    createdAt: string;
};

const ACTION_CONFIG: Record<string, { label: string; icon: string; color: string }> = {
    // ── Article ──
    "article.create": { label: "Artikel dibuat", icon: "add_circle", color: "text-blue-600 bg-blue-50" },
    "article.update": { label: "Artikel diupdate", icon: "edit", color: "text-amber-600 bg-amber-50" },
    "article.publish": { label: "Artikel dipublish", icon: "publish", color: "text-emerald-600 bg-emerald-50" },
    "article.unpublish": { label: "Artikel di-unpublish", icon: "unpublished", color: "text-gray-600 bg-gray-50" },
    "article.delete": { label: "Artikel dihapus", icon: "delete", color: "text-red-600 bg-red-50" },
    "article.bulk_publish": { label: "Bulk publish", icon: "publish", color: "text-emerald-600 bg-emerald-50" },
    "article.bulk_unpublish": { label: "Bulk unpublish", icon: "unpublished", color: "text-gray-600 bg-gray-50" },
    // ── Order ──
    "order.status_change": { label: "Status pesanan diubah", icon: "swap_horiz", color: "text-indigo-600 bg-indigo-50" },
    "order.cancel": { label: "Pesanan dibatalkan", icon: "cancel", color: "text-red-600 bg-red-50" },
    // ── Coupon ──
    "coupon.create": { label: "Kupon dibuat", icon: "confirmation_number", color: "text-blue-600 bg-blue-50" },
    "coupon.update": { label: "Kupon diupdate", icon: "edit", color: "text-amber-600 bg-amber-50" },
    "coupon.delete": { label: "Kupon dihapus", icon: "delete", color: "text-red-600 bg-red-50" },
    "coupon.toggle": { label: "Status kupon diubah", icon: "toggle_on", color: "text-teal-600 bg-teal-50" },
    // ── Settings ──
    "settings.update": { label: "Pengaturan diubah", icon: "settings", color: "text-purple-600 bg-purple-50" },
    // ── Payment ──
    "payment.confirm": { label: "Pembayaran dikonfirmasi", icon: "check_circle", color: "text-emerald-600 bg-emerald-50" },
    "payment.reject": { label: "Pembayaran ditolak", icon: "cancel", color: "text-red-600 bg-red-50" },
    // ── Review ──
    "review.verify": { label: "Ulasan diverifikasi", icon: "verified", color: "text-teal-600 bg-teal-50" },
    "review.delete": { label: "Ulasan dihapus", icon: "delete", color: "text-red-600 bg-red-50" },
    // ── Product ──
    "product.create": { label: "Produk dibuat", icon: "add_circle", color: "text-blue-600 bg-blue-50" },
    "product.update": { label: "Produk diupdate", icon: "edit", color: "text-amber-600 bg-amber-50" },
    "product.delete": { label: "Produk dihapus", icon: "delete", color: "text-red-600 bg-red-50" },
    "product.stock_update": { label: "Stok diubah", icon: "inventory", color: "text-amber-600 bg-amber-50" },
};

function getActionConfig(action: string) {
    return ACTION_CONFIG[action] ?? { label: action, icon: "info", color: "text-brand-dark/50 bg-brand-surface" };
}

type Props = {
    isVisible: boolean;
};

export function AuditLogPanel({ isVisible }: Props) {
    const fetcher = useCallback(() => fetchRecentAuditLog(50), []);
    const { data: entries, isLoading, error, reload } = useSafeDataLoaderWithVisibility(
        fetcher,
        isVisible,
        { staleTime: 60_000 },
    );

    const auditList = (entries ?? []) as AuditEntry[];

    if (isLoading) {
        return (
            <div className="flex min-h-[40vh] items-center justify-center">
                <span className="material-symbols-outlined text-brand-dark/20 animate-spin text-2xl">progress_activity</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3">
                <span className="material-symbols-outlined text-red-400 text-2xl">error</span>
                <p className="text-brand-dark/50 text-sm">Gagal memuat audit log</p>
                <Button variant="outline" size="sm" onClick={reload}>Coba Lagi</Button>
            </div>
        );
    }

    if (auditList.length === 0) {
        return (
            <div className="flex min-h-[30vh] flex-col items-center justify-center gap-2">
                <span className="material-symbols-outlined text-brand-dark/20 text-3xl">history</span>
                <p className="text-brand-dark/40 text-sm">Belum ada aktivitas admin</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <p className="text-brand-dark/50 text-xs">{auditList.length} entri terbaru</p>
                <button onClick={reload} className="text-brand-accent text-xs font-semibold hover:underline">
                    Refresh
                </button>
            </div>

            <div className="border-brand-border rounded-xl border bg-white">
                <div className="divide-brand-border/30 divide-y">
                    {auditList.map((entry) => {
                        const cfg = getActionConfig(entry.action);
                        const meta = entry.metadata;
                        const title = (meta?.articleTitle as string) ?? (meta?.articleSlug as string) ?? entry.targetId;
                        const changedFields = meta?.changedFields as string[] | undefined;
                        const count = meta?.count as number | undefined;

                        return (
                            <div key={entry.id} className="flex items-start gap-3 px-5 py-3.5">
                                {/* Icon */}
                                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${cfg.color}`}>
                                    <span className="material-symbols-outlined text-sm">{cfg.icon}</span>
                                </div>

                                {/* Content */}
                                <div className="min-w-0 flex-1">
                                    <p className="text-brand-dark text-xs font-semibold">
                                        {cfg.label}
                                    </p>
                                    <p className="text-brand-dark/60 mt-0.5 truncate text-2xs">
                                        {title}
                                        {count && count > 1 && ` (+${count - 1} lainnya)`}
                                    </p>
                                    {changedFields && changedFields.length > 0 && (
                                        <p className="text-brand-dark/40 mt-0.5 text-2xs">
                                            Fields: {changedFields.join(", ")}
                                        </p>
                                    )}
                                </div>

                                {/* Meta */}
                                <div className="shrink-0 text-right">
                                    <p className="text-brand-dark/40 text-2xs">
                                        {new Date(entry.createdAt).toLocaleDateString("id-ID", {
                                            day: "numeric",
                                            month: "short",
                                            hour: "2-digit",
                                            minute: "2-digit",
                                        })}
                                    </p>
                                    <p className="text-brand-dark/30 mt-0.5 text-2xs capitalize">
                                        {entry.actorRole}
                                    </p>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
