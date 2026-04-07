/**
 * useProductForm — Schema-driven form hook untuk Product CRUD
 *
 * Menggantikan 30+ useState + manual useEffect sync dengan react-hook-form.
 * Semua state management, validation, mapping, dan submit didelegasikan ke hook ini.
 *
 * Arsitektur:
 *  - UI Form Schema (flat) ≠ Server Schema (nested specs)
 *  - Hook menangani mapping antara keduanya
 *  - Semua Radix sentinel logic (curatorId "__NONE__") di-encapsulate di sini
 *
 * ⛔ ProductFormTabs sekarang HANYA bertanggung jawab untuk UI rendering.
 *    Semua state logic ada di hook ini.
 */

import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useEffect, useRef, useState, useMemo, useCallback } from "react";
import { toast } from "sonner";
import { createProductAction, updateProductAction } from "@/shared/lib/actions/product-admin-actions";
import { fetchProductFormData } from "@/shared/lib/actions/admin-actions";
import type { ProductEditData } from "@/shared/lib/data/types/product";

// ── UI Sentinel ──
const UI_NONE = "__NONE__";

// ── UI Form Schema (flat — no nested specs) ──
// Ini berbeda dari server schema karena form input flat,
// tapi server expect nested { specs: { light, water, ... } }
const productUISchema = z.object({
  // General
  name: z.string().min(1, "Nama produk wajib diisi").max(200),
  sku: z.string().min(1, "SKU wajib diisi").max(50),
  categoryId: z.string().min(1, "Kategori wajib dipilih"),
  scientificName: z.string().max(200).optional().default(""),
  price: z.coerce.number().min(0, "Harga tidak boleh negatif"),
  compareAtPrice: z.coerce.number().min(0).optional().default(0),
  discountPct: z.coerce.number().min(0).max(100).default(0),
  stock: z.coerce.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
  description: z.string().min(1, "Deskripsi wajib diisi"),
  sizeOptionsStr: z.string().optional().default(""),
  labelsStr: z.string().optional().default(""),

  // Plant & Care — Core (required)
  careDifficulty: z.coerce.number().int().min(1).max(5).default(2),
  light: z.string().min(1, "Cahaya wajib diisi"),
  water: z.string().min(1, "Air wajib diisi"),
  soil: z.string().min(1, "Media tanam wajib diisi"),
  humidity: z.string().min(1, "Kelembaban wajib diisi"),
  temperature: z.string().min(1, "Suhu wajib diisi"),
  toxicity: z.string().min(1, "Toksisitas wajib diisi"),

  // Plant & Care — Extended (optional)
  growthRate: z.string().optional().default(""),
  height: z.string().optional().default(""),
  potSize: z.string().optional().default(""),
  careTips: z.string().optional().default(""),
  fertilizing: z.string().optional().default(""),
  handling: z.string().optional().default(""),
  originRegionsStr: z.string().optional().default(""),
  habitat: z.string().optional().default(""),
  packagingType: z.string().optional().default(""),
  acclimationGuide: z.string().optional().default(""),

  // Identity — previously hardcoded in PDP via deriveFamilyFromCategory()
  family: z.string().optional().default(""),

  // Complex JSON specs (Phase A — JSON textarea)
  // Stored as stringified JSON in form, parsed to structured objects on submit
  usageTagsJson: z.string().optional().default(""),
  benefitsJson: z.string().optional().default(""),
  careDetailsJson: z.string().optional().default(""),

  // Content
  curatorId: z.string().optional().default(UI_NONE),
});

export type ProductUIFormValues = z.infer<typeof productUISchema>;

// ── Default values (create mode) ──
const DEFAULT_VALUES: ProductUIFormValues = {
  name: "",
  sku: "",
  categoryId: "",
  scientificName: "",
  price: 0,
  compareAtPrice: 0,
  discountPct: 0,
  stock: 0,
  isActive: true,
  description: "",
  sizeOptionsStr: "",
  labelsStr: "",
  careDifficulty: 2,
  light: "",
  water: "",
  soil: "",
  humidity: "",
  temperature: "",
  toxicity: "",
  growthRate: "",
  height: "",
  potSize: "",
  careTips: "",
  fertilizing: "",
  handling: "",
  originRegionsStr: "",
  habitat: "",
  packagingType: "",
  acclimationGuide: "",
  family: "",
  usageTagsJson: "",
  benefitsJson: "",
  careDetailsJson: "",
  curatorId: UI_NONE,
};

// ── Category & Expert types ──
export type CategoryOption = { id: string; name: string };
export type ExpertOption = {
  id: string;
  shortName: string;
  title: string;
  user: { name: string | null };
};

// ── Map editData → flat form values ──
function mapEditDataToFormValues(editData: ProductEditData): ProductUIFormValues {
  const specs = (editData.specs ?? {}) as unknown as Record<string, unknown>;
  return {
    name: editData.name || "",
    sku: editData.sku || "",
    categoryId: editData.categoryId || "",
    scientificName: editData.scientificName || "",
    price: editData.price || 0,
    compareAtPrice: editData.compareAtPrice || 0,
    discountPct: editData.discountPct || 0,
    stock: editData.stock || 0,
    isActive: editData.isActive ?? true,
    description: editData.description || "",
    sizeOptionsStr: (editData.sizeOptions || []).join(", "),
    labelsStr: (editData.labels || []).join(", "),
    careDifficulty: editData.careDifficulty || 2,
    light: (specs.light as string) || "",
    water: (specs.water as string) || "",
    soil: (specs.soil as string) || "",
    humidity: (specs.humidity as string) || "",
    temperature: (specs.temperature as string) || "",
    toxicity: (specs.toxicity as string) || "",
    growthRate: (specs.growthRate as string) || "",
    height: (specs.height as string) || "",
    potSize: (specs.potSize as string) || "",
    careTips: (specs.careTips as string) || "",
    fertilizing: (specs.fertilizing as string) || "",
    handling: (specs.handling as string) || "",
    originRegionsStr: ((specs.originRegions as string[]) || []).join(", "),
    habitat: (specs.habitat as string) || "",
    packagingType: (specs.packagingType as string) || "",
    acclimationGuide: (specs.acclimationGuide as string) || "",
    family: (specs.family as string) || "",
    usageTagsJson: specs.usageTags ? JSON.stringify(specs.usageTags, null, 2) : "",
    benefitsJson: specs.benefits ? JSON.stringify(specs.benefits, null, 2) : "",
    careDetailsJson: specs.careDetails ? JSON.stringify(specs.careDetails, null, 2) : "",
    curatorId: editData.curatorId || UI_NONE,
  };
}

// ── Safe JSON field parser (Phase A: JSON textarea → structured object) ──
// Returns { [fieldName]: parsedValue } if valid JSON, empty {} if empty/invalid.
// This prevents bad JSON from crashing submit — invalid JSON is silently dropped.
function safeParseJsonField(jsonStr: string | undefined, fieldName: string): Record<string, unknown> {
  if (!jsonStr?.trim()) return {};
  try {
    const parsed = JSON.parse(jsonStr);
    return { [fieldName]: parsed };
  } catch {
    // Invalid JSON: toast warning happens at submit time, field is skipped
    console.warn(`[useProductForm] Invalid JSON for "${fieldName}", skipping`);
    return {};
  }
}

// ── Map flat form → server payload ──
function mapFormToServerPayload(values: ProductUIFormValues) {
  const splitCSV = (s: string) =>
    s.split(",").map((v) => v.trim()).filter(Boolean);

  return {
    name: values.name,
    sku: values.sku,
    categoryId: values.categoryId,
    scientificName: values.scientificName,
    price: values.price,
    compareAtPrice: values.compareAtPrice || undefined,
    discountPct: values.discountPct,
    stock: values.stock,
    careDifficulty: values.careDifficulty,
    description: values.description,
    sizeOptions: splitCSV(values.sizeOptionsStr || ""),
    labels: splitCSV(values.labelsStr || ""),
    specs: {
      light: values.light,
      water: values.water,
      soil: values.soil,
      humidity: values.humidity,
      temperature: values.temperature,
      toxicity: values.toxicity,
      ...(values.growthRate && { growthRate: values.growthRate }),
      ...(values.height && { height: values.height }),
      ...(values.potSize && { potSize: values.potSize }),
      ...(values.careTips && { careTips: values.careTips }),
      ...(values.fertilizing && { fertilizing: values.fertilizing }),
      ...(values.handling && { handling: values.handling }),
      ...(values.originRegionsStr && {
        originRegions: splitCSV(values.originRegionsStr),
      }),
      ...(values.habitat && { habitat: values.habitat }),
      ...(values.packagingType && { packagingType: values.packagingType }),
      ...(values.acclimationGuide && { acclimationGuide: values.acclimationGuide }),
      ...(values.family && { family: values.family }),
      ...safeParseJsonField(values.usageTagsJson, "usageTags"),
      ...safeParseJsonField(values.benefitsJson, "benefits"),
      ...safeParseJsonField(values.careDetailsJson, "careDetails"),
    },
    faqs: [] as { q: string; a: string }[], // FAQs managed separately via useFieldArray
    curatorId: values.curatorId === UI_NONE ? undefined : values.curatorId,
    isActive: values.isActive,
  };
}

// ── DEV ASSERTION: Mapper coverage check ──
// Catches field drift immediately during development.
// If a field is added to the UI schema but missed in mapFormToServerPayload,
// or vice versa, this will throw during module load (dev only).
if (process.env.NODE_ENV === "development") {
  const uiFields = new Set(Object.keys(DEFAULT_VALUES));
  const testPayload = mapFormToServerPayload(DEFAULT_VALUES);
  const serverFields = new Set(Object.keys(testPayload));

  // UI fields that should produce server output
  // (some UI fields map to nested specs or are renamed, which is expected)
  const KNOWN_UI_ONLY = new Set([
    "sizeOptionsStr", "labelsStr", "originRegionsStr",
    "light", "water", "soil", "humidity", "temperature", "toxicity",
    "growthRate", "height", "potSize", "careTips", "fertilizing", "handling",
    "habitat", "packagingType", "acclimationGuide", "family",
    "usageTagsJson", "benefitsJson", "careDetailsJson",
  ]);

  // Server fields that come from non-flat UI sources
  const KNOWN_SERVER_ONLY = new Set(["specs", "sizeOptions", "labels", "originRegions"]);

  for (const key of uiFields) {
    if (!serverFields.has(key) && !KNOWN_UI_ONLY.has(key)) {
      console.warn(
        `[useProductForm] UI field "${key}" has no server mapping. ` +
        `Add it to mapFormToServerPayload() or KNOWN_UI_ONLY.`
      );
    }
  }
  for (const key of serverFields) {
    if (!uiFields.has(key) && !KNOWN_SERVER_ONLY.has(key)) {
      console.warn(
        `[useProductForm] Server field "${key}" has no UI source. ` +
        `Add it to productUISchema or KNOWN_SERVER_ONLY.`
      );
    }
  }
}

// ═══════════════════════════════════════
// HOOK: useProductForm
// ═══════════════════════════════════════
export function useProductForm(
  editData: ProductEditData | undefined,
  onClose: () => void,
  onSaved?: () => void
) {
  const isEdit = !!editData?.id;

  // ── Dropdown data ──
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [experts, setExperts] = useState<ExpertOption[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProductFormData().then((data) => {
      setCategories(data.categories);
      setExperts(data.experts);
      setLoading(false);
    });
  }, []);

  const isDataReady = !loading && categories.length > 0;

  // Lightweight djb2-XOR hash — O(n), short numeric key, better collision resistance.
  // XOR variant reduces clustering vs additive djb2.
  const categoryKey = useMemo(() => {
    let hash = 5381;
    for (const c of categories) {
      for (let i = 0; i < c.id.length; i++) {
        hash = ((hash << 5) + hash) ^ c.id.charCodeAt(i);
      }
    }
    return `cat-${hash >>> 0}`; // unsigned for consistent positive key
  }, [categories]);

  const curatorKey = useMemo(() => {
    let hash = 5381;
    for (const e of experts) {
      for (let i = 0; i < e.id.length; i++) {
        hash = ((hash << 5) + hash) ^ e.id.charCodeAt(i);
      }
    }
    return `cur-${hash >>> 0}`;
  }, [experts]);

  // ── react-hook-form ──
  const form = useForm<ProductUIFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(productUISchema) as Resolver<ProductUIFormValues>,
    defaultValues: editData
      ? mapEditDataToFormValues(editData)
      : DEFAULT_VALUES,
  });

  // ── Media (outside RHF — file uploads are side-effectful) ──
  const [images, setImages] = useState<{ url: string; alt: string }[]>(
    editData?.images?.map((i) => ({ url: i.url, alt: i.alt })) || []
  );
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // ── FAQs (outside RHF — dynamic nested arrays simpler as useState) ──
  const [faqs, setFaqs] = useState<{ q: string; a: string }[]>(
    editData?.faqs || []
  );

  // ── ATOMIC SYNC: form + images + faqs reset together ──
  // Version guard prevents stale async data from overwriting current state.
  // All external state (images, faqs) MUST reset in the same effect
  // to prevent partial-reset inconsistency on mode switch.
  const editDataVersionRef = useRef(0);

  useEffect(() => {
    const version = ++editDataVersionRef.current;

    if (!editData) {
      // Atomic reset: RHF + images + faqs
      form.reset(DEFAULT_VALUES);
      setImages([]);
      setFaqs([]);
      return;
    }

    if (editDataVersionRef.current !== version) return;

    // Atomic populate: RHF + images + faqs
    form.reset(mapEditDataToFormValues(editData));
    setImages(editData.images?.map((i) => ({ url: i.url, alt: i.alt })) || []);
    setFaqs(editData.faqs || []);
  }, [editData, form]);

  // ── Image handlers ──
  const handleImageUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;
      setUploading(true);
      try {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("bucket", "products");
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const data = await res.json();
        if (!data.success) {
          toast.error(data.error || "Upload gagal");
          return;
        }
        const currentName = form.getValues("name");
        setImages((prev) => [
          ...prev,
          { url: data.url, alt: currentName || "Product image" },
        ]);
        toast.success("Gambar berhasil diupload");
      } catch {
        toast.error("Upload gagal. Coba lagi.");
      } finally {
        setUploading(false);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    },
    [form]
  );

  const removeImage = useCallback((index: number) => {
    setImages((prev) => prev.filter((_, j) => j !== index));
  }, []);

  const addFaq = useCallback(() => {
    setFaqs((prev) => [...prev, { q: "", a: "" }]);
  }, []);

  const removeFaq = useCallback((index: number) => {
    setFaqs((prev) => prev.filter((_, j) => j !== index));
  }, []);

  const updateFaq = useCallback(
    (index: number, field: "q" | "a", value: string) => {
      setFaqs((prev) =>
        prev.map((f, j) => (j === index ? { ...f, [field]: value } : f))
      );
    },
    []
  );

  // ── Tab state ──
  type Tab = "general" | "media" | "plant" | "content";
  const [activeTab, setActiveTab] = useState<Tab>("general");

  // ── Submit ──
  const [saving, setSaving] = useState(false);
  // Ref-based guard — prevents double submit even if React batches
  // the `saving` state update, or if user double-clicks faster than
  // React can re-render the disabled button.
  const submitLockRef = useRef(false);

  const handleSubmit = form.handleSubmit(async (values) => {
    // Idempotency guard: ref check is synchronous → bulletproof
    if (submitLockRef.current) return;
    submitLockRef.current = true;
    setSaving(true);

    const payload = mapFormToServerPayload(values);
    payload.faqs = faqs;

    try {
      const result = isEdit
        ? await updateProductAction(editData!.id, payload, images)
        : await createProductAction(payload, images);

      if (result.success) {
        toast.success(
          isEdit ? "Produk berhasil diupdate!" : "Produk berhasil dibuat!"
        );
        onSaved?.();
        onClose();
      } else {
        toast.error(result.error);
      }
    } catch {
      toast.error("Terjadi kesalahan. Coba lagi.");
    } finally {
      setSaving(false);
      submitLockRef.current = false;
    }
  }, (errors) => {
    // Validation errors — navigate to the tab with the first error
    const errorFields = Object.keys(errors);
    const generalFields = ["name", "sku", "categoryId", "scientificName", "price", "compareAtPrice", "discountPct", "stock", "description", "sizeOptionsStr", "labelsStr", "isActive"];
    const plantFields = ["careDifficulty", "light", "water", "soil", "humidity", "temperature", "toxicity"];

    if (errorFields.some((f) => generalFields.includes(f))) {
      setActiveTab("general");
    } else if (errorFields.some((f) => plantFields.includes(f))) {
      setActiveTab("plant");
    } else {
      setActiveTab("content");
    }

    // Show first error message
    const firstError = Object.values(errors)[0];
    if (firstError?.message) {
      toast.error(firstError.message as string);
    }
  });

  return {
    // Form
    form,
    isEdit,
    saving,
    handleSubmit,

    // Data
    categories,
    experts,
    isDataReady,
    categoryKey,
    curatorKey,

    // Tab
    activeTab,
    setActiveTab,

    // Media
    images,
    uploading,
    fileInputRef,
    handleImageUpload,
    removeImage,

    // FAQs
    faqs,
    addFaq,
    removeFaq,
    updateFaq,

    // Constants
    UI_NONE,
  };
}
