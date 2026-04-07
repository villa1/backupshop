"use client";

import { useState, useCallback, useEffect } from "react";
import {
    fetchAdminArticleList,
    fetchArticleWriters,
    fetchArticleZones,
    adminPublishArticle,
    adminUnpublishArticle,
    adminDeleteArticle,
    adminBulkPublish,
    adminBulkUnpublish,
} from "@/shared/lib/actions/article-admin-actions";
import { useSafeDataLoaderWithVisibility } from "@/shared/hooks/use-safe-data-loader";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import { Portal } from "@/shared/ui/portal";

// ══════════════════════════════════════════════════════════════
// Admin Article Manager — Phase 5
// ══════════════════════════════════════════════════════════════
// Full article management with cross-writer visibility,
// status filters, bulk actions, and per-article controls.

type AdminArticle = {
    id: string;
    title: string;
    slug: string;
    author: string;
    writerName: string;
    authorProfileId: string;
    category: string;
    zone: string | null;
    status: "published" | "draft";
    isFeatured: boolean;
    readTime: string;
    date: string;
    updatedAt: string;
};

type Writer = { id: string; name: string };

type Props = {
    isVisible: boolean;
    onEditArticle?: (articleId: string) => void;
};

export function AdminArticleManager({ isVisible, onEditArticle }: Props) {
    // ── State ──
    const [statusFilter, setStatusFilter] = useState<"all" | "published" | "draft">("all");
    const [writerFilter, setWriterFilter] = useState<string>("");
    const [zoneFilter, setZoneFilter] = useState<string>("");
    const [selected, setSelected] = useState<Set<string>>(new Set());
    const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
    const [bulkAction, setBulkAction] = useState<"publish" | "unpublish" | null>(null);

    // ── Data Fetching ──
    const fetchArticles = useCallback(() => {
        const filter: Record<string, unknown> = {};
        if (statusFilter !== "all") filter.status = statusFilter;
        if (writerFilter) filter.authorProfileId = writerFilter;
        if (zoneFilter) filter.zone = zoneFilter;
        return fetchAdminArticleList(Object.keys(filter).length > 0 ? filter : undefined);
    }, [statusFilter, writerFilter, zoneFilter]);

    const {
        data: articles,
        isLoading,
        error,
        reload,
    } = useSafeDataLoaderWithVisibility(fetchArticles, isVisible, { staleTime: 120_000 });

    // Metadata for filter dropdowns (fetched once)
    const [writers, setWriters] = useState<Writer[]>([]);
    const [zones, setZones] = useState<string[]>([]);

    useEffect(() => {
        if (isVisible && writers.length === 0) {
            fetchArticleWriters().then(setWriters).catch(() => { /* ignore */ });
            fetchArticleZones().then(setZones).catch(() => { /* ignore */ });
        }
    }, [isVisible, writers.length]);

    // Portal safety
    useEffect(() => {
        if (!isVisible) {
            setDeleteConfirmId(null);
            setBulkAction(null);
        }
    }, [isVisible]);

    // Reset selection when articles change
    useEffect(() => {
        setSelected(new Set());
    }, [articles]);

    const articleList = (articles ?? []) as AdminArticle[];

    // ── Selection ──
    const toggleSelect = (id: string) => {
        setSelected((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const toggleSelectAll = () => {
        if (selected.size === articleList.length) {
            setSelected(new Set());
        } else {
            setSelected(new Set(articleList.map((a) => a.id)));
        }
    };

    // ── Actions ──
    const handleTogglePublish = async (article: AdminArticle) => {
        const fn = article.status === "published" ? adminUnpublishArticle : adminPublishArticle;
        const result = await fn(article.id);
        if (result.success) {
            toast.success(article.status === "published" ? "Artikel di-unpublish" : "Artikel dipublikasikan");
            reload();
        } else {
            toast.error(result.error);
        }
    };

    const handleDelete = async (id: string) => {
        const result = await adminDeleteArticle(id);
        if (result.success) {
            toast.success("Artikel berhasil dihapus");
            setDeleteConfirmId(null);
            reload();
        } else {
            toast.error(result.error);
        }
    };

    const handleBulkAction = async () => {
        if (!bulkAction || selected.size === 0) return;

        const fn = bulkAction === "publish" ? adminBulkPublish : adminBulkUnpublish;
        const result = await fn({ ids: Array.from(selected) });

        if (result.success) {
            toast.success((result.data as Record<string, unknown>)?.message as string ?? "Berhasil");
            setBulkAction(null);
            setSelected(new Set());
            reload();
        } else {
            toast.error(result.error);
        }
    };

    // ── Loading & Error ──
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
                <p className="text-brand-dark/50 text-sm">Gagal memuat data artikel</p>
                <Button variant="outline" size="sm" onClick={reload}>Coba Lagi</Button>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            {/* ── Filter Bar ── */}
            <div className="flex flex-wrap items-center gap-3">
                {/* Status filter pills */}
                <div className="flex gap-1.5">
                    {(["all", "published", "draft"] as const).map((s) => (
                        <button
                            key={s}
                            onClick={() => setStatusFilter(s)}
                            className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${statusFilter === s
                                ? "bg-brand-dark text-white"
                                : "text-brand-dark/60 border-brand-border border bg-white hover:bg-brand-surface/50"
                                }`}
                        >
                            {s === "all" ? "Semua" : s === "published" ? "Published" : "Draft"}
                        </button>
                    ))}
                </div>

                {/* Writer dropdown */}
                <select
                    value={writerFilter}
                    onChange={(e) => setWriterFilter(e.target.value)}
                    className="border-brand-border text-brand-dark rounded-lg border bg-white px-3 py-1.5 text-xs"
                >
                    <option value="">Semua Penulis</option>
                    {writers.map((w) => (
                        <option key={w.id} value={w.id}>{w.name}</option>
                    ))}
                </select>

                {/* Zone dropdown */}
                <select
                    value={zoneFilter}
                    onChange={(e) => setZoneFilter(e.target.value)}
                    className="border-brand-border text-brand-dark rounded-lg border bg-white px-3 py-1.5 text-xs"
                >
                    <option value="">Semua Zone</option>
                    {zones.map((z) => (
                        <option key={z} value={z}>{z.charAt(0).toUpperCase() + z.slice(1)}</option>
                    ))}
                </select>

                <div className="ml-auto flex items-center gap-2">
                    <p className="text-brand-dark/50 text-xs">{articleList.length} artikel</p>
                </div>
            </div>

            {/* ── Bulk Actions Bar ── */}
            {selected.size > 0 && (
                <div className="bg-brand-surface flex items-center gap-3 rounded-lg px-4 py-2.5">
                    <span className="text-brand-dark text-xs font-semibold">
                        {selected.size} dipilih
                    </span>
                    <div className="flex gap-2">
                        <button
                            onClick={() => setBulkAction("publish")}
                            className="flex items-center gap-1 rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                        >
                            <span className="material-symbols-outlined text-sm">publish</span>
                            Publish
                        </button>
                        <button
                            onClick={() => setBulkAction("unpublish")}
                            className="border-brand-border flex items-center gap-1 rounded-md border bg-white px-3 py-1.5 text-xs font-semibold hover:bg-gray-50"
                        >
                            <span className="material-symbols-outlined text-sm">unpublished</span>
                            Unpublish
                        </button>
                    </div>
                    <button
                        onClick={() => setSelected(new Set())}
                        className="text-brand-dark/50 ml-auto text-xs hover:underline"
                    >
                        Batal pilih
                    </button>
                </div>
            )}

            {/* ── Article Table ── */}
            <div className="border-brand-border overflow-hidden rounded-xl border bg-white">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-brand-surface/50">
                                <th className="px-3 py-3">
                                    <input
                                        type="checkbox"
                                        checked={articleList.length > 0 && selected.size === articleList.length}
                                        onChange={toggleSelectAll}
                                        className="h-4 w-4 rounded"
                                    />
                                </th>
                                <th className="text-brand-dark/50 px-4 py-3 text-left text-xs font-semibold">Artikel</th>
                                <th className="text-brand-dark/50 px-4 py-3 text-left text-xs font-semibold">Penulis</th>
                                <th className="text-brand-dark/50 px-4 py-3 text-left text-xs font-semibold">Zona</th>
                                <th className="text-brand-dark/50 px-4 py-3 text-center text-xs font-semibold">Status</th>
                                <th className="text-brand-dark/50 px-4 py-3 text-left text-xs font-semibold">Diubah</th>
                                <th className="text-brand-dark/50 px-4 py-3 text-right text-xs font-semibold">Aksi</th>
                            </tr>
                        </thead>
                        <tbody>
                            {articleList.map((a) => (
                                <tr
                                    key={a.id}
                                    className={`border-brand-border/30 hover:bg-brand-surface/20 border-t ${selected.has(a.id) ? "bg-blue-50/30" : ""}`}
                                >
                                    <td className="px-3 py-3">
                                        <input
                                            type="checkbox"
                                            checked={selected.has(a.id)}
                                            onChange={() => toggleSelect(a.id)}
                                            className="h-4 w-4 rounded"
                                        />
                                    </td>
                                    <td className="px-4 py-3">
                                        <div>
                                            <p className="text-brand-dark text-xs font-semibold">{a.title}</p>
                                            <p className="text-brand-dark/40 mt-0.5 text-2xs">
                                                {a.category} · {a.readTime}
                                            </p>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <p className="text-brand-dark text-xs">{a.writerName}</p>
                                    </td>
                                    <td className="px-4 py-3">
                                        {a.zone ? (
                                            <span className="text-brand-dark/60 text-2xs rounded-full bg-brand-surface px-2 py-0.5 font-medium capitalize">
                                                {a.zone}
                                            </span>
                                        ) : (
                                            <span className="text-brand-dark/30 text-2xs">—</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-center">
                                        <span
                                            className={`text-2xs rounded-full px-2 py-0.5 font-semibold ${a.status === "published"
                                                ? "bg-emerald-100 text-emerald-700"
                                                : "bg-gray-100 text-gray-600"
                                                }`}
                                        >
                                            {a.status === "published" ? "Published" : "Draft"}
                                        </span>
                                    </td>
                                    <td className="text-brand-dark/50 px-4 py-3 text-xs">
                                        {new Date(a.updatedAt).toLocaleDateString("id-ID", {
                                            day: "numeric",
                                            month: "short",
                                        })}
                                    </td>
                                    <td className="whitespace-nowrap px-4 py-3 text-right">
                                        {onEditArticle && (
                                            <button
                                                onClick={() => onEditArticle(a.id)}
                                                className="text-brand-accent text-xs font-semibold hover:underline"
                                            >
                                                Edit
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handleTogglePublish(a)}
                                            className={`ml-3 text-xs font-semibold hover:underline ${a.status === "published" ? "text-amber-600" : "text-emerald-600"
                                                }`}
                                        >
                                            {a.status === "published" ? "Unpublish" : "Publish"}
                                        </button>
                                        <button
                                            onClick={() => setDeleteConfirmId(a.id)}
                                            className="ml-3 text-xs font-semibold text-red-500 hover:underline"
                                        >
                                            Hapus
                                        </button>
                                    </td>
                                </tr>
                            ))}
                            {articleList.length === 0 && (
                                <tr>
                                    <td colSpan={7} className="text-brand-dark/30 px-5 py-10 text-center text-xs">
                                        Tidak ada artikel ditemukan
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* ── Delete Confirmation ── */}
            {deleteConfirmId && (
                <Portal>
                    <div className="fixed inset-0 z-[100] flex items-center justify-center">
                        <div className="absolute inset-0 bg-black/50" onClick={() => setDeleteConfirmId(null)} />
                        <div className="relative max-w-sm space-y-4 rounded-xl bg-white p-6 shadow-2xl">
                            <h3 className="text-brand-dark font-bold">Hapus Artikel?</h3>
                            <p className="text-brand-dark/70 text-sm">
                                Artikel akan dihapus permanen. Aksi ini akan dicatat di audit log.
                            </p>
                            <div className="flex gap-3">
                                <Button variant="outline" className="flex-1" onClick={() => setDeleteConfirmId(null)}>
                                    Batal
                                </Button>
                                <Button variant="destructive" className="flex-1" onClick={() => handleDelete(deleteConfirmId)}>
                                    Hapus
                                </Button>
                            </div>
                        </div>
                    </div>
                </Portal>
            )}

            {/* ── Bulk Action Confirmation ── */}
            {bulkAction && (
                <Portal>
                    <div className="fixed inset-0 z-[100] flex items-center justify-center">
                        <div className="absolute inset-0 bg-black/50" onClick={() => setBulkAction(null)} />
                        <div className="relative max-w-sm space-y-4 rounded-xl bg-white p-6 shadow-2xl">
                            <h3 className="text-brand-dark font-bold">
                                {bulkAction === "publish" ? "Publish" : "Unpublish"} {selected.size} Artikel?
                            </h3>
                            <p className="text-brand-dark/70 text-sm">
                                {bulkAction === "publish"
                                    ? "Semua artikel terpilih akan dipublikasikan. Zone wajib terisi."
                                    : "Semua artikel terpilih akan di-unpublish."}
                            </p>
                            <div className="flex gap-3">
                                <Button variant="outline" className="flex-1" onClick={() => setBulkAction(null)}>
                                    Batal
                                </Button>
                                <Button className="flex-1" onClick={handleBulkAction}>
                                    {bulkAction === "publish" ? "Publish Semua" : "Unpublish Semua"}
                                </Button>
                            </div>
                        </div>
                    </div>
                </Portal>
            )}
        </div>
    );
}
