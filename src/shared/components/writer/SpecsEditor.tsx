"use client";

// ══════════════════════════════════════════════════════════════
// SpecsEditor — Dynamic JSON rows for article specifications
// ══════════════════════════════════════════════════════════════
// Each spec row: { icon: MaterialIcon, label: string, value: string }
// Controlled component — state lives in useArticleForm hook
// ══════════════════════════════════════════════════════════════

import type { SpecItem } from "@/shared/lib/schemas/article-schema";

// Common Material Symbols icons for plant articles
const COMMON_ICONS = [
    { value: "thermostat", label: "Suhu" },
    { value: "humidity_percentage", label: "Kelembapan" },
    { value: "light_mode", label: "Cahaya" },
    { value: "water_drop", label: "Air/Penyiraman" },
    { value: "eco", label: "Tanah/Media" },
    { value: "straighten", label: "Ukuran" },
    { value: "schedule", label: "Waktu" },
    { value: "warning", label: "Peringatan" },
    { value: "info", label: "Info" },
    { value: "science", label: "Ilmiah" },
    { value: "local_florist", label: "Tanaman" },
    { value: "pets", label: "Pet Safety" },
] as const;

type SpecsEditorProps = {
    specs: SpecItem[];
    maxSpecs?: number;
    error?: string;
    onAdd: () => void;
    onRemove: (index: number) => void;
    onUpdate: (index: number, field: keyof SpecItem, value: string) => void;
};

export function SpecsEditor({
    specs,
    maxSpecs = 6,
    error,
    onAdd,
    onRemove,
    onUpdate,
}: SpecsEditorProps) {
    const canAdd = specs.length < maxSpecs;
    const canRemove = specs.length > 1;

    return (
        <div className="space-y-3">
            {/* Header */}
            <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-brand-dark">
                    Spesifikasi Tanaman
                    <span className="text-brand-dark/50 ml-1 font-normal">
                        ({specs.length}/{maxSpecs})
                    </span>
                </label>
                {canAdd && (
                    <button
                        type="button"
                        onClick={onAdd}
                        className="inline-flex items-center gap-1 rounded-md bg-brand-accent/10 px-2.5 py-1 text-xs font-medium text-brand-accent transition-colors hover:bg-brand-accent/20"
                    >
                        <span className="material-symbols-outlined text-sm">add</span>
                        Tambah
                    </button>
                )}
            </div>

            {/* Rows */}
            <div className="space-y-2">
                {specs.map((spec, index) => (
                    <div
                        key={index}
                        className="grid grid-cols-[120px_1fr_1fr_32px] items-start gap-2 rounded-lg border border-brand-border bg-white p-2"
                    >
                        {/* Icon selector */}
                        <div className="space-y-1">
                            <select
                                value={spec.icon}
                                onChange={(e) => onUpdate(index, "icon", e.target.value)}
                                className="h-8 w-full rounded-md border border-brand-border bg-white px-2 text-xs text-brand-dark focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent/30"
                            >
                                <option value="">Icon...</option>
                                {COMMON_ICONS.map((ic) => (
                                    <option key={ic.value} value={ic.value}>
                                        {ic.label}
                                    </option>
                                ))}
                            </select>
                            {/* Preview icon */}
                            {spec.icon && (
                                <div className="flex items-center justify-center">
                                    <span className="material-symbols-outlined text-brand-accent text-lg">
                                        {spec.icon}
                                    </span>
                                </div>
                            )}
                        </div>

                        {/* Label */}
                        <input
                            type="text"
                            value={spec.label}
                            onChange={(e) => onUpdate(index, "label", e.target.value)}
                            placeholder="Label (cth: Suhu Ideal)"
                            className="h-8 w-full rounded-md border border-brand-border bg-white px-2 text-xs text-brand-dark placeholder:text-brand-dark/30 focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent/30"
                        />

                        {/* Value */}
                        <input
                            type="text"
                            value={spec.value}
                            onChange={(e) => onUpdate(index, "value", e.target.value)}
                            placeholder="Value (cth: 18–24°C)"
                            className="h-8 w-full rounded-md border border-brand-border bg-white px-2 text-xs text-brand-dark placeholder:text-brand-dark/30 focus:border-brand-accent focus:outline-none focus:ring-1 focus:ring-brand-accent/30"
                        />

                        {/* Remove button */}
                        {canRemove ? (
                            <button
                                type="button"
                                onClick={() => onRemove(index)}
                                className="flex h-8 w-8 items-center justify-center rounded-md text-red-400 transition-colors hover:bg-red-50 hover:text-red-600"
                                title="Hapus spesifikasi"
                            >
                                <span className="material-symbols-outlined text-lg">close</span>
                            </button>
                        ) : (
                            <div className="h-8 w-8" /> // spacer when can't remove
                        )}
                    </div>
                ))}
            </div>

            {/* Error */}
            {error && (
                <p className="text-xs text-red-500 flex items-center gap-1">
                    <span className="material-symbols-outlined text-sm">error</span>
                    {error}
                </p>
            )}

            {/* Help text */}
            <p className="text-xs text-brand-dark/40">
                Spesifikasi ditampilkan di sidebar artikel. Pilih icon, masukkan label dan nilai.
            </p>
        </div>
    );
}
