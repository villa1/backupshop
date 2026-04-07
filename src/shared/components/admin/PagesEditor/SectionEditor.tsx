"use client";

import { useState, useTransition, useRef } from "react";
import { updatePageSection } from "@/shared/lib/actions/page-content-actions";
import { FieldRenderer } from "./FieldRenderer";
import { toast } from "sonner";

interface SectionEditorProps {
  pageKey: string;
  sectionKey: string;
  label: string;
  currentData: Record<string, unknown> | undefined;
  updatedAt: string | null;
}

export function SectionEditor({ pageKey, sectionKey, label, currentData, updatedAt }: SectionEditorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState<Record<string, unknown>>(currentData ?? {});
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  // Track the latest known updatedAt for optimistic locking
  const [lastUpdatedAt, setLastUpdatedAt] = useState(updatedAt);

  function handleFieldChange(fieldName: string, value: unknown) {
    setFormData((prev) => ({ ...prev, [fieldName]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const fd = new FormData();
    fd.set("pageKey", pageKey);
    fd.set("sectionKey", sectionKey);
    fd.set("data", JSON.stringify(formData));
    if (lastUpdatedAt) {
      fd.set("expectedUpdatedAt", lastUpdatedAt);
    }

    startTransition(async () => {
      const result = await updatePageSection(fd);
      if (result.success) {
        // Update local lock token with new timestamp from server
        if ("updatedAt" in result && typeof result.updatedAt === "string") {
          setLastUpdatedAt(result.updatedAt);
        }
        toast.success(`${label} berhasil disimpan`);
      } else {
        toast.error(result.error ?? "Gagal menyimpan");
      }
    });
  }

  return (
    <div className="border-brand-border overflow-hidden rounded-xl border bg-white">
      {/* Accordion Header */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="hover:bg-brand-bg/50 flex w-full items-center justify-between px-5 py-4 transition-colors"
      >
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-brand-accent text-lg">
            {isOpen ? "expand_less" : "expand_more"}
          </span>
          <span className="text-brand-dark text-sm font-semibold">{label}</span>
        </div>
        <span className="text-brand-dark/40 text-xs">{Object.keys(formData).length} fields</span>
      </button>

      {/* Accordion Body */}
      {isOpen && (
        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="border-brand-border space-y-4 border-t p-5"
        >
          <FieldRenderer data={formData} onChange={handleFieldChange} />

          <div className="border-brand-border/50 flex items-center gap-3 border-t pt-4">
            <button
              type="submit"
              disabled={isPending}
              className="bg-brand-accent hover:bg-brand-accent/90 rounded-lg px-5 py-2 text-sm font-semibold text-white transition-colors disabled:opacity-50"
            >
              {isPending ? "Menyimpan..." : "Simpan"}
            </button>
            <button
              type="button"
              onClick={() => {
                setFormData(currentData ?? {});
                toast.info("Perubahan direset");
              }}
              className="text-brand-dark/60 hover:text-brand-dark px-4 py-2 text-sm transition-colors"
            >
              Reset
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

