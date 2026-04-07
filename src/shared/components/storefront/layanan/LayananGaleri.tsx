import Link from "next/link";
import Image from "next/image";
/* Section 5: Galeri Spesimen — plant photo gallery
   Desktop: 4-col masonry grid (2 tall + 4 short)
   Mobile: 2x2 grid

   Photos are PLANTS being sold, NOT landscaping projects */

import type { LayananGaleriData } from "@/shared/lib/schemas/layanan-sections";

type Props = { data: LayananGaleriData };

export function LayananGaleri({ data }: Props) {
  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-brand-dark font-serif text-2xl font-bold">{data.sectionTitle}</h2>
        <Link
          href={data.ctaHref}
          className="text-brand-dark decoration-brand-accent hover:text-brand-dark/70 text-sm font-bold underline decoration-2 underline-offset-4"
        >
          {data.ctaText}
        </Link>
      </div>

      {/* Desktop: masonry grid */}
      <div className="hidden auto-rows-[200px] grid-cols-4 gap-4 md:grid">
        {data.items.map((item) => (
          <div
            key={item.name}
            className={`${item.span} border-brand-dark group relative overflow-hidden rounded-xl border`}
          >
            <Image
              alt={item.name}
              className="object-cover transition-transform duration-500 group-hover:scale-110"
              src={item.image}
              fill
              sizes="25vw"
            />
            <div className="absolute right-0 bottom-0 left-0 bg-gradient-to-t from-black/80 to-transparent p-4">
              <span className="block font-serif font-bold text-white">{item.name}</span>
              <div className="mt-1 flex items-center gap-2">
                {item.tag && (
                  <span className="text-2xs bg-brand-accent/20 rounded border border-white/10 px-1.5 py-0.5 text-white/90 backdrop-blur-sm">
                    {item.tag}
                  </span>
                )}
                <span className="text-xs text-white/70">{item.info}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile: 2x2 grid (first 4 items only) */}
      <div className="grid grid-cols-2 gap-3 md:hidden">
        {data.items.slice(0, 4).map((item) => (
          <div
            key={item.name}
            className="relative aspect-[4/5] overflow-hidden rounded-[16px] shadow-sm"
          >
            <Image alt={item.name} className="object-cover" src={item.image} fill sizes="50vw" />
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3 pt-8">
              <span className="block text-sm font-bold text-white">{item.name}</span>
              <span className="text-2xs text-white/80">{item.info}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
