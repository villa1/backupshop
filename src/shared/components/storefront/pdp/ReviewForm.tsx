"use client";

import { useState, useRef } from "react";
import Image from "next/image";
import { Button } from "@/shared/ui/button";
import { Textarea } from "@/shared/ui/textarea";
import { Input } from "@/shared/ui/input";
import { toast } from "sonner";
import { submitReview } from "@/shared/lib/actions/review-actions";
import { Loader2, Send, Star, ImagePlus, X } from "lucide-react";

interface ReviewFormProps {
  plantId: string;
  isLoggedIn: boolean;
  hasPurchased: boolean;
  onSubmitted?: () => void;
}

const MAX_PHOTOS = 3;
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

export default function ReviewForm({
  plantId,
  isLoggedIn,
  hasPurchased,
  onSubmitted,
}: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [photoFiles, setPhotoFiles] = useState<File[]>([]);
  const [photoPreviews, setPhotoPreviews] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Not logged in
  if (!isLoggedIn) {
    return (
      <div className="border-border bg-card/50 rounded-xl border p-5 text-center">
        <p className="text-muted-foreground text-sm">
          <a
            href="/auth/login"
            className="text-primary hover:text-primary/80 font-semibold underline underline-offset-2"
          >
            Login
          </a>{" "}
          untuk memberikan ulasan
        </p>
      </div>
    );
  }

  // Not a purchaser
  if (!hasPurchased) {
    return (
      <div className="border-border bg-card/50 space-y-2 rounded-xl border p-5 text-center">
        <div className="bg-muted mx-auto flex h-12 w-12 items-center justify-center rounded-full">
          <span className="material-symbols-outlined text-muted-foreground text-xl">
            shopping_bag
          </span>
        </div>
        <p className="text-foreground text-sm font-semibold">Beli dulu, baru bisa review</p>
        <p className="text-muted-foreground text-xs">
          Ulasan hanya tersedia untuk pelanggan yang sudah membeli dan menerima produk ini.
        </p>
      </div>
    );
  }

  // Already submitted
  if (submitted) {
    return (
      <div className="border-primary/20 bg-primary/5 space-y-2 rounded-xl border p-5 text-center">
        <div className="bg-primary/10 mx-auto flex h-12 w-12 items-center justify-center rounded-full">
          <span className="material-symbols-outlined text-primary text-xl">check_circle</span>
        </div>
        <p className="text-foreground text-sm font-semibold">Terima kasih atas ulasan Anda!</p>
        <p className="text-muted-foreground text-xs">
          Ulasan Anda akan ditampilkan setelah diverifikasi.
        </p>
      </div>
    );
  }

  // ── Photo handlers ──
  const handlePhotoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const remaining = MAX_PHOTOS - photoFiles.length;
    if (remaining <= 0) {
      toast.error(`Maksimal ${MAX_PHOTOS} foto`);
      return;
    }

    const validFiles: File[] = [];
    for (const file of files.slice(0, remaining)) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error(`${file.name}: Hanya JPG, PNG, WebP`);
        continue;
      }
      if (file.size > MAX_FILE_SIZE) {
        toast.error(`${file.name}: Ukuran maksimal 5MB`);
        continue;
      }
      validFiles.push(file);
    }

    if (validFiles.length > 0) {
      setPhotoFiles((prev) => [...prev, ...validFiles]);
      const newPreviews = validFiles.map((f) => URL.createObjectURL(f));
      setPhotoPreviews((prev) => [...prev, ...newPreviews]);
    }

    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const removePhoto = (index: number) => {
    URL.revokeObjectURL(photoPreviews[index]);
    setPhotoFiles((prev) => prev.filter((_, i) => i !== index));
    setPhotoPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const uploadPhotos = async (): Promise<string[]> => {
    if (photoFiles.length === 0) return [];
    const urls: string[] = [];
    for (const file of photoFiles) {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("bucket", "review-photos");
      formData.append("productId", plantId);

      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = await res.json();
      if (!json.success) throw new Error(json.error || "Upload foto gagal");
      urls.push(json.url);
    }
    return urls;
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error("Pilih rating terlebih dahulu");
      return;
    }
    if (!comment.trim()) {
      toast.error("Komentar wajib diisi");
      return;
    }

    setSubmitting(true);
    try {
      // Step 1: Upload photos (if any)
      setUploading(true);
      let photoUrls: string[] = [];
      if (photoFiles.length > 0) {
        photoUrls = await uploadPhotos();
      }
      setUploading(false);

      // Step 2: Submit review with photo URLs
      const result = await submitReview(plantId, {
        rating,
        title,
        comment,
        photos: photoUrls,
      });

      if (result.success) {
        setSubmitted(true);
        toast.success("Ulasan berhasil dikirim!");
        onSubmitted?.();
      } else {
        toast.error(result.error || "Gagal mengirim ulasan");
      }
    } catch {
      toast.error("Terjadi kesalahan. Coba lagi.");
    } finally {
      setSubmitting(false);
      setUploading(false);
    }
  };

  return (
    <div className="border-border bg-card space-y-4 rounded-xl border p-5">
      <h3 className="text-foreground font-serif text-base font-semibold">Tulis Ulasan</h3>

      {/* Star Rating Picker */}
      <div className="space-y-1.5">
        <label className="text-muted-foreground text-xs font-semibold">Rating *</label>
        <div className="flex gap-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onMouseEnter={() => setHoverRating(star)}
              onMouseLeave={() => setHoverRating(0)}
              onClick={() => setRating(star)}
              className="p-0.5 transition-transform hover:scale-110"
              aria-label={`${star} star`}
            >
              <Star
                className={`h-6 w-6 transition-colors ${star <= (hoverRating || rating)
                  ? "fill-accent text-accent"
                  : "text-border fill-none"
                  }`}
              />
            </button>
          ))}
          {rating > 0 && (
            <span className="text-muted-foreground ml-2 self-center text-xs">{rating}/5</span>
          )}
        </div>
      </div>

      {/* Title (optional) */}
      <div className="space-y-1.5">
        <label className="text-muted-foreground text-xs font-semibold">Judul (opsional)</label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Ringkasan singkat ulasan Anda"
          maxLength={200}
          disabled={submitting}
        />
      </div>

      {/* Comment */}
      <div className="space-y-1.5">
        <label className="text-muted-foreground text-xs font-semibold">Komentar *</label>
        <Textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Ceritakan pengalaman Anda dengan tanaman ini..."
          rows={3}
          maxLength={2000}
          disabled={submitting}
        />
        <p className="text-2xs text-muted-foreground text-right">{comment.length}/2000</p>
      </div>

      {/* Photo Upload */}
      <div className="space-y-2">
        <label className="text-muted-foreground text-xs font-semibold">
          Foto (opsional, maks {MAX_PHOTOS})
        </label>

        {photoPreviews.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {photoPreviews.map((src, i) => (
              <div
                key={i}
                className="border-border group relative h-20 w-20 overflow-hidden rounded-lg border"
              >
                <Image src={src} alt={`Foto ${i + 1}`} fill className="object-cover" />
                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  className="absolute top-1 right-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/60 opacity-0 transition-opacity group-hover:opacity-100"
                  aria-label={`Hapus foto ${i + 1}`}
                >
                  <X className="h-3 w-3 text-white" />
                </button>
              </div>
            ))}
          </div>
        )}

        {photoFiles.length < MAX_PHOTOS && (
          <>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handlePhotoSelect}
              className="hidden"
              disabled={submitting}
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={submitting}
              className="border-border text-muted-foreground hover:border-primary/40 hover:text-primary flex items-center gap-2 rounded-lg border border-dashed px-3 py-2 text-xs transition-colors disabled:opacity-50"
            >
              <ImagePlus className="h-4 w-4" />
              Tambah Foto ({photoFiles.length}/{MAX_PHOTOS})
            </button>
          </>
        )}
      </div>

      {/* Submit */}
      <Button
        onClick={handleSubmit}
        disabled={submitting || rating === 0}
        className="w-full"
        size="sm"
      >
        {submitting ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            {uploading ? "Mengupload foto..." : "Mengirim..."}
          </>
        ) : (
          <>
            <Send className="mr-2 h-4 w-4" />
            Kirim Ulasan
          </>
        )}
      </Button>
    </div>
  );
}
