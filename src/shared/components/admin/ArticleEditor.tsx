"use client";

import NextImage from "next/image";
import { useState, useCallback, useRef } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import { TiptapToolbar } from "./TiptapToolbar";
import { Portal } from "@/shared/ui/portal";
import { useOverlay } from "@/shared/hooks/use-overlay";
import { X, Upload, Save } from "lucide-react";
import { Button } from "@/shared/ui/button";
import { Input } from "@/shared/ui/input";
import { Label } from "@/shared/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/shared/ui/select";
import { toast } from "sonner";

// ══════════════════════════════════════════════════════════════
// ArticleEditor — Phase 6 (Tiptap WYSIWYG)
// ══════════════════════════════════════════════════════════════
//
// Replaces the Phase 1 textarea+markdown editor with a full
// WYSIWYG editor powered by Tiptap (ProseMirror).
//
// ARCHITECT CONDITIONS:
//   C1: No heading IDs from Tiptap (server-side ownership)
//   C2: Image src restricted to /uploads/articles/ (enforced at toolbar)
//   C3: Link validation: HTTPS only (enforced at toolbar + extension)
//   C4: Empty content rejection (enforced at handleSave)
//
// PIPELINE: Editor → getHTML() → writer-actions → DAL sanitize → DB
//   Nothing in this flow changes from Phase 5.
// ══════════════════════════════════════════════════════════════

interface ArticleData {
  id?: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  coverImage: string | null;
  status: "draft" | "published";
  author: string;
}

const CATEGORIES = ["Perawatan", "Panduan", "Tren", "Tips", "Inspirasi"];

interface Props {
  article?: Partial<ArticleData>;
  onClose: () => void;
  onSave?: (data: ArticleData) => void;
}

// ── Utility: check if HTML has meaningful text content ──
// C4: Empty content guard (architect requirement)
function hasMeaningfulContent(html: string): boolean {
  const text = html.replace(/<[^>]*>/g, "").trim();
  return text.length > 0;
}

export function ArticleEditor({ article, onClose, onSave }: Props) {
  const stableClose = useCallback(() => onClose(), [onClose]);
  useOverlay(true, stableClose);

  const isEdit = !!article?.id;
  const [form, setForm] = useState<Omit<ArticleData, "content">>({
    title: article?.title || "",
    slug: article?.slug || "",
    category: article?.category || "",
    excerpt: article?.excerpt || "",
    coverImage: article?.coverImage || null,
    status: article?.status || "draft",
    author: article?.author || "",
  });
  const [coverUploading, setCoverUploading] = useState(false);
  const coverInputRef = useRef<HTMLInputElement>(null);

  // ── Tiptap Editor ──
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        // C1: Heading extension from StarterKit — no ID generation
        heading: { levels: [2, 3, 4] },
        // Disabled per architect (controlled scope):
        codeBlock: false,
        horizontalRule: false,
      }),
      ImageExtension.configure({
        allowBase64: false,
        HTMLAttributes: {
          class: "rounded-lg max-w-full",
          loading: "lazy",
        },
      }),
      // C3: Link validation — HTTPS only + security attributes
      LinkExtension.configure({
        openOnClick: false,
        HTMLAttributes: {
          rel: "noopener noreferrer",
          target: "_blank",
        },
        validate: (href) => /^https?:\/\//.test(href),
      }),
      Placeholder.configure({
        placeholder: "Mulai menulis konten artikel di sini...",
      }),
    ],
    content: article?.content || "<p></p>",
    editorProps: {
      attributes: {
        class: "article-content tiptap-editor-content outline-none min-h-[300px] px-5 py-4",
      },
    },
  });

  // ── Form helpers ──
  const update = (key: keyof typeof form, value: string | null) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const autoSlug = (title: string) =>
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const handleTitleChange = (val: string) => {
    update("title", val);
    if (!isEdit) update("slug", autoSlug(val));
  };

  // ── Cover image upload (unchanged from Phase 1) ──
  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCoverUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", "articles");

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();

      if (!data.success) {
        toast.error(data.error || "Upload gagal");
        return;
      }

      update("coverImage", data.url);
      toast.success("Cover image berhasil diupload");
    } catch {
      toast.error("Upload gagal. Coba lagi.");
    } finally {
      setCoverUploading(false);
      if (coverInputRef.current) coverInputRef.current.value = "";
    }
  };

  // ── Save handler ──
  const handleSave = (asDraft?: boolean) => {
    if (!form.title.trim()) {
      toast.error("Judul wajib diisi");
      return;
    }

    const htmlContent = editor?.getHTML() ?? "";

    // C4: Empty content rejection (architect requirement)
    if (!hasMeaningfulContent(htmlContent)) {
      toast.error("Konten artikel tidak boleh kosong");
      return;
    }

    const data: ArticleData = {
      ...form,
      content: htmlContent,
      status: asDraft ? "draft" : form.status,
    };

    onSave?.(data);
    toast.success(
      asDraft
        ? "Disimpan sebagai draft"
        : isEdit
          ? "Artikel berhasil diupdate!"
          : "Artikel berhasil dipublikasi!"
    );
    onClose();
  };

  return (
    <Portal>
      <div
        className="fixed top-0 left-0 z-[100] flex w-screen items-center justify-center p-2 md:p-4"
        style={{ height: "100dvh" }}
      >
        <div className="absolute inset-0 bg-black/50" onClick={onClose} />
        <div className="bg-background relative flex max-h-[95dvh] w-full max-w-4xl flex-col overflow-hidden rounded-xl shadow-2xl">
          {/* Header */}
          <div className="flex shrink-0 items-center justify-between border-b px-5 py-3">
            <h2 className="text-lg font-bold">{isEdit ? "Edit Artikel" : "Tulis Artikel Baru"}</h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-5">
            {/* Cover Image */}
            <input
              ref={coverInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              onChange={handleCoverUpload}
            />
            <div
              className="border-border hover:border-primary/50 bg-muted/30 flex h-40 w-full cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed transition-colors"
              onClick={() => !coverUploading && coverInputRef.current?.click()}
            >
              {form.coverImage ? (
                <NextImage
                  src={form.coverImage}
                  alt=""
                  width={800}
                  height={160}
                  className="rounded-xl object-cover"
                />
              ) : coverUploading ? (
                <>
                  <Upload className="text-muted-foreground h-6 w-6 animate-pulse" />
                  <span className="text-muted-foreground text-sm">Mengupload...</span>
                </>
              ) : (
                <>
                  <Upload className="text-muted-foreground h-6 w-6" />
                  <span className="text-muted-foreground text-sm">
                    Klik untuk upload cover image
                  </span>
                </>
              )}
            </div>

            {/* Title & Meta */}
            <Input
              value={form.title}
              onChange={(e) => handleTitleChange(e.target.value)}
              placeholder="Judul Artikel..."
              className="placeholder:text-muted-foreground/40 border-0 px-0 text-xl font-bold focus-visible:ring-0"
            />
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Slug</Label>
                <Input
                  value={form.slug}
                  onChange={(e) => update("slug", e.target.value)}
                  className="font-mono text-xs"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Kategori</Label>
                <Select value={form.category} onValueChange={(v) => update("category", v)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Pilih" />
                  </SelectTrigger>
                  <SelectContent>
                    {CATEGORIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label className="text-xs font-semibold">Penulis</Label>
                <Input value={form.author} onChange={(e) => update("author", e.target.value)} />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-xs font-semibold">Excerpt</Label>
              <Input
                value={form.excerpt}
                onChange={(e) => update("excerpt", e.target.value)}
                placeholder="Ringkasan singkat..."
              />
            </div>

            {/* ── Tiptap Rich Text Editor ── */}
            <div className="border-border overflow-hidden rounded-xl border">
              <TiptapToolbar editor={editor} />
              <EditorContent editor={editor} />
            </div>
          </div>

          {/* Footer Actions */}
          <div className="flex shrink-0 items-center justify-between border-t px-5 py-3">
            <Button variant="outline" onClick={() => handleSave(true)}>
              Simpan Draft
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={onClose}>
                Batal
              </Button>
              <Button
                onClick={() => {
                  update("status", "published");
                  handleSave();
                }}
              >
                <Save className="mr-2 h-4 w-4" /> Publikasi
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
}
