import Link from "next/link";
import Image from "next/image";
import MaterialIcon from "./MaterialIcon";
import { resolveImageSrc } from "@/shared/lib/utils/image";
import type { SimilarPlant } from "@/shared/lib/data/types/pdp";

type SimilarSpecimensProps = {
  items: SimilarPlant[];
};

function formatIDR(amount: number): string {
  return new Intl.NumberFormat("id-ID", { style: "decimal", minimumFractionDigits: 0 }).format(
    amount
  );
}

export default function SimilarSpecimens({ items }: SimilarSpecimensProps) {
  if (items.length === 0) return null;

  return (
    <div>
      <div className="mb-4 flex items-start gap-3">
        <div className="bg-primary/10 border-primary/20 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
          <MaterialIcon name="explore" className="text-primary" size={20} />
        </div>
        <div>
          <span className="text-primary flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] uppercase">
            <span className="bg-primary h-1.5 w-1.5 rounded-full" />
            Rekomendasi
          </span>
          <h2 className="text-foreground mt-0.5 font-serif text-2xl font-bold">Tanaman Serupa</h2>
        </div>
      </div>

      <section
        className="bg-card border-border relative overflow-hidden rounded-2xl border shadow-sm"
        aria-label="Tanaman serupa"
      >
        <div className="from-primary via-accent/40 h-1 bg-gradient-to-r to-transparent" />
        <div className="p-6">
          <ul className="m-0 grid list-none grid-cols-2 gap-3 p-0 lg:grid-cols-4">
            {items.slice(0, 4).map((product, idx) => (
              <li key={product.slug}>
                <Link
                  href={`/product/${product.slug}`}
                  className="group bg-background border-border hover:border-primary/30 block overflow-hidden rounded-xl border transition-all duration-200 hover:shadow-md"
                >
                  <figure className="relative m-0 aspect-square overflow-hidden">
                    <Image
                      src={resolveImageSrc(product.image)}
                      alt={product.name}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 1024px) 50vw, 25vw"
                    />
                    <div className="from-foreground/20 absolute inset-0 bg-gradient-to-t to-transparent opacity-0 transition-opacity group-hover:opacity-100" />
                    {product.badge && (
                      <figcaption
                        className={`absolute top-2 left-2 rounded-full px-2 py-0.5 text-[8px] font-bold tracking-widest uppercase shadow-sm ${idx % 2 === 0 ? "bg-primary text-primary-foreground" : "bg-accent text-accent-foreground"}`}
                      >
                        {product.badge}
                      </figcaption>
                    )}
                  </figure>
                  <div className="p-3">
                    <h3 className="text-muted-foreground truncate text-[11px]">{product.name}</h3>
                    <p className="text-foreground mt-0.5 font-serif text-[13px] font-bold">
                      IDR {formatIDR(product.price)}
                    </p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-4 text-center">
            <Link
              href="/product"
              className="text-primary inline-flex items-center gap-1 text-[12px] font-bold tracking-wider uppercase hover:underline"
            >
              Lihat Semua <MaterialIcon name="arrow_forward" size={14} />
            </Link>
          </div>
        </div>
        <div className="pointer-events-none absolute right-3 bottom-3 opacity-[0.03]">
          <MaterialIcon name="yard" size={72} className="text-primary" />
        </div>
      </section>
    </div>
  );
}
