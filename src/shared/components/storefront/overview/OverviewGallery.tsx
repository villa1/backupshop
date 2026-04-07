"use client";

import { useState } from "react";
import Image from "next/image";
import type { OverviewGalleryData } from "@/shared/lib/schemas/overview-sections";

import galleryLogistik1 from "@/assets/images/overview-gallery-logistik-1.webp";
import galleryLogistik2 from "@/assets/images/overview-gallery-logistik-2.webp";
import galleryKebun1 from "@/assets/images/overview-gallery-kebun-1.webp";
import galleryKebun2 from "@/assets/images/overview-gallery-kebun-2.webp";
import galleryProyek1 from "@/assets/images/overview-gallery-proyek-1.webp";
import galleryProyek2 from "@/assets/images/overview-gallery-proyek-2.webp";

type Props = { data: OverviewGalleryData };

type GalleryTab = "semua" | "logistik" | "kebun" | "proyek";

interface GalleryItem {
  src: any;
  alt: string;
  category: Exclude<GalleryTab, "semua">;
  span?: string;
}

// Static asset items — these are build-time image imports, not CMS data.
// They cannot be stored in the DB because they are webpack static imports.
const STATIC_ITEMS: GalleryItem[] = [
  {
    src: galleryLogistik1,
    alt: "Dokumentasi logistik pengiriman tanaman BMJ",
    category: "logistik",
    span: "lg:col-span-2 lg:row-span-2",
  },
  { src: galleryLogistik2, alt: "Standar pengemasan tanaman hidup", category: "logistik" },
  { src: galleryKebun1, alt: "Tampak greenhouse nursery mitra BMJ", category: "kebun" },
  {
    src: galleryProyek1,
    alt: "Proyek lanskap hotel dengan tanaman dari BMJ",
    category: "proyek",
    span: "lg:col-span-2",
  },
  { src: galleryKebun2, alt: "Area pembibitan tanaman hias di nursery Cipanas", category: "kebun" },
  { src: galleryProyek2, alt: "Proyek taman vertikal perkantoran", category: "proyek" },
];

export function OverviewGallery({ data }: Props) {
  // Use CMS items if provided, otherwise use static imports
  const galleryItems = data.items?.length ? data.items : STATIC_ITEMS;
  const galleryTabs = data.tabs;
  const [tab, setTab] = useState<string>(galleryTabs[0]?.key ?? "semua");

  const filtered =
    tab === (galleryTabs[0]?.key ?? "semua")
      ? galleryItems
      : galleryItems.filter((i: any) => i.category === tab);

  return (
    <section id="galeri" className="space-y-4 lg:space-y-6">
      {/* Header + Tabs */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between lg:gap-4">
        <div>
          <span className="bg-muted text-foreground text-2xs mb-3 inline-block rounded-full px-3 py-1.5 font-bold tracking-wider uppercase lg:text-xs">
            {data.badge}
          </span>
          <h2 className="text-foreground font-serif text-xl font-bold lg:text-3xl">{data.heading}</h2>
        </div>

        <div className="scrollbar-hide flex gap-2 overflow-x-auto">
          {galleryTabs.map((t: any) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-shrink-0 rounded-full px-4 py-2 text-xs font-medium transition-all duration-200 lg:text-sm ${tab === t.key
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:text-foreground"
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Bento Grid */}
      <div className="grid auto-rows-[140px] grid-cols-2 gap-2 lg:auto-rows-[200px] lg:grid-cols-4 lg:gap-3">
        {filtered.map((item: any, i: number) => (
          <div
            key={`${item.category}-${i}`}
            className={`border-border group relative cursor-pointer overflow-hidden rounded-xl border lg:rounded-2xl ${item.span || ""}`}
          >
            <Image
              src={item.src}
              alt={item.alt}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 1024px) 50vw, 25vw"
            />
            <div className="from-primary/70 absolute inset-0 flex items-end bg-gradient-to-t via-transparent to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100 lg:p-4">
              <span className="text-primary-foreground text-xs font-medium lg:text-sm">
                {item.alt}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
