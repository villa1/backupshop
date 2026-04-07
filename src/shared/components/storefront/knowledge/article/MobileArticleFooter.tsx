import Link from "next/link";
import Image from "next/image";
import type { ArticleExpert } from "@/shared/lib/data/types/article";

type MobileArticleFooterProps = {
  expert: ArticleExpert;
};

export default function MobileArticleFooter({ expert }: MobileArticleFooterProps) {
  return (
    <section className="mt-6 mb-8 flex flex-col gap-4 lg:hidden">
      {/* Expert card */}
      <div className="bg-primary text-primary-foreground relative overflow-hidden rounded-2xl p-5">
        <div className="bg-primary-foreground/5 absolute top-0 right-0 h-24 w-24 translate-x-1/2 -translate-y-1/2 rounded-full" />
        <div className="relative z-10 mb-3 flex items-center gap-4">
          <Image
            src={expert.avatar}
            alt={expert.shortName}
            width={48}
            height={48}
            className="border-accent rounded-full border-2 object-cover"
          />
          <div>
            <p className="text-accent text-[8px] font-bold tracking-widest uppercase">
              Diverifikasi Oleh
            </p>
            <p className="font-serif text-lg leading-tight italic">{expert.shortName}</p>
            <p className="text-primary-foreground/60 text-[10px]">{expert.title}</p>
          </div>
        </div>
        <div className="text-primary-foreground/70 bg-primary-foreground/5 border-primary-foreground/10 relative z-10 rounded-lg border p-3 text-xs">
          <span className="material-symbols-outlined mr-1 align-middle text-sm">verified_user</span>
          {expert.verificationNote}
        </div>
      </div>

      {/* CTA buttons */}
      <Link
        href="/products"
        className="bg-accent hover:bg-accent/90 text-accent-foreground flex w-full items-center justify-center gap-2 rounded-xl px-6 py-4 text-sm font-bold tracking-wider uppercase shadow-sm transition-all active:scale-[0.98]"
      >
        Buka Katalog Terkait
        <span className="material-symbols-outlined">arrow_forward</span>
      </Link>

      {/* Editorial note */}
      <div className="border-border/10 border-t pt-4 text-center">
        <div className="mb-2 flex justify-center gap-1">
          <span className="material-symbols-outlined text-muted-foreground text-sm">
            local_library
          </span>
          <span className="text-muted-foreground text-[10px] font-bold tracking-widest uppercase">
            Editorial Board Approved
          </span>
        </div>
        <p className="text-muted-foreground/50 mx-auto max-w-[280px] text-[10px] leading-relaxed">
          Konten diverifikasi oleh BMJ Horticultural Dept.
          <br />© 2024 PT Bumi Mekarsari Jaya.
        </p>
      </div>
    </section>
  );
}
