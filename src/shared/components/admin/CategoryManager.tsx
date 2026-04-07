"use client";

import { useState, useEffect, useCallback } from "react";
import { Portal } from "@/shared/ui/portal";
import { useOverlay } from "@/shared/hooks/use-overlay";
import { Plus, X, Save, Trash2, GripVertical, FolderTree } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import { toast } from "sonner";
import {
  fetchCategoriesForAdmin,
  createCategoryAction,
  updateCategoryAction,
  deleteCategoryAction,
  reorderCategoriesAction,
} from "@/shared/lib/actions/category-admin-actions";

// ── Types ──
type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  productCount: number;
};

// ═══════════════════════════════════════
// COMPONENT: CategoryManager
// Pattern: consistent with CouponManager.tsx
//  - loadX() on mount + after mutation
//  - Portal-based modal form
//  - FK-safe delete with error surfacing
// ═══════════════════════════════════════
export function CategoryManager() {
  const [categories, setCategories] = useState<AdminCategory[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);

  const loadCategories = useCallback(async () => {
    try {
      const data = await fetchCategoriesForAdmin();
      setCategories(data);
    } catch {
      toast.error("Gagal memuat data kategori");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  const handleEdit = (category: AdminCategory) => {
    setEditId(category.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Hapus kategori "${name}"? Aksi ini tidak dapat dibatalkan.`)) return;

    setIsMutating(true);
    const result = await deleteCategoryAction(id);
    setIsMutating(false);

    if (result.success) {
      toast.success(`Kategori "${name}" berhasil dihapus`);
      loadCategories();
    } else {
      toast.error(result.error || "Gagal menghapus kategori");
    }
  };

  const handleSave = async (data: { name: string; description: string; sortOrder: number }) => {
    setIsMutating(true);

    if (editId) {
      const result = await updateCategoryAction(editId, data);
      setIsMutating(false);
      if (result.success) {
        toast.success("Kategori berhasil diupdate");
        setShowForm(false);
        setEditId(null);
        loadCategories();
      } else {
        toast.error(result.error || "Gagal mengupdate kategori");
      }
    } else {
      const result = await createCategoryAction(data);
      setIsMutating(false);
      if (result.success) {
        toast.success("Kategori berhasil dibuat");
        setShowForm(false);
        loadCategories();
      } else {
        toast.error(result.error || "Gagal membuat kategori");
      }
    }
  };

  /** Move category up/down and persist new order */
  const handleMove = async (index: number, direction: "up" | "down") => {
    const swapIndex = direction === "up" ? index - 1 : index + 1;
    if (swapIndex < 0 || swapIndex >= categories.length) return;

    const reordered = [...categories];
    [reordered[index], reordered[swapIndex]] = [reordered[swapIndex], reordered[index]];

    // Optimistic UI update
    const withNewOrder = reordered.map((c, i) => ({ ...c, sortOrder: i }));
    setCategories(withNewOrder);

    // Persist
    const result = await reorderCategoriesAction(
      withNewOrder.map((c) => ({ id: c.id, sortOrder: c.sortOrder }))
    );

    if (!result.success) {
      toast.error("Gagal mengubah urutan");
      loadCategories(); // Revert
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
        <p className="text-muted-foreground text-xs">{categories.length} kategori</p>
        <Button
          size="sm"
          onClick={() => {
            setEditId(null);
            setShowForm(true);
          }}
        >
          <Plus className="mr-1.5 h-4 w-4" /> Tambah Kategori
        </Button>
      </div>

      {/* Category Table */}
      <div className="bg-background overflow-hidden rounded-xl border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-muted/50">
                <th className="text-muted-foreground w-10 px-2 py-3 text-center text-xs font-semibold">
                  #
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold">
                  Nama
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold">
                  Slug
                </th>
                <th className="text-muted-foreground px-4 py-3 text-left text-xs font-semibold">
                  Deskripsi
                </th>
                <th className="text-muted-foreground px-4 py-3 text-center text-xs font-semibold">
                  Produk
                </th>
                <th className="text-muted-foreground px-4 py-3 text-center text-xs font-semibold">
                  Urutan
                </th>
                <th className="text-muted-foreground px-4 py-3 text-right text-xs font-semibold">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c, index) => (
                <tr key={c.id} className="hover:bg-muted/20 border-t">
                  <td className="px-2 py-3 text-center">
                    <GripVertical className="text-muted-foreground mx-auto h-4 w-4" />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <FolderTree className="text-muted-foreground h-4 w-4 shrink-0" />
                      <span className="text-xs font-semibold">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <code className="bg-muted rounded px-1.5 py-0.5 text-xs">{c.slug}</code>
                  </td>
                  <td className="text-muted-foreground max-w-[200px] truncate px-4 py-3 text-xs">
                    {c.description || "—"}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <span
                      className={`inline-flex min-w-[28px] items-center justify-center rounded-full px-2 py-0.5 text-xs font-semibold ${
                        c.productCount > 0
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {c.productCount}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex items-center justify-center gap-1">
                      <button
                        onClick={() => handleMove(index, "up")}
                        disabled={index === 0}
                        className="text-muted-foreground hover:text-foreground disabled:opacity-30"
                        title="Pindah ke atas"
                      >
                        <span className="material-symbols-outlined text-base">arrow_upward</span>
                      </button>
                      <span className="text-muted-foreground w-6 text-center text-xs">
                        {c.sortOrder}
                      </span>
                      <button
                        onClick={() => handleMove(index, "down")}
                        disabled={index === categories.length - 1}
                        className="text-muted-foreground hover:text-foreground disabled:opacity-30"
                        title="Pindah ke bawah"
                      >
                        <span className="material-symbols-outlined text-base">arrow_downward</span>
                      </button>
                    </div>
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
                        onClick={() => handleDelete(c.id, c.name)}
                        disabled={isMutating || c.productCount > 0}
                        title={
                          c.productCount > 0
                            ? `${c.productCount} produk menggunakan kategori ini`
                            : "Hapus kategori"
                        }
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-muted-foreground px-4 py-12 text-center text-sm">
                    Belum ada kategori. Klik &quot;Tambah Kategori&quot; untuk membuat kategori baru.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create/Edit Form Modal */}
      {showForm && (
        <CategoryForm
          category={editId ? categories.find((c) => c.id === editId) : undefined}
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

// ═══════════════════════════════════════
// SUB-COMPONENT: CategoryForm (Modal)
// Pattern: consistent with CouponForm in CouponManager.tsx
// ═══════════════════════════════════════
function CategoryForm({
  category,
  onClose,
  onSave,
  isMutating,
}: {
  category?: AdminCategory;
  onClose: () => void;
  onSave: (data: { name: string; description: string; sortOrder: number }) => void;
  isMutating: boolean;
}) {
  const stableClose = useCallback(() => onClose(), [onClose]);
  useOverlay(true, stableClose);

  const [name, setName] = useState(category?.name || "");
  const [description, setDescription] = useState(category?.description || "");
  const [sortOrder, setSortOrder] = useState(category?.sortOrder ?? 0);

  const handleSave = () => {
    if (!name.trim()) {
      toast.error("Nama kategori wajib diisi");
      return;
    }
    if (name.trim().length > 100) {
      toast.error("Nama kategori maksimal 100 karakter");
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim(),
      sortOrder,
    });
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
            <h3 className="font-bold">
              {category ? "Edit Kategori" : "Tambah Kategori Baru"}
            </h3>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>
          <div className="space-y-4 p-5">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Nama Kategori *</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Monstera, Philodendron, Succulent..."
                autoFocus
              />
              <p className="text-2xs text-muted-foreground">
                Slug URL akan di-generate otomatis dari nama
              </p>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Deskripsi</Label>
              <Textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Deskripsi singkat tentang kategori ini..."
                rows={3}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Urutan Tampil</Label>
              <Input
                type="number"
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value))}
                min={0}
              />
              <p className="text-2xs text-muted-foreground">
                Angka lebih kecil tampil lebih dulu
              </p>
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
