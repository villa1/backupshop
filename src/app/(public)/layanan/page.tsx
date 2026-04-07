// Server Component — no "use client" needed
import type { Metadata } from "next";
import { getLayananContent } from "@/shared/lib/data/page-content-typed";
import { LayananHero } from "@/shared/components/storefront/layanan/LayananHero";
import { LayananUSP } from "@/shared/components/storefront/layanan/LayananUSP";
import { LayananQuickContact } from "@/shared/components/storefront/layanan/LayananQuickContact";
import { LayananCaraKerja } from "@/shared/components/storefront/layanan/LayananCaraKerja";
import { LayananPartners } from "@/shared/components/storefront/layanan/LayananPartners";
import { LayananSegmen } from "@/shared/components/storefront/layanan/LayananSegmen";
import { LayananGaleri } from "@/shared/components/storefront/layanan/LayananGaleri";
import { LayananPelanggan } from "@/shared/components/storefront/layanan/LayananPelanggan";
import { LayananLogistik } from "@/shared/components/storefront/layanan/LayananLogistik";
import { LayananFAQ } from "@/shared/components/storefront/layanan/LayananFAQ";
import { LayananCTA } from "@/shared/components/storefront/layanan/LayananCTA";
import { ScrollRevealCSS } from "@/shared/ui/ScrollRevealCSS";

export const metadata: Metadata = {
  title: "Layanan Landscape & B2B",
  description: "Jasa penataan taman, supply tanaman proyek, dan desain lanskap profesional.",
  alternates: {
    canonical: "/layanan",
  },
  openGraph: {
    title: "Layanan Landscape & B2B | BMJ Plant Store",
    description: "Jasa penataan taman, supply tanaman proyek, dan desain lanskap profesional.",
    url: "/layanan",
  },
};

export default async function LayananPage() {
  const sections = await getLayananContent();

  return (
    <div id="page-layanan" className="container-page page-sections scroll-smooth">
      <LayananHero data={sections.layanan_hero} />

      <ScrollRevealCSS direction="up" delay={0.05}>
        <LayananUSP data={sections.layanan_usp} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="up" delay={0.08}>
        <LayananQuickContact data={sections.layanan_quick_contact} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="up" delay={0.05}>
        <LayananCaraKerja data={sections.layanan_cara_kerja} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="left" delay={0.05}>
        <LayananPartners data={sections.layanan_partners} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="up" delay={0.05}>
        <LayananSegmen data={sections.layanan_segmen} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="up" delay={0.08}>
        <LayananGaleri data={sections.layanan_galeri} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="right" delay={0.05}>
        <LayananPelanggan data={sections.layanan_pelanggan} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="up" delay={0.05}>
        <LayananLogistik data={sections.layanan_logistik} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="up" delay={0.08}>
        <LayananFAQ data={sections.layanan_faq} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="up" delay={0.1}>
        <LayananCTA data={sections.layanan_cta} />
      </ScrollRevealCSS>
    </div>
  );
}
