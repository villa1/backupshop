import Link from "next/link";
import Image from "next/image";
import type { KnowledgeZoneMenggunakanData } from "@/shared/lib/schemas/knowledge-sections";

type Props = { data: KnowledgeZoneMenggunakanData };

export function ZoneMenggunakan({ data }: Props) {
  return (
    <section className="bg-brand-bg px-4 py-8 md:px-0 md:py-16" id="menggunakan">
      <div className="container-page">
        {/* Mobile header */}
        <div className="mb-4 flex items-center gap-2 pl-1 md:hidden">
          <span className="text-foreground/20 font-serif text-xl italic">{data.sectionNumber}</span>
          <h2 className="text-foreground font-serif text-xl">{data.sectionTitle}</h2>
        </div>

        {/* Desktop header */}
        <div className="mb-6 hidden md:block">
          <div className="flex items-baseline gap-3">
            <span className="text-foreground/20 font-serif text-2xl italic">{data.sectionNumber}</span>
            <h2 className="text-foreground font-serif text-2xl">{data.sectionTitle}</h2>
          </div>
          <span className="text-2xs text-muted-foreground ml-10 font-bold tracking-[0.2em] uppercase">
            {data.sectionSubtitle}
          </span>
        </div>

        {/* Overlay cards */}
        <div className="flex flex-col gap-3 md:gap-5">
          {data.articles.map((item, i: number) => {
            const slugMap: Record<string, string> = {
              "Ruang Minim Cahaya": "interior-tanaman-ruang-gelap",
              "Tropical Garden Modern": "tropical-garden-modern",
            };
            const slug = slugMap[item.title] || "#";
            return (
              <Link
                key={i}
                href={`/knowledge/${slug}`}
                className="shadow-soft group relative block h-[200px] cursor-pointer overflow-hidden rounded-xl md:h-auto md:min-h-[250px] md:flex-1"
              >
                <Image
                  src={item.img}
                  alt={item.alt}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                <div className="absolute bottom-0 left-0 w-full p-4 md:p-6">
                  <span className="text-3xs text-accent mb-1 block font-bold tracking-widest uppercase">
                    {item.category}
                  </span>
                  <h3 className="group-hover:text-accent mb-1 font-serif text-lg text-white transition-colors md:text-xl">
                    {item.title}
                  </h3>
                  <p className="line-clamp-2 text-xs text-white/70">{item.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
