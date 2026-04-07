import Link from "next/link";
import Image from "next/image";
/* Section 4: Dua Segmen Bisnis — 50/50 split
   Desktop: 2-col side-by-side image overlay cards
   Mobile: stacked vertical cards

   Important framing: BMJ SELLS plants, does NOT do landscaping projects */

import type { LayananSegmenData } from "@/shared/lib/schemas/layanan-sections";

type Props = { data: LayananSegmenData };

export function LayananSegmen({ data }: Props) {
  return (
    <section className="grid grid-cols-1 gap-6 md:h-[320px] md:grid-cols-2">
      {data.segments.map((seg) => (
        <div
          key={seg.title}
          className="bento-card border-brand-dark group relative h-[240px] cursor-pointer overflow-hidden rounded-2xl border md:h-auto"
        >
          {/* Background image */}
          <Image
            alt={seg.title}
            className="object-cover grayscale-[20%] transition-all duration-700 group-hover:scale-105 group-hover:grayscale-0"
            src={seg.image}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
          />
          <div className="bg-brand-dark/70 group-hover:bg-brand-dark/50 absolute inset-0 transition-colors" />

          {/* Content overlay */}
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 text-center">
            <span
              className={`mb-4 rounded-sm px-3 py-1 text-xs font-bold tracking-wider uppercase ${seg.labelColor}`}
            >
              {seg.label}
            </span>
            <h2 className="mb-2 font-serif text-2xl font-bold text-white md:text-3xl">
              {seg.title}
            </h2>
            <p className="mb-6 max-w-sm text-sm text-white/80 md:text-base">{seg.desc}</p>
            <Link
              href={seg.href}
              className="group-hover:border-brand-accent inline-flex items-center border-b border-white pb-1 text-sm font-bold text-white transition-colors"
            >
              {seg.cta}{" "}
              <span className="material-icons ml-2 text-sm">arrow_forward</span>
            </Link>
          </div>
        </div>
      ))}
    </section>
  );
}
