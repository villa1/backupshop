import Image from "next/image";
import type { ArticleSpec } from "@/shared/lib/data/types/article";

type MobileArticleHeroProps = {
  title: string;
  subtitle: string;
  readTime: string;
  author: string;
  specimenImage: string;
  specimenLabel: string;
  specs: ArticleSpec[];
  category: string;
};

export default function MobileArticleHero({
  title,
  subtitle,
  readTime,
  author,
  specimenImage,
  specimenLabel,
  specs,
  category,
}: MobileArticleHeroProps) {
  return (
    <div className="mb-6 flex flex-col gap-2 lg:hidden">
      {/* Hero image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl shadow-md">
        <Image
          src={specimenImage}
          alt={specimenLabel}
          fill
          className="object-cover object-center"
          priority
          sizes="100vw"
        />
        <div className="from-primary/80 via-primary/30 absolute inset-0 bg-gradient-to-t to-transparent" />
        <div className="text-primary-foreground absolute right-0 bottom-0 left-0 p-6">
          <div className="mb-3 flex items-center gap-2">
            <span className="bg-accent/90 text-accent-foreground rounded-full px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase">
              {category}
            </span>
            <span className="text-primary-foreground/70 text-[10px] tracking-wide">{readTime}</span>
          </div>
          <h2 className="mb-2 font-serif text-2xl leading-[1.15] italic">{title}</h2>
          <p className="text-primary-foreground/70 text-xs leading-relaxed font-light">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Author bar */}
      <div className="bg-background border-border/10 flex items-center justify-between rounded-xl border px-4 py-3 shadow-sm">
        <div className="flex items-center gap-2">
          <span className="material-symbols-outlined text-accent text-sm">verified</span>
          <span className="text-foreground text-xs font-medium">{author}</span>
        </div>
      </div>

      {/* Quick specs */}
      {specs.length > 0 && (
        <div className="bg-background border-border/10 rounded-xl border px-4 py-3 shadow-sm">
          <div className="divide-border/10 grid grid-cols-4 divide-x">
            {specs.slice(0, 4).map((spec, i) => (
              <div key={i} className="flex flex-col items-center gap-1.5 px-1">
                <span className="material-symbols-outlined text-accent text-lg">{spec.icon}</span>
                <div className="text-center">
                  <div className="text-muted-foreground text-[8px] font-bold tracking-wider uppercase">
                    {spec.label}
                  </div>
                  <div className="text-foreground text-[10px] font-medium">{spec.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
