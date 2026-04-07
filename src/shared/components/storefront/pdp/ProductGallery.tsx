"use client";

import { useState, useCallback } from "react";
import Image from "next/image";
import { Dialog, DialogContent, DialogTitle } from "@/shared/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import MaterialIcon from "./MaterialIcon";
import type { PlantBadge } from "@/shared/lib/data/types/pdp";

interface ProductGalleryProps {
  images: { src: string; alt: string; caption?: string }[];
  badges?: PlantBadge[];
}

export default function ProductGallery({ images, badges }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [displayIndex, setDisplayIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const changeTo = useCallback(
    (newIndex: number) => {
      if (newIndex === displayIndex || isTransitioning) return;
      setIsTransitioning(true);
      setTimeout(() => {
        setDisplayIndex(newIndex);
        setActiveIndex(newIndex);
        setTimeout(() => setIsTransitioning(false), 50);
      }, 200);
    },
    [displayIndex, isTransitioning]
  );

  const prev = () => changeTo(activeIndex === 0 ? images.length - 1 : activeIndex - 1);
  const next = () => changeTo(activeIndex === images.length - 1 ? 0 : activeIndex + 1);

  if (!images || images.length === 0) {
    return (
      <div className="bg-secondary flex aspect-square items-center justify-center rounded-xl">
        <span className="text-muted-foreground text-sm">Belum ada foto</span>
      </div>
    );
  }

  return (
    <figure
      className="m-0 space-y-3"
      itemProp="image"
      itemScope
      itemType="https://schema.org/ImageObject"
    >
      {/* Main Image */}
      <div
        className="bg-secondary relative aspect-square overflow-hidden rounded-xl"
        role="group"
        aria-roledescription="Galeri foto"
        aria-label={`Foto ${activeIndex + 1} dari ${images.length}`}
      >
        <Image
          src={images[displayIndex].src}
          alt={images[displayIndex].alt}
          fill
          className={`cursor-zoom-in object-cover transition-all duration-300 ease-in-out ${isTransitioning ? "scale-[1.02] opacity-0" : "scale-100 opacity-100"}`}
          onClick={() => setLightboxOpen(true)}
          sizes="(max-width: 768px) 100vw, 50vw"
          priority={displayIndex === 0}
          quality={85}
          itemProp="contentUrl"
        />
        <meta itemProp="name" content="Product Image" />

        {/* FOTO ASLI Badge */}
        <figcaption className="bg-primary text-primary-foreground absolute top-3 left-3 flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold">
          <MaterialIcon name="photo_camera" size={14} />
          FOTO ASLI
        </figcaption>

        {/* Badges */}
        {badges && badges.length > 0 && (
          <div className="absolute top-12 left-3 z-10 flex flex-col gap-1.5">
            {badges.map((b, i) => (
              <span
                key={i}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase ${b.variant === "accent" ? "bg-accent text-accent-foreground" : "bg-foreground text-background"}`}
              >
                <MaterialIcon name={b.icon} size={12} />
                {b.label}
              </span>
            ))}
          </div>
        )}

        {/* Navigation */}
        {images.length > 1 && (
          <>
            <button
              onClick={prev}
              aria-label="Foto sebelumnya"
              className="bg-card/80 hover:bg-card absolute top-1/2 left-3 -translate-y-1/2 rounded-full p-2 backdrop-blur-sm transition-colors"
            >
              <MaterialIcon name="chevron_left" className="text-foreground" size={18} />
            </button>
            <button
              onClick={next}
              aria-label="Foto berikutnya"
              className="bg-card/80 hover:bg-card absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-2 backdrop-blur-sm transition-colors"
            >
              <MaterialIcon name="chevron_right" className="text-foreground" size={18} />
            </button>
          </>
        )}

        {/* Zoom */}
        <button
          onClick={() => setLightboxOpen(true)}
          aria-label="Perbesar foto"
          className="bg-card/80 hover:bg-card absolute bottom-3 left-3 rounded-full p-2 backdrop-blur-sm transition-colors"
        >
          <MaterialIcon name="zoom_in" className="text-foreground" size={18} />
        </button>

        {/* Counter */}
        {images.length > 1 && (
          <output
            className="bg-card/80 text-foreground absolute right-3 bottom-3 rounded-full px-3 py-1 text-xs font-medium backdrop-blur-sm"
            aria-live="polite"
          >
            {activeIndex + 1}/{images.length}
          </output>
        )}
      </div>

      {/* Thumbnails */}
      {images.length > 1 && (
        <nav className="flex gap-2" aria-label="Thumbnail foto produk">
          {images.map((img, idx) => (
            <button
              key={idx}
              onClick={() => changeTo(idx)}
              aria-label={`Lihat foto ${idx + 1}`}
              aria-current={idx === activeIndex ? "true" : undefined}
              className={`aspect-square flex-1 overflow-hidden rounded-lg border-2 transition-all ${idx === activeIndex ? "border-primary ring-primary ring-1" : "border-transparent opacity-70 hover:opacity-100"}`}
            >
              <Image src={img.src} alt={img.alt} fill className="object-cover" sizes="120px" />
            </button>
          ))}
        </nav>
      )}

      {/* Lightbox */}
      <Dialog open={lightboxOpen} onOpenChange={setLightboxOpen}>
        <DialogContent className="flex h-auto max-h-[95vh] w-auto max-w-[95vw] items-center justify-center border-none bg-transparent p-0 shadow-none [&>button]:hidden">
          <VisuallyHidden>
            <DialogTitle>Foto produk</DialogTitle>
          </VisuallyHidden>
          <figure className="relative m-0 flex h-full w-full flex-col items-center justify-center">
            <div className="relative" style={{ width: "90vw", height: "80vh", maxWidth: "1400px" }}>
              <Image
                src={images[displayIndex].src}
                alt={images[displayIndex].alt}
                fill
                className="rounded-lg object-contain"
                sizes="90vw"
                quality={90}
              />
            </div>
            <figcaption className="mt-3 w-full max-w-[90vw] rounded-xl px-4 py-3 text-center">
              <p className="text-sm leading-relaxed font-medium text-white/90">
                {images[displayIndex].caption || images[displayIndex].alt}
              </p>
              <span className="mt-1 inline-block text-[11px] text-white/50">
                {activeIndex + 1} / {images.length}
              </span>
            </figcaption>
            <button
              onClick={(e) => {
                e.stopPropagation();
                prev();
              }}
              aria-label="Foto sebelumnya"
              className="bg-card/90 hover:bg-card absolute top-[37.5%] left-2 -translate-y-1/2 rounded-full p-2.5 backdrop-blur-sm transition-colors"
            >
              <MaterialIcon name="chevron_left" className="text-foreground" size={24} />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                next();
              }}
              aria-label="Foto berikutnya"
              className="bg-card/90 hover:bg-card absolute top-[37.5%] right-2 -translate-y-1/2 rounded-full p-2.5 backdrop-blur-sm transition-colors"
            >
              <MaterialIcon name="chevron_right" className="text-foreground" size={24} />
            </button>
            <button
              onClick={() => setLightboxOpen(false)}
              aria-label="Tutup"
              className="bg-card/90 hover:bg-card absolute top-2 right-2 rounded-full p-2 backdrop-blur-sm transition-colors"
            >
              <MaterialIcon name="close" className="text-foreground" size={20} />
            </button>
          </figure>
        </DialogContent>
      </Dialog>
    </figure>
  );
}
