// Server Component — no "use client" needed
import type { Metadata } from "next";
import { getKnowledgeContent } from "@/shared/lib/data/page-content-typed";
import { getCachedTeamMembers } from "@/shared/lib/data/staff-profiles";
import { KnowledgeHero } from "@/shared/components/storefront/knowledge/KnowledgeHero";
import { CategoryNav } from "@/shared/components/storefront/knowledge/CategoryNav";
import { FeaturedMagazine } from "@/shared/components/storefront/knowledge/FeaturedMagazine";
import { ZoneMengenal } from "@/shared/components/storefront/knowledge/ZoneMengenal";
import { ZoneMemilih } from "@/shared/components/storefront/knowledge/ZoneMemilih";
import { ZoneMerawat } from "@/shared/components/storefront/knowledge/ZoneMerawat";
import { ZoneMenggunakan } from "@/shared/components/storefront/knowledge/ZoneMenggunakan";
import { EditorialBoard } from "@/shared/components/storefront/knowledge/EditorialBoard";
import { TrenSection } from "@/shared/components/storefront/knowledge/TrenSection";
import { ScrollRevealCSS } from "@/shared/ui/ScrollRevealCSS";
import { BreadcrumbJsonLd } from "@/shared/components/seo/BreadcrumbJsonLd";

export const metadata: Metadata = {
  title: "Pusat Pengetahuan Tanaman",
  description: "Panduan merawat, memilih, dan mengenal tanaman hias. Artikel dari pakar botani.",
  alternates: {
    canonical: "/knowledge",
  },
  openGraph: {
    title: "Pusat Pengetahuan Tanaman | BMJ Plant Store",
    description: "Panduan merawat, memilih, dan mengenal tanaman hias. Artikel dari pakar botani.",
    url: "/knowledge",
  },
};

export default async function KnowledgePage() {
  const [data, teamMembers] = await Promise.all([
    getKnowledgeContent(),
    getCachedTeamMembers(),
  ]);

  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Beranda", url: "https://bmjplantstore.com" },
          { name: "Pusat Pengetahuan", url: "https://bmjplantstore.com/knowledge" },
        ]}
      />
      <div id="page-knowledge" className="bg-brand-bg flex min-h-screen flex-col">
        <div className="container-page page-sections">
          <KnowledgeHero data={data.knowledge_hero} />
        </div>

        <CategoryNav data={data.knowledge_category_nav} />

        <ScrollRevealCSS direction="up" delay={0.08}>
          <FeaturedMagazine data={data.knowledge_featured} />
        </ScrollRevealCSS>

        {/* Split layout for Mengenal & Memilih on Desktop */}
        <ScrollRevealCSS direction="up" delay={0.05}>
          <div className="container-page hidden gap-8 py-10 md:grid md:grid-cols-2 md:py-20 lg:gap-16">
            <ZoneMengenal data={data.knowledge_zone_mengenal} />
            <ZoneMemilih data={data.knowledge_zone_memilih} />
          </div>
        </ScrollRevealCSS>

        {/* Mobile block layout */}
        <div className="md:hidden">
          <ScrollRevealCSS direction="up" delay={0.05}>
            <ZoneMengenal data={data.knowledge_zone_mengenal} />
          </ScrollRevealCSS>
          <ScrollRevealCSS direction="up" delay={0.05}>
            <ZoneMemilih data={data.knowledge_zone_memilih} />
          </ScrollRevealCSS>
        </div>

        <ScrollRevealCSS direction="up" delay={0.05}>
          <ZoneMerawat data={data.knowledge_zone_merawat} />
        </ScrollRevealCSS>

        <ScrollRevealCSS direction="right" delay={0.05}>
          <ZoneMenggunakan data={data.knowledge_zone_menggunakan} />
        </ScrollRevealCSS>

        <ScrollRevealCSS direction="up" delay={0.08}>
          <EditorialBoard data={data.knowledge_editorial} dbMembers={teamMembers} />
        </ScrollRevealCSS>

        <ScrollRevealCSS direction="up" delay={0.1}>
          <TrenSection data={data.knowledge_tren} />
        </ScrollRevealCSS>
      </div>
    </>
  );
}
