"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { Portal } from "@/shared/ui/portal";
import { useOverlay } from "@/shared/hooks/use-overlay";

type GalleryImage = {
  id: string;
  src: string;
  alt: string | null;
};

type ProjectGalleryProps = {
  images: GalleryImage[];
};

function GalleryLightbox({ src, onClose }: { src: string; onClose: () => void }) {
  const stableClose = useCallback(() => onClose(), [onClose]);
  useOverlay(true, stableClose);

  return (
    <Portal>
      <div
        className="fixed top-0 left-0 z-[100] flex w-screen cursor-pointer items-center justify-center bg-black/90 p-4"
        style={{ height: "100dvh" }}
        onClick={onClose}
      >
        <button
          onClick={onClose}
          className="absolute top-6 right-6 z-10 text-white/70 transition-colors hover:text-white"
        >
          <span className="material-symbols-outlined text-3xl">close</span>
        </button>
        <img
          src={src}
          alt="Full view"
          className="max-h-[85dvh] max-w-full rounded-lg object-contain"
          onClick={(e) => e.stopPropagation()}
        />
      </div>
    </Portal>
  );
}

export default function ProjectGallery({ images }: ProjectGalleryProps) {
  const [selected, setSelected] = useState<string | null>(null);

  if (images.length === 0) return null;

  return (
    <section>
      <h2 className="text-foreground mb-4 font-serif text-xl md:mb-6 md:text-2xl">Galeri Proyek</h2>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-3">
        {images.map((img, i) => (
          <button
            key={img.id}
            onClick={() => setSelected(img.src)}
            className={`group relative cursor-pointer overflow-hidden rounded-xl md:rounded-2xl ${
              i === 0 ? "col-span-2 row-span-2 aspect-[4/3]" : "aspect-square"
            }`}
          >
            <Image
              src={img.src}
              alt={img.alt || "Project image"}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 50vw, 33vw"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/20">
              <span className="material-symbols-outlined text-2xl text-white opacity-0 transition-opacity group-hover:opacity-100">
                zoom_in
              </span>
            </div>
          </button>
        ))}
      </div>

      {selected && <GalleryLightbox src={selected} onClose={() => setSelected(null)} />}
    </section>
  );
}
