"use client";

// ══════════════════════════════════════════════════════════════
// WriterArticleForm — Full 15-field article editor for writers
// ══════════════════════════════════════════════════════════════
// Architecture Contract:
//   • State model lives in useArticleForm hook
//   • SpecsEditor is a separate controlled component
//   • 2 submit buttons: "Simpan Draft" + "Publish"
//   • Slug auto-derived from title, LOCKED after publish
//   • ReadTime computed live from content
//   • Zone shows Knowledge Hub section description
//   • All errors reflect backend contract
// ══════════════════════════════════════════════════════════════

import { useArticleForm, type SubmitIntent } from "./useArticleForm";
import { SpecsEditor } from "./SpecsEditor";
import { toast } from "sonner";

type WriterArticleFormProps = {
    /** Pre-populated data for edit mode */
    initialData?: Record<string, unknown>;
    /** Writer's display name from StaffProfile */
    authorName: string;
    /** Called after successful save (to refresh list, navigate back, etc.) */
    onSaved?: () => void;
    /** Called when writer clicks cancel/back */
    onCancel?: () => void;
};

export function WriterArticleForm({
    initialData,
    authorName,
    onSaved,
    onCancel,
}: WriterArticleFormProps) {
    const {
        form,
        meta,
        status,
        updateField,
        updateTitle,
        updateContent,
        updateSlug,
        addSpec,
        removeSpec,
        updateSpec,
        handleSubmit,
        categories,
        zones,
        zoneLabels,
    } = useArticleForm({ initialData, authorName });

    // ── Submit handler ──

    const onSubmit = async (intent: SubmitIntent) => {
        const result = await handleSubmit(intent);

        if (result.slugLocked) {
            toast.warning("Slug tidak bisa diubah setelah publish");
        }

        if (result.success) {
            toast.success(
                intent === "publish"
                    ? meta.isEdit
                        ? "Artikel berhasil diupdate dan dipublikasi!"
                        : "Artikel berhasil dipublikasi!"
                    : "Draft berhasil disimpan.",
            );
            onSaved?.();
        } else if (result.error) {
            toast.error(result.error);
        }
    };

    // ── Field error helper ──
    const fieldError = (key: string) => status.errors[key];

    return (
        <div className="mx-auto max-w-3xl space-y-8">
            {/* ═══ Header ═══ */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-xl font-bold text-brand-dark">
                        {meta.isEdit ? "Edit Artikel" : "Tulis Artikel Baru"}
                    </h2>
                    <p className="mt-0.5 text-sm text-brand-dark/50">
                        Penulis: <span className="font-medium text-brand-dark/70">{meta.authorName}</span>
                        {form.readTimeDisplay && (
                            <span className="ml-3 text-brand-accent">
                                <span className="material-symbols-outlined align-middle text-sm">schedule</span>
                                {" "}{form.readTimeDisplay}
                            </span>
                        )}
                    </p>
                </div>
                {onCancel && (
                    <button
                        type="button"
                        onClick={onCancel}
                        className="inline-flex items-center gap-1 rounded-md px-3 py-1.5 text-sm text-brand-dark/60 transition-colors hover:bg-brand-dark/5 hover:text-brand-dark"
                    >
                        <span className="material-symbols-outlined text-lg">arrow_back</span>
                        Kembali
                    </button>
                )}
            </div>

            {/* ═══ Section 1: Core Content ═══ */}
            <section className="space-y-4 rounded-xl border border-brand-border bg-white p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-brand-dark">
                    <span className="material-symbols-outlined text-brand-accent text-lg">edit_note</span>
                    Konten Utama
                </h3>

                {/* Title */}
                <div className="space-y-1">
                    <label htmlFor="article-title" className="text-xs font-semibold text-brand-dark">
                        Judul Artikel *
                    </label>
                    <input
                        id="article-title"
                        type="text"
                        value={form.title}
                        onChange={(e) => updateTitle(e.target.value)}
                        placeholder="Panduan Lengkap Merawat Monstera Adansonii"
                        className={`w-full rounded-lg border px-3 py-2.5 text-base font-medium text-brand-dark
              placeholder:text-brand-dark/25 focus:outline-none focus:ring-2
              ${fieldError("title")
                                ? "border-red-400 focus:ring-red-200"
                                : "border-brand-border focus:border-brand-accent focus:ring-brand-accent/20"
                            }`}
                        maxLength={300}
                    />
                    {fieldError("title") && (
                        <p className="text-xs text-red-500">{fieldError("title")}</p>
                    )}
                </div>

                {/* Subtitle */}
                <div className="space-y-1">
                    <label htmlFor="article-subtitle" className="text-xs font-semibold text-brand-dark">
                        Subtitle *
                    </label>
                    <textarea
                        id="article-subtitle"
                        value={form.subtitle}
                        onChange={(e) => updateField("subtitle", e.target.value)}
                        placeholder="Ringkasan singkat yang muncul di bawah judul..."
                        rows={2}
                        className={`w-full rounded-lg border px-3 py-2 text-sm text-brand-dark
              placeholder:text-brand-dark/25 focus:outline-none focus:ring-2 resize-none
              ${fieldError("subtitle")
                                ? "border-red-400 focus:ring-red-200"
                                : "border-brand-border focus:border-brand-accent focus:ring-brand-accent/20"
                            }`}
                    />
                    {fieldError("subtitle") && (
                        <p className="text-xs text-red-500">{fieldError("subtitle")}</p>
                    )}
                </div>

                {/* Content */}
                <div className="space-y-1">
                    <label htmlFor="article-content" className="text-xs font-semibold text-brand-dark">
                        Konten Artikel * (HTML)
                    </label>
                    <textarea
                        id="article-content"
                        value={form.content}
                        onChange={(e) => updateContent(e.target.value)}
                        placeholder="<p>Tulis konten artikel di sini...</p>"
                        rows={14}
                        className={`w-full rounded-lg border px-3 py-2 font-mono text-xs text-brand-dark
              placeholder:text-brand-dark/25 focus:outline-none focus:ring-2 resize-y
              ${fieldError("content")
                                ? "border-red-400 focus:ring-red-200"
                                : "border-brand-border focus:border-brand-accent focus:ring-brand-accent/20"
                            }`}
                    />
                    <div className="flex items-center justify-between">
                        {fieldError("content") ? (
                            <p className="text-xs text-red-500">{fieldError("content")}</p>
                        ) : (
                            <p className="text-xs text-brand-dark/30">
                                Konten menggunakan format HTML. Rich editor tersedia di v3.
                            </p>
                        )}
                        <p className="text-xs text-brand-dark/40">
                            {form.readTimeMinutes} min read
                        </p>
                    </div>
                </div>
            </section>

            {/* ═══ Section 2: Classification & Slug ═══ */}
            <section className="space-y-4 rounded-xl border border-brand-border bg-white p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-brand-dark">
                    <span className="material-symbols-outlined text-brand-accent text-lg">category</span>
                    Klasifikasi & URL
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {/* Slug */}
                    <div className="space-y-1">
                        <label htmlFor="article-slug" className="text-xs font-semibold text-brand-dark">
                            Slug (URL)
                            {meta.isSlugLocked && (
                                <span className="ml-1.5 inline-flex items-center gap-0.5 rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-medium text-amber-700">
                                    <span className="material-symbols-outlined text-[11px]">lock</span>
                                    Terkunci
                                </span>
                            )}
                        </label>
                        <div className="relative">
                            <input
                                id="article-slug"
                                type="text"
                                value={form.slug}
                                onChange={(e) => updateSlug(e.target.value)}
                                disabled={meta.isSlugLocked}
                                className={`w-full rounded-lg border px-3 py-2 font-mono text-xs text-brand-dark
                  focus:outline-none focus:ring-2
                  ${meta.isSlugLocked
                                        ? "cursor-not-allowed bg-brand-dark/5 text-brand-dark/40"
                                        : fieldError("slug")
                                            ? "border-red-400 focus:ring-red-200"
                                            : "border-brand-border focus:border-brand-accent focus:ring-brand-accent/20"
                                    }`}
                            />
                            {/* Availability indicator */}
                            {!meta.isSlugLocked && form.slug.length >= 3 && (
                                <span className="absolute right-2 top-1/2 -translate-y-1/2">
                                    {status.slugChecking ? (
                                        <span className="material-symbols-outlined animate-spin text-sm text-brand-dark/30">progress_activity</span>
                                    ) : status.slugAvailable === true ? (
                                        <span className="material-symbols-outlined text-sm text-emerald-500">check_circle</span>
                                    ) : status.slugAvailable === false ? (
                                        <span className="material-symbols-outlined text-sm text-red-500">error</span>
                                    ) : null}
                                </span>
                            )}
                        </div>
                        <p className="text-[10px] text-brand-dark/30">
                            /knowledge/{form.slug || "..."}
                        </p>
                        {fieldError("slug") && (
                            <p className="text-xs text-red-500">{fieldError("slug")}</p>
                        )}
                        {!meta.isSlugLocked && status.slugAvailable === false && (
                            <p className="text-xs text-red-500">Slug sudah digunakan</p>
                        )}
                    </div>

                    {/* Category */}
                    <div className="space-y-1">
                        <label htmlFor="article-category" className="text-xs font-semibold text-brand-dark">
                            Kategori *
                        </label>
                        <select
                            id="article-category"
                            value={form.category}
                            onChange={(e) => updateField("category", e.target.value)}
                            className={`h-[38px] w-full rounded-lg border px-3 text-sm text-brand-dark
                focus:outline-none focus:ring-2
                ${fieldError("category")
                                    ? "border-red-400 focus:ring-red-200"
                                    : "border-brand-border focus:border-brand-accent focus:ring-brand-accent/20"
                                }`}
                        >
                            <option value="">Pilih kategori...</option>
                            {categories.map((cat) => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                        {fieldError("category") && (
                            <p className="text-xs text-red-500">{fieldError("category")}</p>
                        )}
                    </div>

                    {/* Zone */}
                    <div className="space-y-1 md:col-span-2">
                        <label htmlFor="article-zone" className="text-xs font-semibold text-brand-dark">
                            Zone Knowledge Hub
                            <span className="ml-1 font-normal text-brand-dark/40">
                                (wajib saat publish)
                            </span>
                        </label>
                        <select
                            id="article-zone"
                            value={form.zone || ""}
                            onChange={(e) => updateField("zone", e.target.value || null)}
                            className={`h-[38px] w-full rounded-lg border px-3 text-sm text-brand-dark
                focus:outline-none focus:ring-2
                ${fieldError("zone")
                                    ? "border-red-400 focus:ring-red-200"
                                    : "border-brand-border focus:border-brand-accent focus:ring-brand-accent/20"
                                }`}
                        >
                            <option value="">Pilih zone...</option>
                            {zones.map((z) => (
                                <option key={z} value={z}>{zoneLabels[z] || z}</option>
                            ))}
                        </select>
                        {form.zone && (
                            <p className="flex items-center gap-1 text-xs text-brand-accent">
                                <span className="material-symbols-outlined text-sm">visibility</span>
                                Artikel akan muncul di bagian &ldquo;{zoneLabels[form.zone]?.split("—")[0]?.trim()}&rdquo; halaman Knowledge Hub
                            </p>
                        )}
                        {fieldError("zone") && (
                            <p className="text-xs text-red-500">{fieldError("zone")}</p>
                        )}
                    </div>
                </div>
            </section>

            {/* ═══ Section 3: Media ═══ */}
            <section className="space-y-4 rounded-xl border border-brand-border bg-white p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-brand-dark">
                    <span className="material-symbols-outlined text-brand-accent text-lg">image</span>
                    Media
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    {/* Hero Image URL */}
                    <div className="space-y-1">
                        <label htmlFor="article-hero" className="text-xs font-semibold text-brand-dark">
                            Hero Image URL *
                        </label>
                        <input
                            id="article-hero"
                            type="text"
                            value={form.heroImage}
                            onChange={(e) => updateField("heroImage", e.target.value)}
                            placeholder="/images/knowledge/article-hero.webp"
                            className={`w-full rounded-lg border px-3 py-2 text-xs text-brand-dark
                focus:outline-none focus:ring-2
                ${fieldError("heroImage")
                                    ? "border-red-400 focus:ring-red-200"
                                    : "border-brand-border focus:border-brand-accent focus:ring-brand-accent/20"
                                }`}
                        />
                        {fieldError("heroImage") && (
                            <p className="text-xs text-red-500">{fieldError("heroImage")}</p>
                        )}
                    </div>

                    {/* Hero Image Alt */}
                    <div className="space-y-1">
                        <label htmlFor="article-hero-alt" className="text-xs font-semibold text-brand-dark">
                            Alt Text *
                        </label>
                        <input
                            id="article-hero-alt"
                            type="text"
                            value={form.heroImageAlt}
                            onChange={(e) => updateField("heroImageAlt", e.target.value)}
                            placeholder="Deskripsi gambar untuk aksesibilitas"
                            className={`w-full rounded-lg border px-3 py-2 text-xs text-brand-dark
                focus:outline-none focus:ring-2
                ${fieldError("heroImageAlt")
                                    ? "border-red-400 focus:ring-red-200"
                                    : "border-brand-border focus:border-brand-accent focus:ring-brand-accent/20"
                                }`}
                        />
                        {fieldError("heroImageAlt") && (
                            <p className="text-xs text-red-500">{fieldError("heroImageAlt")}</p>
                        )}
                    </div>

                    {/* Mobile Specimen */}
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-brand-dark">
                            Mobile Specimen Image
                            <span className="ml-1 font-normal text-brand-dark/40">(opsional)</span>
                        </label>
                        <input
                            type="text"
                            value={form.mobileSpecimenImage}
                            onChange={(e) => updateField("mobileSpecimenImage", e.target.value)}
                            placeholder="/images/knowledge/specimen.webp"
                            className="w-full rounded-lg border border-brand-border px-3 py-2 text-xs text-brand-dark focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/20"
                        />
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-brand-dark">
                            Mobile Specimen Label
                            <span className="ml-1 font-normal text-brand-dark/40">(opsional)</span>
                        </label>
                        <input
                            type="text"
                            value={form.mobileSpecimenLabel}
                            onChange={(e) => updateField("mobileSpecimenLabel", e.target.value)}
                            placeholder="Nama spesimen"
                            className="w-full rounded-lg border border-brand-border px-3 py-2 text-xs text-brand-dark focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/20"
                        />
                    </div>
                </div>

                {/* Image preview (if URL is provided) */}
                {form.heroImage && (
                    <div className="overflow-hidden rounded-lg border border-brand-border">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src={form.heroImage}
                            alt={form.heroImageAlt || "Preview"}
                            className="h-40 w-full object-cover"
                            onError={(e) => {
                                (e.target as HTMLImageElement).style.display = "none";
                            }}
                        />
                    </div>
                )}
            </section>

            {/* ═══ Section 4: Specs ═══ */}
            <section className="rounded-xl border border-brand-border bg-white p-5">
                <SpecsEditor
                    specs={form.specs}
                    error={fieldError("specs")}
                    onAdd={addSpec}
                    onRemove={removeSpec}
                    onUpdate={updateSpec}
                />
            </section>

            {/* ═══ Section 5: Publishing Options ═══ */}
            <section className="space-y-4 rounded-xl border border-brand-border bg-white p-5">
                <h3 className="flex items-center gap-2 text-sm font-bold text-brand-dark">
                    <span className="material-symbols-outlined text-brand-accent text-lg">tune</span>
                    Opsi Publikasi
                </h3>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {/* Featured toggle */}
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg border border-brand-border p-3 transition-colors hover:bg-brand-accent/5">
                        <input
                            type="checkbox"
                            checked={form.isFeatured}
                            onChange={(e) => updateField("isFeatured", e.target.checked)}
                            className="h-4 w-4 rounded border-brand-border text-brand-accent focus:ring-brand-accent/30"
                        />
                        <div>
                            <p className="text-xs font-semibold text-brand-dark">Artikel Unggulan</p>
                            <p className="text-[10px] text-brand-dark/40">Ditampilkan di featured section</p>
                        </div>
                    </label>

                    {/* Sort order */}
                    <div className="space-y-1">
                        <label className="text-xs font-semibold text-brand-dark">Urutan</label>
                        <input
                            type="number"
                            min={0}
                            value={form.sortOrder}
                            onChange={(e) => updateField("sortOrder", parseInt(e.target.value) || 0)}
                            className="w-full rounded-lg border border-brand-border px-3 py-2 text-sm text-brand-dark focus:border-brand-accent focus:outline-none focus:ring-2 focus:ring-brand-accent/20"
                        />
                    </div>

                    {/* Status indicator */}
                    <div className="flex items-center gap-2 rounded-lg border border-brand-border p-3">
                        <span className={`inline-block h-2.5 w-2.5 rounded-full ${form.isPublished ? "bg-emerald-500" : "bg-amber-400"}`} />
                        <div>
                            <p className="text-xs font-semibold text-brand-dark">
                                {form.isPublished ? "Published" : "Draft"}
                            </p>
                            {meta.publishedAt && (
                                <p className="text-[10px] text-brand-dark/40">
                                    Published: {new Date(meta.publishedAt).toLocaleDateString("id-ID")}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* ═══ Action Bar ═══ */}
            <div className="sticky bottom-0 flex items-center justify-between rounded-xl border border-brand-border bg-white/95 p-4 shadow-lg backdrop-blur-sm">
                <div className="flex items-center gap-2 text-xs text-brand-dark/40">
                    {status.isDirty && (
                        <>
                            <span className="material-symbols-outlined text-sm text-amber-500">circle</span>
                            Ada perubahan belum disimpan
                        </>
                    )}
                </div>

                <div className="flex items-center gap-3">
                    {onCancel && (
                        <button
                            type="button"
                            onClick={onCancel}
                            disabled={status.isSubmitting}
                            className="rounded-lg border border-brand-border px-4 py-2 text-sm font-medium text-brand-dark/60 transition-colors hover:bg-brand-dark/5 disabled:opacity-50"
                        >
                            Batal
                        </button>
                    )}

                    {/* Save Draft */}
                    <button
                        type="button"
                        onClick={() => onSubmit("draft")}
                        disabled={status.isSubmitting}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-brand-accent/30 bg-brand-accent/5 px-4 py-2 text-sm font-medium text-brand-accent transition-colors hover:bg-brand-accent/10 disabled:opacity-50"
                    >
                        {status.isSubmitting ? (
                            <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                        ) : (
                            <span className="material-symbols-outlined text-sm">save</span>
                        )}
                        Simpan Draft
                    </button>

                    {/* Publish */}
                    <button
                        type="button"
                        onClick={() => onSubmit("publish")}
                        disabled={status.isSubmitting}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-brand-accent px-5 py-2 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-accent/90 disabled:opacity-50"
                    >
                        {status.isSubmitting ? (
                            <span className="material-symbols-outlined animate-spin text-sm">progress_activity</span>
                        ) : (
                            <span className="material-symbols-outlined text-sm">publish</span>
                        )}
                        {meta.isEdit ? "Update & Publish" : "Publish"}
                    </button>
                </div>
            </div>
        </div>
    );
}
