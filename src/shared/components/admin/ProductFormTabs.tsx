"use client";

import { useCallback } from "react";
import Image from "next/image";
import { Portal } from "@/shared/ui/portal";
import { useOverlay } from "@/shared/hooks/use-overlay";
import { Input } from "@/shared/ui/input";
import { Button } from "@/shared/ui/button";
import { Label } from "@/shared/ui/label";
import { Textarea } from "@/shared/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";
import { X, Save, Loader2, Upload, Trash2, Plus } from "lucide-react";
import type { ProductEditData } from "@/shared/lib/data/types/product";
import { useProductForm } from "@/shared/hooks/useProductForm";

// ── Types ──
type Tab = "general" | "media" | "plant" | "content";

interface Props {
  editData?: ProductEditData;
  onClose: () => void;
  onSaved?: () => void;
}

// Infer the form type from the hook return to avoid generic mismatch
type ProductForm = ReturnType<typeof useProductForm>["form"];

// ── Tab config ──
const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: "general", label: "Umum", icon: "inventory_2" },
  { key: "media", label: "Media", icon: "image" },
  { key: "plant", label: "Tanaman", icon: "eco" },
  { key: "content", label: "Konten", icon: "description" },
];

const CARE_LEVELS = [
  { value: "1", label: "1 — Sangat Mudah" },
  { value: "2", label: "2 — Mudah" },
  { value: "3", label: "3 — Sedang" },
  { value: "4", label: "4 — Sulit" },
  { value: "5", label: "5 — Sangat Sulit" },
];

/** Master label list — exact case matters (product listing filters do exact match).
 *  Source of truth: seed.ts labels + product/page.tsx filter checks.
 *  Adding a label here makes it available as a checkbox in the admin form. */
const PRODUCT_LABELS = [
  // Rarity / collector segment
  "Rare",
  "Premium",
  "Variegated",
  "Collector's Item",
  "Exotic",
  // Marketing / promotion
  "Sale",
  "New Arrival",
  "Trending",
  "Gift",
  // Audience
  "Beginner",
  "Beginner Friendly",
  "Budget Friendly",
  // UX / features (used by filter system)
  "Air Purifier",
  "Pet Safe",
  // Growth characteristicsk
  "Statement Plant",
  "Crawler",
  "Velvety",
  "Iconic",
  "Stable Variegation",
] as const;

// ── Helper: Register wrapper for react-hook-form + Input ──
function FormInput({
  form,
  name,
  type = "text",
  placeholder,
  ...rest
}: {
  form: ProductForm;
  name: Parameters<ProductForm["register"]>[0];
  type?: string;
  placeholder?: string;
  min?: number;
  max?: number;
}) {
  const reg = form.register(name, type === "number" ? { valueAsNumber: true } : undefined);
  return (
    <Input
      type={type}
      placeholder={placeholder}
      {...reg}
      {...rest}
    />
  );
}

// ═══════════════════════════════════════
// COMPONENT: ProductFormTabs
// Now a pure UI renderer — all state lives in useProductForm hook
// ═══════════════════════════════════════
export function ProductFormTabs({ editData, onClose, onSaved }: Props) {
  const stableClose = useCallback(() => onClose(), [onClose]);
  useOverlay(true, stableClose);

  const {
    form,
    isEdit,
    saving,
    handleSubmit,
    categories,
    experts,
    isDataReady,
    categoryKey,
    curatorKey,
    activeTab,
    setActiveTab,
    images,
    uploading,
    fileInputRef,
    handleImageUpload,
    removeImage,
    faqs,
    addFaq,
    removeFaq,
    updateFaq,
    UI_NONE,
  } = useProductForm(editData, onClose, onSaved);

  // ── Loading gate ──
  if (!isDataReady) {
    return (
      <Portal>
        <div className="fixed inset-0 z-[100] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/50" />
          <div className="bg-background relative rounded-xl p-8">
            <Loader2 className="h-6 w-6 animate-spin" />
          </div>
        </div>
      </Portal>
    );
  }

  return (
    <Portal>
      <div
        className="fixed top-0 left-0 z-[100] flex w-screen items-center justify-center p-4"
        style={{ height: "100dvh" }}
      >
        <div className="absolute inset-0 bg-black/50" onClick={onClose} />
        <div
          className="bg-background relative flex w-full max-w-3xl flex-col overflow-hidden rounded-xl shadow-2xl"
          style={{ maxHeight: "90dvh" }}
        >
          {/* Header */}
          <div className="bg-background sticky top-0 z-10 flex items-center justify-between border-b px-5 py-4">
            <h2 className="text-lg font-bold">{isEdit ? "Edit Produk" : "Tambah Produk Baru"}</h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Tabs */}
          <div className="bg-muted/30 flex border-b px-5">
            {TABS.map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`flex items-center gap-1.5 border-b-2 px-4 py-2.5 text-xs font-semibold transition-colors ${
                  activeTab === tab.key
                    ? "border-primary text-primary"
                    : "text-muted-foreground hover:text-foreground border-transparent"
                }`}
              >
                <span className="material-symbols-outlined text-sm">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-5">
            {/* TAB: General */}
            {activeTab === "general" && (
              <div className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Nama Produk *</Label>
                    <FormInput form={form} name="name" placeholder="Monstera Albo Variegata" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">SKU *</Label>
                    <FormInput form={form} name="sku" placeholder="MON-AV-001" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Kategori *</Label>
                    <Select
                      key={categoryKey}
                      value={form.watch("categoryId") || undefined}
                      onValueChange={(val) => form.setValue("categoryId", val, { shouldValidate: true })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih kategori" />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map((c) => (
                          <SelectItem key={c.id} value={c.id}>
                            {c.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Nama Ilmiah</Label>
                    <FormInput form={form} name="scientificName" placeholder="Monstera deliciosa 'Albo'" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Harga (Rp)</Label>
                    <FormInput form={form} name="price" type="number" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Harga Coret (Rp)</Label>
                    <FormInput form={form} name="compareAtPrice" type="number" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Diskon (%)</Label>
                    <FormInput form={form} name="discountPct" type="number" min={0} max={100} />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Stok</Label>
                    <FormInput form={form} name="stock" type="number" min={0} />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Deskripsi *</Label>
                  <Textarea
                    {...form.register("description")}
                    rows={4}
                    placeholder="Deskripsi lengkap produk..."
                  />
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Ukuran Tersedia</Label>
                    <FormInput
                      form={form}
                      name="sizeOptionsStr"
                      placeholder="S, M, L atau S (3 Daun), M (5 Daun)"
                    />
                    <p className="text-2xs text-muted-foreground">Pisahkan dengan koma</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold">Label Produk</Label>
                    <input type="hidden" {...form.register("labelsStr")} />
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 rounded-lg border p-3 md:grid-cols-3">
                      {PRODUCT_LABELS.map((label) => {
                        const current = (form.watch("labelsStr") || "").split(",").map((s: string) => s.trim()).filter(Boolean);
                        const isChecked = current.includes(label);
                        return (
                          <label key={label} className="flex items-center gap-1.5 text-xs cursor-pointer">
                            <input
                              type="checkbox"
                              className="rounded"
                              checked={isChecked}
                              onChange={(e) => {
                                const updated = e.target.checked
                                  ? [...current, label]
                                  : current.filter((l: string) => l !== label);
                                form.setValue("labelsStr", updated.join(", "), { shouldValidate: true });
                              }}
                            />
                            {label}
                          </label>
                        );
                      })}
                    </div>
                    <p className="text-2xs text-muted-foreground">
                      Label di atas sudah dinormalisasi. Untuk label custom tambahan, tulis di bawah:
                    </p>
                    <Input
                      value={
                        (form.watch("labelsStr") || "")
                          .split(",")
                          .map((s: string) => s.trim())
                          .filter((s: string) => s && !(PRODUCT_LABELS as readonly string[]).includes(s))
                          .join(", ")
                      }
                      onChange={(e) => {
                        const masterLabels = (form.watch("labelsStr") || "")
                          .split(",")
                          .map((s: string) => s.trim())
                          .filter((s: string) => s && (PRODUCT_LABELS as readonly string[]).includes(s));
                        const customLabels = e.target.value
                          .split(",")
                          .map((s: string) => s.trim())
                          .filter(Boolean);
                        form.setValue("labelsStr", [...masterLabels, ...customLabels].join(", "));
                      }}
                      placeholder="Label custom tambahan (pisahkan koma)"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="isActive"
                    {...form.register("isActive")}
                    className="rounded"
                  />
                  <Label htmlFor="isActive" className="text-xs">
                    Produk aktif (tampil di toko)
                  </Label>
                </div>
              </div>
            )}

            {/* TAB: Media */}
            {activeTab === "media" && (
              <div className="space-y-4">
                <p className="text-muted-foreground text-xs">
                  Upload foto produk. Foto pertama akan menjadi hero image.
                </p>
                <div className="flex flex-wrap gap-3">
                  {images.map((img, i) => (
                    <div
                      key={i}
                      className="bg-muted group relative h-24 w-24 overflow-hidden rounded-lg border"
                    >
                      <Image
                        src={img.url}
                        alt={img.alt}
                        width={96}
                        height={96}
                        className="h-full w-full object-cover"
                      />
                      <div className="text-2xs absolute top-1 left-1 rounded bg-black/60 px-1.5 py-0.5 text-white">
                        {i === 0 ? "Hero" : i + 1}
                      </div>
                      <button
                        onClick={() => removeImage(i)}
                        className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 transition-opacity group-hover:opacity-100"
                      >
                        <Trash2 className="h-4 w-4 text-white" />
                      </button>
                    </div>
                  ))}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleImageUpload}
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    disabled={uploading}
                    className="border-border hover:border-primary/50 text-muted-foreground hover:text-primary flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed transition-colors disabled:opacity-50"
                  >
                    <Upload className="h-5 w-5" />
                    <span className="text-2xs">{uploading ? "Loading..." : "Upload"}</span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB: Plant & Care */}
            {activeTab === "plant" && (
              <div className="space-y-5">
                <div>
                  <h3 className="text-foreground/80 mb-3 text-xs font-bold">Perawatan Dasar *</h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Tingkat Perawatan</Label>
                      <Select
                        value={String(form.watch("careDifficulty"))}
                        onValueChange={(v) => form.setValue("careDifficulty", Number(v) as 1|2|3|4|5)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {CARE_LEVELS.map((c) => (
                            <SelectItem key={c.value} value={c.value}>
                              {c.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Cahaya *</Label>
                      <FormInput form={form} name="light" placeholder="Bright Indirect" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Air *</Label>
                      <FormInput form={form} name="water" placeholder="Moderate" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Media Tanam *</Label>
                      <FormInput form={form} name="soil" placeholder="Chunky Aroid Mix" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Kelembaban *</Label>
                      <FormInput form={form} name="humidity" placeholder="60% - 80%" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Suhu *</Label>
                      <FormInput form={form} name="temperature" placeholder="18°C - 28°C" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Toksisitas *</Label>
                      <FormInput form={form} name="toxicity" placeholder="Toxic to Pets" />
                    </div>
                  </div>
                </div>

                <hr />

                <div>
                  <h3 className="text-foreground/80 mb-3 text-xs font-bold">
                    Detail Tambahan (Opsional)
                  </h3>
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Tinggi Tanaman</Label>
                      <FormInput form={form} name="height" placeholder="40-60cm" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Ukuran Pot</Label>
                      <FormInput form={form} name="potSize" placeholder="20cm" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Kecepatan Tumbuh</Label>
                      <Select
                        value={form.watch("growthRate") || undefined}
                        onValueChange={(val) => form.setValue("growthRate", val)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Lambat">Lambat</SelectItem>
                          <SelectItem value="Sedang">Sedang</SelectItem>
                          <SelectItem value="Cepat">Cepat</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Kemasan Pengiriman</Label>
                      <Select
                        value={form.watch("packagingType") || undefined}
                        onValueChange={(val) => form.setValue("packagingType", val)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Pilih" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="BARE_ROOT">Bare Root</SelectItem>
                          <SelectItem value="POTTED">Potted</SelectItem>
                          <SelectItem value="TISSUE_CULTURE">Tissue Culture</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <Label className="text-xs font-semibold">Asal Geografis</Label>
                      <FormInput
                        form={form}
                        name="originRegionsStr"
                        placeholder="Kolombia, Ekuador, Peru"
                      />
                      <p className="text-2xs text-muted-foreground">Pisahkan dengan koma</p>
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <Label className="text-xs font-semibold">Habitat</Label>
                      <FormInput form={form} name="habitat" placeholder="Hutan Hujan Tropis" />
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <Label className="text-xs font-semibold">Tips Perawatan</Label>
                      <Textarea
                        {...form.register("careTips")}
                        rows={2}
                        placeholder="Bersihkan daun secara berkala..."
                      />
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <Label className="text-xs font-semibold">Penanganan Khusus</Label>
                      <FormInput form={form} name="handling" placeholder="Gunakan sarung tangan saat memangkas" />
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <Label className="text-xs font-semibold">Pemupukan</Label>
                      <FormInput form={form} name="fertilizing" placeholder="NPK 20-20-20 setiap 2 minggu" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Famili Botani</Label>
                      <FormInput form={form} name="family" placeholder="Araceae, Marantaceae..." />
                      <p className="text-2xs text-muted-foreground">Kosongkan jika tidak diketahui</p>
                    </div>
                    <div className="space-y-1.5 md:col-span-2">
                      <Label className="text-xs font-semibold">Panduan Aklimatisasi</Label>
                      <Textarea
                        {...form.register("acclimationGuide")}
                        rows={2}
                        placeholder="Tempatkan di area teduh selama 1-2 minggu setelah diterima..."
                      />
                    </div>
                  </div>
                </div>

                <hr />

                <div>
                  <h3 className="text-foreground/80 mb-1 text-xs font-bold">
                    Data Lanjutan (JSON)
                  </h3>
                  <p className="text-2xs text-muted-foreground mb-3">
                    Field berikut menggunakan format JSON. Kosongkan jika tidak diperlukan.
                  </p>
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Usage Tags</Label>
                      <Textarea
                        {...form.register("usageTagsJson")}
                        rows={4}
                        className="font-mono text-xs"
                        placeholder={`[
  { "icon": "home", "label": "Indoor" },
  { "icon": "park", "label": "Outdoor Teduh" },
  { "icon": "air", "label": "Air Purifier" }
]`}
                      />
                      <p className="text-2xs text-muted-foreground">
                        Array of {'{'}&quot;icon&quot;, &quot;label&quot;{'}'} — ditampilkan di halaman produk
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Benefits</Label>
                      <Textarea
                        {...form.register("benefitsJson")}
                        rows={5}
                        className="font-mono text-xs"
                        placeholder={`[
  { "icon": "air", "label": "Pembersih Udara", "description": "Membantu memfilter polutan..." },
  { "icon": "spa", "label": "Estetika", "description": "Focal point dekorasi ruangan" }
]`}
                      />
                      <p className="text-2xs text-muted-foreground">
                        Array of {'{'}&quot;icon&quot;, &quot;label&quot;, &quot;description&quot;{'}'} — manfaat tanaman
                      </p>
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold">Care Details</Label>
                      <Textarea
                        {...form.register("careDetailsJson")}
                        rows={5}
                        className="font-mono text-xs"
                        placeholder={`{
  "light": "Cahaya terang tidak langsung...",
  "water": "Siram saat media tanam kering 2cm...",
  "humidity": "Semprot daun secara rutin...",
  "difficulty": "Butuh perhatian khusus..."
}`}
                      />
                      <p className="text-2xs text-muted-foreground">
                        Object {'{'}&quot;light&quot;, &quot;water&quot;, &quot;humidity&quot;, &quot;difficulty&quot;{'}'} — detail perawatan mendalam
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: Content */}
            {activeTab === "content" && (
              <div className="space-y-5">
                <div className="space-y-1.5">
                  <Label className="text-xs font-semibold">Kurator / Expert (E-E-A-T)</Label>
                  <Select
                    key={curatorKey}
                    value={form.watch("curatorId") || UI_NONE}
                    onValueChange={(val) => form.setValue("curatorId", val)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih kurator" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value={UI_NONE}>Tidak ada</SelectItem>
                      {experts.map((e) => (
                        <SelectItem key={e.id} value={e.id}>
                          {e.user.name || e.shortName} — {e.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <p className="text-2xs text-muted-foreground">
                    Kurator yang bertanggung jawab atas deskripsi produk ini
                  </p>
                </div>

                <hr />

                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="text-foreground/80 text-xs font-bold">FAQ</h3>
                    <Button variant="outline" size="sm" onClick={addFaq}>
                      <Plus className="mr-1 h-3 w-3" /> Tambah FAQ
                    </Button>
                  </div>
                  {faqs.length === 0 && (
                    <p className="text-muted-foreground text-xs">
                      Belum ada FAQ. Klik tombol untuk menambahkan.
                    </p>
                  )}
                  {faqs.map((faq, i) => (
                    <div key={i} className="mb-3 space-y-2 rounded-lg border p-3">
                      <div className="flex items-center justify-between">
                        <Label className="text-xs font-semibold">FAQ #{i + 1}</Label>
                        <Button variant="ghost" size="sm" onClick={() => removeFaq(i)}>
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      <Input
                        placeholder="Pertanyaan"
                        value={faq.q}
                        onChange={(e) => updateFaq(i, "q", e.target.value)}
                      />
                      <Textarea
                        placeholder="Jawaban"
                        rows={2}
                        value={faq.a}
                        onChange={(e) => updateFaq(i, "a", e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="bg-background sticky bottom-0 flex gap-3 border-t px-5 py-3">
            <Button variant="outline" className="flex-1" onClick={onClose}>
              Batal
            </Button>
            <Button className="flex-1" onClick={handleSubmit} disabled={saving}>
              {saving ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {isEdit ? "Update Produk" : "Simpan Produk"}
            </Button>
          </div>
        </div>
      </div>
    </Portal>
  );
}
