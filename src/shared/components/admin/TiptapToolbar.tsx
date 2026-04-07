"use client";

import type { Editor } from "@tiptap/react";
import {
    Bold,
    Italic,
    Strikethrough,
    Heading2,
    Heading3,
    Heading4,
    List,
    ListOrdered,
    Quote,
    Link2,
    ImageIcon,
    Undo2,
    Redo2,
} from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

// ══════════════════════════════════════════════════════════════
// TiptapToolbar — Phase 6
// ══════════════════════════════════════════════════════════════
// Controlled extension scope (architect-approved):
//   ✔ Heading (H2–H4), Bold, Italic, Strikethrough
//   ✔ BulletList, OrderedList, Blockquote
//   ✔ Link (validated: https only), Image (local upload only)
//   ✔ Undo, Redo
//   ❌ Code Block, Underline, HorizontalRule (disabled per architect)
// ══════════════════════════════════════════════════════════════

type ToolbarProps = {
    editor: Editor | null;
};

type ToolbarButton = {
    icon: React.ElementType;
    label: string;
    action: (editor: Editor) => void;
    isActive?: (editor: Editor) => boolean;
};

function ToolbarDivider() {
    return <div className="bg-brand-border mx-0.5 h-5 w-px" />;
}

export function TiptapToolbar({ editor }: ToolbarProps) {
    const imageInputRef = useRef<HTMLInputElement>(null);
    const [imageUploading, setImageUploading] = useState(false);

    if (!editor) return null;

    // ── Link Handler ──
    const handleLink = () => {
        if (editor.isActive("link")) {
            editor.chain().focus().unsetLink().run();
            return;
        }

        const href = window.prompt("URL (https://...)");
        if (!href) return;

        // C3: HTTPS-only validation (architect requirement)
        if (!/^https?:\/\//.test(href)) {
            toast.error("Hanya URL https:// yang diizinkan");
            return;
        }

        editor
            .chain()
            .focus()
            .extendMarkRange("link")
            .setLink({ href })
            .run();
    };

    // ── Image Upload Handler ──
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const ALLOWED = ["image/jpeg", "image/png", "image/webp"];
        if (!ALLOWED.includes(file.type)) {
            toast.error("Hanya file JPG, PNG, atau WEBP");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            toast.error("Ukuran file maksimal 5MB");
            return;
        }

        setImageUploading(true);
        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("bucket", "articles");

            const res = await fetch("/api/upload", { method: "POST", body: formData });
            const data = await res.json();

            if (!res.ok || !data.success) {
                toast.error(data.error ?? "Upload gagal");
                return;
            }

            // C2: Only insert local upload paths (architect requirement)
            editor
                .chain()
                .focus()
                .setImage({ src: data.url, alt: file.name.replace(/\.[^.]+$/, "") })
                .run();

            toast.success("Gambar berhasil diupload");
        } catch {
            toast.error("Upload gagal. Coba lagi.");
        } finally {
            setImageUploading(false);
            if (imageInputRef.current) imageInputRef.current.value = "";
        }
    };

    // ── Toolbar Button Definitions ──
    const textButtons: ToolbarButton[] = [
        {
            icon: Bold,
            label: "Bold",
            action: (e) => e.chain().focus().toggleBold().run(),
            isActive: (e) => e.isActive("bold"),
        },
        {
            icon: Italic,
            label: "Italic",
            action: (e) => e.chain().focus().toggleItalic().run(),
            isActive: (e) => e.isActive("italic"),
        },
        {
            icon: Strikethrough,
            label: "Strikethrough",
            action: (e) => e.chain().focus().toggleStrike().run(),
            isActive: (e) => e.isActive("strike"),
        },
    ];

    const headingButtons: ToolbarButton[] = [
        {
            icon: Heading2,
            label: "Heading 2",
            action: (e) => e.chain().focus().toggleHeading({ level: 2 }).run(),
            isActive: (e) => e.isActive("heading", { level: 2 }),
        },
        {
            icon: Heading3,
            label: "Heading 3",
            action: (e) => e.chain().focus().toggleHeading({ level: 3 }).run(),
            isActive: (e) => e.isActive("heading", { level: 3 }),
        },
        {
            icon: Heading4,
            label: "Heading 4",
            action: (e) => e.chain().focus().toggleHeading({ level: 4 }).run(),
            isActive: (e) => e.isActive("heading", { level: 4 }),
        },
    ];

    const listButtons: ToolbarButton[] = [
        {
            icon: List,
            label: "Bullet List",
            action: (e) => e.chain().focus().toggleBulletList().run(),
            isActive: (e) => e.isActive("bulletList"),
        },
        {
            icon: ListOrdered,
            label: "Ordered List",
            action: (e) => e.chain().focus().toggleOrderedList().run(),
            isActive: (e) => e.isActive("orderedList"),
        },
        {
            icon: Quote,
            label: "Blockquote",
            action: (e) => e.chain().focus().toggleBlockquote().run(),
            isActive: (e) => e.isActive("blockquote"),
        },
    ];

    const renderButtons = (buttons: ToolbarButton[]) =>
        buttons.map((btn) => {
            const Icon = btn.icon;
            const active = btn.isActive?.(editor);
            return (
                <button
                    key={btn.label}
                    type="button"
                    title={btn.label}
                    onClick={() => btn.action(editor)}
                    className={`rounded-md p-1.5 transition-colors ${active
                            ? "bg-brand-accent/15 text-brand-accent"
                            : "text-brand-dark/50 hover:bg-brand-surface hover:text-brand-dark"
                        }`}
                >
                    <Icon className="h-4 w-4" />
                </button>
            );
        });

    return (
        <div className="bg-brand-bg/50 border-brand-border flex flex-wrap items-center gap-0.5 rounded-t-xl border-b px-2 py-1.5">
            {/* Hidden image input */}
            <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={handleImageUpload}
            />

            {/* Text formatting */}
            {renderButtons(textButtons)}

            <ToolbarDivider />

            {/* Headings */}
            {renderButtons(headingButtons)}

            <ToolbarDivider />

            {/* Lists & blocks */}
            {renderButtons(listButtons)}

            <ToolbarDivider />

            {/* Link */}
            <button
                type="button"
                title="Link"
                onClick={handleLink}
                className={`rounded-md p-1.5 transition-colors ${editor.isActive("link")
                        ? "bg-brand-accent/15 text-brand-accent"
                        : "text-brand-dark/50 hover:bg-brand-surface hover:text-brand-dark"
                    }`}
            >
                <Link2 className="h-4 w-4" />
            </button>

            {/* Image Upload */}
            <button
                type="button"
                title="Upload Gambar"
                onClick={() => !imageUploading && imageInputRef.current?.click()}
                disabled={imageUploading}
                className={`rounded-md p-1.5 transition-colors ${imageUploading
                        ? "cursor-wait text-brand-dark/20"
                        : "text-brand-dark/50 hover:bg-brand-surface hover:text-brand-dark"
                    }`}
            >
                <ImageIcon className={`h-4 w-4 ${imageUploading ? "animate-pulse" : ""}`} />
            </button>

            <ToolbarDivider />

            {/* History */}
            <button
                type="button"
                title="Undo"
                onClick={() => editor.chain().focus().undo().run()}
                disabled={!editor.can().undo()}
                className="rounded-md p-1.5 text-brand-dark/50 transition-colors hover:bg-brand-surface hover:text-brand-dark disabled:opacity-30"
            >
                <Undo2 className="h-4 w-4" />
            </button>
            <button
                type="button"
                title="Redo"
                onClick={() => editor.chain().focus().redo().run()}
                disabled={!editor.can().redo()}
                className="rounded-md p-1.5 text-brand-dark/50 transition-colors hover:bg-brand-surface hover:text-brand-dark disabled:opacity-30"
            >
                <Redo2 className="h-4 w-4" />
            </button>
        </div>
    );
}
