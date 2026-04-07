"use client";

// ══════════════════════════════════════════════════════════════
// useArticleForm — State model & logic for WriterArticleForm
// ══════════════════════════════════════════════════════════════
// Architecture Contract:
//   • State model is SEPARATE from UI (scalable to v3 rich editor)
//   • Derived state (slug, readTime) computed in real-time
//   • Slug locked when article already published
//   • Zone required when publishing
//   • Concurrency guard via expectedUpdatedAt
//   • Submit flow: 2 intents (draft vs publish)
// ══════════════════════════════════════════════════════════════

import { useState, useEffect, useCallback, useRef } from "react";
import { generateSlug } from "@/shared/lib/utils/slug-utils";
import { calculateReadTimeMinutes, formatReadTime } from "@/shared/lib/utils/read-time";
import { checkSlugAvailable, createArticle, updateArticle } from "@/shared/lib/actions/writer-actions";
import { ARTICLE_CATEGORIES, ARTICLE_ZONES, ZONE_LABELS } from "@/shared/lib/schemas/article-schema";
import type { SpecItem, ArticleZone } from "@/shared/lib/schemas/article-schema";

// ── Types ──

export type SubmitIntent = "draft" | "publish";

export type ArticleFormData = {
    // core
    title: string;
    subtitle: string;
    content: string;

    // derived (live preview)
    slug: string;
    readTimeDisplay: string;
    readTimeMinutes: number;

    // classification
    category: string;
    zone: string | null;

    // media
    heroImage: string;
    heroImageAlt: string;
    mobileSpecimenImage: string;
    mobileSpecimenLabel: string;

    // metadata
    specs: SpecItem[];

    // publishing
    isPublished: boolean;
    isFeatured: boolean;
    sortOrder: number;
};

export type ArticleFormMeta = {
    // edit mode context
    id?: string;
    isEdit: boolean;
    isSlugLocked: boolean;
    updatedAt?: string;
    publishedAt?: string;

    // author info (auto-resolved from StaffProfile)
    authorName: string;
};

export type ArticleFormStatus = {
    isSubmitting: boolean;
    isDirty: boolean;
    slugAvailable: boolean | null; // null = not checked yet
    slugChecking: boolean;
    errors: Record<string, string>;
};

type UseArticleFormReturn = {
    form: ArticleFormData;
    meta: ArticleFormMeta;
    status: ArticleFormStatus;

    // field updaters
    updateField: <K extends keyof ArticleFormData>(key: K, value: ArticleFormData[K]) => void;
    updateTitle: (title: string) => void;
    updateContent: (content: string) => void;
    updateSlug: (slug: string) => void;

    // specs management
    addSpec: () => void;
    removeSpec: (index: number) => void;
    updateSpec: (index: number, field: keyof SpecItem, value: string) => void;

    // submit
    handleSubmit: (intent: SubmitIntent) => Promise<{ success: boolean; error?: string; slugLocked?: boolean }>;

    // validation
    validateForPublish: () => Record<string, string>;

    // constants (pass-through for UI)
    categories: readonly string[];
    zones: readonly string[];
    zoneLabels: Record<string, string>;
};

// ── Initial State Factories ──

const createInitialForm = (): ArticleFormData => ({
    title: "",
    subtitle: "",
    content: "",
    slug: "",
    readTimeDisplay: "1 min read",
    readTimeMinutes: 1,
    category: "",
    zone: null,
    heroImage: "",
    heroImageAlt: "",
    mobileSpecimenImage: "",
    mobileSpecimenLabel: "",
    specs: [{ icon: "", label: "", value: "" }], // default 1 empty row
    isPublished: false,
    isFeatured: false,
    sortOrder: 0,
});

const createInitialMeta = (authorName: string): ArticleFormMeta => ({
    isEdit: false,
    isSlugLocked: false,
    authorName,
});

const createInitialStatus = (): ArticleFormStatus => ({
    isSubmitting: false,
    isDirty: false,
    slugAvailable: null,
    slugChecking: false,
    errors: {},
});

// ── Max Specs ──
const MAX_SPECS = 6;

// ── Hook ──

export function useArticleForm(options: {
    initialData?: Record<string, unknown>;
    authorName: string;
}): UseArticleFormReturn {
    const { initialData, authorName } = options;

    // State
    const [form, setForm] = useState<ArticleFormData>(() => {
        if (initialData) {
            return populateFromData(initialData);
        }
        return createInitialForm();
    });

    const [meta] = useState<ArticleFormMeta>(() => {
        if (initialData) {
            return {
                id: initialData.id as string,
                isEdit: true,
                isSlugLocked: !!(initialData.isPublished),
                updatedAt: initialData.updatedAt as string | undefined,
                publishedAt: initialData.publishedAt as string | undefined,
                authorName,
            };
        }
        return createInitialMeta(authorName);
    });

    const [status, setStatus] = useState<ArticleFormStatus>(createInitialStatus);

    // Ref for debounce timer
    const slugTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    // ── Field Updaters ──

    const markDirty = useCallback(() => {
        setStatus((s) => (s.isDirty ? s : { ...s, isDirty: true }));
    }, []);

    const updateField = useCallback(<K extends keyof ArticleFormData>(key: K, value: ArticleFormData[K]) => {
        setForm((prev) => ({ ...prev, [key]: value }));
        markDirty();
    }, [markDirty]);

    // ── Derived: Title → Slug (live, debounced availability check) ──

    const updateTitle = useCallback((title: string) => {
        setForm((prev) => {
            const updates: Partial<ArticleFormData> = { title };

            // Auto-generate slug only if slug is NOT locked (not yet published)
            if (!meta.isSlugLocked) {
                updates.slug = generateSlug(title);
            }

            return { ...prev, ...updates };
        });
        markDirty();
    }, [meta.isSlugLocked, markDirty]);

    // ── Derived: Content → ReadTime (live) ──

    const updateContent = useCallback((content: string) => {
        const minutes = calculateReadTimeMinutes(content);
        setForm((prev) => ({
            ...prev,
            content,
            readTimeMinutes: minutes,
            readTimeDisplay: formatReadTime(minutes),
        }));
        markDirty();
    }, [markDirty]);

    // ── Slug manual edit ──

    const updateSlug = useCallback((slug: string) => {
        if (meta.isSlugLocked) return; // hard lock

        const cleaned = slug.toLowerCase().replace(/[^a-z0-9-]/g, "");
        setForm((prev) => ({ ...prev, slug: cleaned }));
        markDirty();
    }, [meta.isSlugLocked, markDirty]);

    // ── Slug availability check (debounced) ──

    useEffect(() => {
        if (!form.slug || form.slug.length < 3) {
            setStatus((s) => ({ ...s, slugAvailable: null, slugChecking: false }));
            return;
        }

        if (meta.isSlugLocked) return; // no need to check locked slugs

        // Clear previous timer
        if (slugTimerRef.current) clearTimeout(slugTimerRef.current);

        setStatus((s) => ({ ...s, slugChecking: true }));

        slugTimerRef.current = setTimeout(async () => {
            try {
                const result = await checkSlugAvailable(form.slug, meta.id);
                setStatus((s) => ({
                    ...s,
                    slugAvailable: result.available,
                    slugChecking: false,
                }));
            } catch {
                setStatus((s) => ({ ...s, slugChecking: false }));
            }
        }, 500); // 500ms debounce

        return () => {
            if (slugTimerRef.current) clearTimeout(slugTimerRef.current);
        };
    }, [form.slug, meta.id, meta.isSlugLocked]);

    // ── Specs Management ──

    const addSpec = useCallback(() => {
        setForm((prev) => {
            if (prev.specs.length >= MAX_SPECS) return prev;
            return { ...prev, specs: [...prev.specs, { icon: "", label: "", value: "" }] };
        });
        markDirty();
    }, [markDirty]);

    const removeSpec = useCallback((index: number) => {
        setForm((prev) => {
            if (prev.specs.length <= 1) return prev; // minimum 1 row
            return { ...prev, specs: prev.specs.filter((_, i) => i !== index) };
        });
        markDirty();
    }, [markDirty]);

    const updateSpec = useCallback((index: number, field: keyof SpecItem, value: string) => {
        setForm((prev) => {
            const newSpecs = [...prev.specs];
            newSpecs[index] = { ...newSpecs[index], [field]: value };
            return { ...prev, specs: newSpecs };
        });
        markDirty();
    }, [markDirty]);

    // ── Validation ──

    const validateForPublish = useCallback((): Record<string, string> => {
        const errors: Record<string, string> = {};

        if (form.title.trim().length < 5) errors.title = "Judul minimal 5 karakter";
        if (form.subtitle.trim().length < 10) errors.subtitle = "Subtitle minimal 10 karakter";
        if (form.content.trim().length < 100) errors.content = "Konten minimal 100 karakter";
        if (!form.category) errors.category = "Pilih kategori";
        if (!form.heroImage.trim()) errors.heroImage = "Hero image wajib diisi";
        if (!form.heroImageAlt.trim()) errors.heroImageAlt = "Alt text wajib diisi";
        if (!form.slug || form.slug.length < 3) errors.slug = "Slug minimal 3 karakter";

        // Specs: all rows must be complete
        const hasInvalidSpec = form.specs.some((s) => !s.icon || !s.label || !s.value);
        if (hasInvalidSpec) errors.specs = "Semua spesifikasi harus diisi lengkap";
        if (form.specs.length === 0) errors.specs = "Minimal 1 spesifikasi";

        return errors;
    }, [form]);

    // ── Submit ──

    const handleSubmit = useCallback(async (intent: SubmitIntent) => {
        // Client-side validation first
        const errors = validateForPublish();

        // For publish: zone is mandatory
        if (intent === "publish" && !form.zone) {
            errors.zone = "Zone wajib dipilih sebelum publish";
        }

        // For draft: relax some checks (only title required)
        if (intent === "draft") {
            // Only block if title is completely empty
            const draftErrors: Record<string, string> = {};
            if (!form.title.trim()) draftErrors.title = "Judul wajib diisi";
            if (Object.keys(draftErrors).length > 0) {
                setStatus((s) => ({ ...s, errors: draftErrors }));
                return { success: false, error: draftErrors.title };
            }
        } else {
            // Publish: all errors matter
            if (Object.keys(errors).length > 0) {
                setStatus((s) => ({ ...s, errors }));
                const firstError = Object.values(errors)[0];
                return { success: false, error: firstError };
            }
        }

        setStatus((s) => ({ ...s, isSubmitting: true, errors: {} }));

        try {
            const payload = {
                title: form.title,
                slug: form.slug,
                subtitle: form.subtitle || "–",
                content: form.content || "<p>Konten akan ditambahkan.</p>",
                category: form.category || ARTICLE_CATEGORIES[0],
                zone: form.zone as ArticleZone | null,
                heroImage: form.heroImage || "/images/placeholder.jpg",
                heroImageAlt: form.heroImageAlt || form.title,
                mobileSpecimenImage: form.mobileSpecimenImage || null,
                mobileSpecimenLabel: form.mobileSpecimenLabel || null,
                specs: form.specs.filter((s) => s.icon && s.label && s.value),
                isPublished: intent === "publish",
                isFeatured: form.isFeatured,
                sortOrder: form.sortOrder,
            };

            let result;

            if (meta.isEdit && meta.id) {
                result = await updateArticle({
                    id: meta.id,
                    expectedUpdatedAt: meta.updatedAt,
                    ...payload,
                });
            } else {
                result = await createArticle(payload);
            }

            setStatus((s) => ({ ...s, isSubmitting: false }));

            if (result.success) {
                setStatus((s) => ({ ...s, isDirty: false }));
            }

            return {
                success: result.success,
                error: result.error,
                slugLocked: result.slugLocked,
            };
        } catch (err) {
            setStatus((s) => ({ ...s, isSubmitting: false }));
            console.error("[useArticleForm] Submit error:", err);
            return { success: false, error: "Terjadi kesalahan. Silakan coba lagi." };
        }
    }, [form, meta, validateForPublish]);

    return {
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
        validateForPublish,
        categories: ARTICLE_CATEGORIES,
        zones: ARTICLE_ZONES,
        zoneLabels: ZONE_LABELS,
    };
}

// ── Helper: populate form from existing article data ──

function populateFromData(data: Record<string, unknown>): ArticleFormData {
    const specs = Array.isArray(data.specs)
        ? (data.specs as SpecItem[]).map((s) => ({
            icon: s.icon || "",
            label: s.label || "",
            value: s.value || "",
        }))
        : [{ icon: "", label: "", value: "" }];

    const content = (data.content as string) || "";
    const minutes = calculateReadTimeMinutes(content);

    return {
        title: (data.title as string) || "",
        subtitle: (data.subtitle as string) || "",
        content,
        slug: (data.slug as string) || "",
        readTimeDisplay: formatReadTime(minutes),
        readTimeMinutes: minutes,
        category: (data.category as string) || "",
        zone: (data.zone as string | null) ?? null,
        heroImage: (data.heroImage as string) || "",
        heroImageAlt: (data.heroImageAlt as string) || "",
        mobileSpecimenImage: (data.mobileSpecimenImage as string) || "",
        mobileSpecimenLabel: (data.mobileSpecimenLabel as string) || "",
        specs,
        isPublished: !!(data.isPublished),
        isFeatured: !!(data.isFeatured),
        sortOrder: (data.sortOrder as number) || 0,
    };
}
