"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { toast } from "sonner";
import { Save, Loader2, Pencil, X } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import {
    fetchSettingsAction,
    updateSettingAction,
} from "@/shared/lib/actions/settings-actions";
import { SETTING_DEFAULTS, type SettingKey } from "@/shared/lib/validations/settings";

// ══════════════════════════════════════════════════════════════
// SettingsSection — Admin Store Configuration (Phase 7.3 Hardened)
// ══════════════════════════════════════════════════════════════
// Features:
//   1. Real persistence (DB-backed via SiteSetting model)
//   2. Optimistic locking (expectedUpdatedAt check prevents silent overwrites)
//   3. Dirty state detection (Save disabled if no changes made)
//   4. Per-group editing (edit one section at a time)
//
// ⚠️ This is STORE CONFIG (Pengaturan), NOT Page CMS (Pages Setting).

type SettingGroup = {
    key: SettingKey;
    title: string;
    icon: string;
    fields: { fieldKey: string; label: string; icon: string }[];
};

const SETTING_GROUPS: SettingGroup[] = [
    {
        key: "shop",
        title: "Toko",
        icon: "storefront",
        fields: [
            { fieldKey: "name", label: "Nama Toko", icon: "storefront" },
            { fieldKey: "email", label: "Email", icon: "email" },
            { fieldKey: "phone", label: "Telepon", icon: "phone" },
            { fieldKey: "address", label: "Alamat", icon: "location_on" },
        ],
    },
    {
        key: "shipping",
        title: "Pengiriman",
        icon: "local_shipping",
        fields: [
            { fieldKey: "couriers", label: "Kurir Aktif", icon: "local_shipping" },
            { fieldKey: "freeThreshold", label: "Gratis Ongkir", icon: "redeem" },
            { fieldKey: "insurance", label: "Asuransi", icon: "shield" },
        ],
    },
    {
        key: "payment",
        title: "Pembayaran",
        icon: "account_balance",
        fields: [
            { fieldKey: "banks", label: "Transfer Bank", icon: "account_balance" },
            { fieldKey: "ewallets", label: "E-Wallet", icon: "wallet" },
        ],
    },
];

type SettingsData = Record<string, { value: Record<string, string>; updatedAt: string }>;

export function SettingsSection() {
    const [settings, setSettings] = useState<SettingsData | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [editingGroup, setEditingGroup] = useState<SettingKey | null>(null);
    const [editValues, setEditValues] = useState<Record<string, string>>({});
    const [originalValues, setOriginalValues] = useState<Record<string, string>>({});
    const [isSaving, setIsSaving] = useState(false);

    const loadSettings = useCallback(async () => {
        try {
            const data = await fetchSettingsAction();
            setSettings(data);
        } catch {
            toast.error("Gagal memuat pengaturan");
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        loadSettings();
    }, [loadSettings]);

    // Dirty state: compare current edits against original values
    const isDirty = useMemo(() => {
        if (!editingGroup) return false;
        return Object.keys(editValues).some(
            (k) => editValues[k] !== originalValues[k]
        );
    }, [editValues, originalValues, editingGroup]);

    const handleEdit = (group: SettingGroup) => {
        const currentValues = settings?.[group.key]?.value ?? SETTING_DEFAULTS[group.key];
        const snapshot = { ...currentValues };
        setEditValues(snapshot);
        setOriginalValues(snapshot);
        setEditingGroup(group.key);
    };

    const handleCancel = () => {
        if (isDirty) {
            if (!confirm("Ada perubahan yang belum disimpan. Yakin buang perubahan?")) return;
        }
        setEditingGroup(null);
        setEditValues({});
        setOriginalValues({});
    };

    const handleSave = async (groupKey: SettingKey) => {
        setIsSaving(true);

        const result = await updateSettingAction({
            key: groupKey,
            value: editValues,
            expectedUpdatedAt: settings?.[groupKey]?.updatedAt ?? null,
        });

        setIsSaving(false);

        if (result.success) {
            toast.success("Pengaturan berhasil disimpan");
            setEditingGroup(null);
            setEditValues({});
            setOriginalValues({});
            loadSettings();
        } else {
            toast.error(result.error || "Gagal menyimpan pengaturan");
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
        <div className="max-w-2xl space-y-6">
            {SETTING_GROUPS.map((group) => {
                const isEditing = editingGroup === group.key;
                const currentValues = settings?.[group.key]?.value ?? SETTING_DEFAULTS[group.key];

                return (
                    <div key={group.key} className="border-brand-border rounded-xl border bg-white p-5">
                        <div className="mb-4 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <span className="material-symbols-outlined text-brand-accent text-lg">
                                    {group.icon}
                                </span>
                                <h3 className="text-brand-dark text-sm font-bold">{group.title}</h3>
                            </div>
                            {!isEditing ? (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => handleEdit(group)}
                                    className="text-brand-accent hover:text-brand-accent text-xs"
                                >
                                    <Pencil className="mr-1 h-3.5 w-3.5" />
                                    Edit
                                </Button>
                            ) : (
                                <div className="flex items-center gap-2">
                                    {isDirty && (
                                        <span className="text-2xs text-amber-600 font-medium">Belum disimpan</span>
                                    )}
                                    <Button
                                        variant="ghost"
                                        size="sm"
                                        onClick={handleCancel}
                                        disabled={isSaving}
                                        className="text-xs"
                                    >
                                        <X className="mr-1 h-3.5 w-3.5" />
                                        Batal
                                    </Button>
                                    <Button
                                        size="sm"
                                        onClick={() => handleSave(group.key)}
                                        disabled={isSaving || !isDirty}
                                        className="text-xs"
                                    >
                                        {isSaving ? (
                                            <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" />
                                        ) : (
                                            <Save className="mr-1 h-3.5 w-3.5" />
                                        )}
                                        {isSaving ? "Menyimpan..." : "Simpan"}
                                    </Button>
                                </div>
                            )}
                        </div>

                        <div className="space-y-0">
                            {group.fields.map((field) => (
                                <div
                                    key={field.fieldKey}
                                    className="border-brand-border/30 flex items-center justify-between border-b py-3 last:border-0"
                                >
                                    <div className="flex items-center gap-3">
                                        <span className="material-symbols-outlined text-brand-dark/30 text-lg">
                                            {field.icon}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <p className="text-brand-dark/50 text-xs">{field.label}</p>
                                            {isEditing ? (
                                                <Input
                                                    value={editValues[field.fieldKey] ?? ""}
                                                    onChange={(e) =>
                                                        setEditValues((prev) => ({
                                                            ...prev,
                                                            [field.fieldKey]: e.target.value,
                                                        }))
                                                    }
                                                    className="mt-1 text-sm"
                                                />
                                            ) : (
                                                <p className="text-brand-dark text-sm font-medium">
                                                    {currentValues[field.fieldKey] ?? "—"}
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
