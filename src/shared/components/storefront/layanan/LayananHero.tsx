import Link from "next/link";
import Image from "next/image";
import type { LayananHeroData } from "@/shared/lib/schemas/layanan-sections";
import nurseryMain from "@/assets/images/nursery-main.webp";

type Props = { data: LayananHeroData };

export function LayananHero({ data }: Props) {
  return (
    <section id="hero" aria-label="Layanan Hero" className="relative flex min-h-0 flex-col justify-center overflow-hidden md:min-h-[480px] md:rounded-[20px]">
      {/* ── Background ── */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <Image
          src={nurseryMain}
          alt="BMJ Nursery Cipanas"
          fill
          className="object-cover object-center"
          priority
          sizes="100vw"
        />
      </div>
      <div
        className="absolute inset-0 z-[1]"
        style={{
          background: "linear-gradient(to bottom, rgba(27,58,45,0.75) 0%, rgba(27,58,45,0.50) 50%, rgba(27,58,45,0.85) 100%)",
        }}
      />

      {/* ── Body ── */}
      <div className="relative z-20 mx-auto flex w-full max-w-[var(--content-max-w)] flex-col justify-center gap-6 px-6 py-12 md:gap-7 md:px-[var(--content-pad-x)] md:pb-12">
        <div className="flex flex-col gap-4">
          <div className="border-l-4 border-[var(--color-brand-accent)] pl-5 md:border-l-0 md:pl-0">
            {/* Badge */}
            <span className="inline-flex w-fit items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.20em] text-[var(--color-brand-accent)] mb-1 md:gap-2 md:rounded-lg md:border md:border-white/20 md:bg-[linear-gradient(135deg,rgba(255,255,255,0.12),rgba(255,255,255,0.06))] md:px-4 md:py-1.5 md:text-[11px] md:tracking-[0.06em] md:text-white/90 md:backdrop-blur-[6px] md:mb-0">
              <span className="material-symbols-outlined text-sm text-[var(--color-brand-accent)]">{data.badgeIcon}</span>
              {data.badgeText}
            </span>

            {/* Heading */}
            <h1 className="font-serif text-[32px] font-bold italic leading-[1.1] text-white [text-shadow:0_4px_16px_rgba(0,0,0,0.3)] md:text-[clamp(36px,5vw,52px)] md:not-italic md:[text-shadow:none]">
              <span className="md:hidden">
                {data.headingLine1}
                <br />
                {data.headingLine2}
              </span>
              <span className="hidden md:inline">
                {data.headingLine1} {data.headingLine2}
              </span>
            </h1>

            {/* Description */}
            <p className="text-sm leading-relaxed text-white/70 max-w-[320px] md:text-[15px] md:text-white/80 md:max-w-[480px]">{data.subtitle}</p>
          </div>
        </div>

        {/* CTA Buttons */}
        <div className="flex flex-col gap-5">
          <div className="flex flex-col gap-2.5 md:flex-row md:items-center md:gap-3">
            <Link href="/layanan#kontak" className="flex w-full items-center justify-center gap-2 rounded-md bg-[var(--color-brand-accent)] px-6 py-3.5 text-[13px] font-bold uppercase tracking-[0.08em] text-brand-dark no-underline transition-[opacity] duration-200 hover:opacity-90 md:w-auto md:rounded-full md:px-8 md:text-sm md:normal-case md:tracking-normal">
              <span className="material-symbols-outlined hidden text-lg md:inline">call</span>
              Konsultasi Kebutuhan
              <span className="material-symbols-outlined text-lg md:hidden">trending_flat</span>
            </Link>
            <Link href="/product" className="flex w-full items-center justify-center gap-2 rounded-md border border-white/30 bg-white/15 px-6 py-3 text-[13px] font-semibold uppercase tracking-[0.08em] text-white no-underline backdrop-blur-[8px] transition-[background,border-color] duration-200 hover:bg-white/25 hover:border-white/50 md:w-auto md:rounded-full md:px-7 md:py-3.5 md:text-sm md:normal-case md:tracking-normal">
              Lihat Katalog
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
