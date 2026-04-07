// Server Component — no "use client" needed
import type { Metadata } from "next";
import { Hero } from "@/shared/components/storefront/homepage/Hero";
import { TrustStrip } from "@/shared/components/storefront/homepage/TrustStrip";
import { CatalogSection } from "@/shared/components/storefront/homepage/CatalogSection";
import { OrderProcess } from "@/shared/components/storefront/homepage/OrderProcess";
import { TeamSection } from "@/shared/components/storefront/homepage/TeamSection";
import { GreenSpaceCTA } from "@/shared/components/storefront/homepage/GreenSpaceCTA";
import { B2BSection } from "@/shared/components/storefront/homepage/B2BSection";
import { JournalSection } from "@/shared/components/storefront/homepage/JournalSection";
import { ConsultationCTA } from "@/shared/components/storefront/homepage/ConsultationCTA";
import { ExcellenceSection } from "@/shared/components/storefront/homepage/ExcellenceSection";
import { TestimonialsSection } from "@/shared/components/storefront/homepage/TestimonialsSection";
import { NewsletterSection } from "@/shared/components/storefront/homepage/NewsletterSection";
import { ScrollRevealCSS } from "@/shared/ui/ScrollRevealCSS";

import { getHomepageContent } from "@/shared/lib/data/page-content-typed";
import { getCachedProducts } from "@/shared/lib/data/products";
import { getCachedTeamMembers } from "@/shared/lib/data/staff-profiles";
import { getHomepageTestimonials } from "@/shared/lib/data/reviews";
import { cacheLife } from "next/cache";

/**
 * Cached timestamp for badge calculations ("New" product badge).
 * Captured when cache is populated — keeps homepage 100% static-safe.
 *
 * EPHEMERAL COMPUTED CACHE — no cacheTag() by design:
 *   - Not domain data (no DB entity behind it)
 *   - No event would ever invalidate it (no revalidateTag counterpart)
 *   - Expires naturally via cacheLife("hours")
 */
async function getCachedNowMs(): Promise<number> {
  "use cache";
  cacheLife("hours");
  return Date.now();
}

export const metadata: Metadata = {
  title: {
    absolute: "BMJ Plant Store — Toko Tanaman Hias Premium",
  },
  description:
    "Koleksi Monstera, Philodendron, Alocasia, dan tanaman tropis langka. Pengiriman aman ke seluruh Indonesia.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "BMJ Plant Store — Toko Tanaman Hias Premium",
    description:
      "Koleksi Monstera, Philodendron, Alocasia, dan tanaman tropis langka. Pengiriman aman ke seluruh Indonesia.",
    url: "/",
  },
};

export default async function HomePage() {
  // Fetch sections (typed + validated) + products + team + timestamp in parallel
  const [sections, dbProducts, teamMembers, nowMs] = await Promise.all([
    getHomepageContent(),
    getCachedProducts({ take: 12 }),
    getCachedTeamMembers(),
    getCachedNowMs(),
  ]);

  // Fetch testimonials view-model (limit from CMS, mapping in data layer)
  const testimonials = await getHomepageTestimonials(sections.testimonials_section.limit);

  // Transform DB products → CatalogSection shape
  const catalogPlants = dbProducts.map((p) => ({
    id: p.id,
    name: p.name,
    slug: p.slug,
    scientificName: p.scientificName,
    price: Number(p.price),
    stock: p.stock,
    createdAt: p.createdAt ?? new Date(0),
    family: null,
    usageIndoor: true,
    usageOutdoor: true,
    usageAirPurifier: true,
    usageHanging: false,
    usageTerrarium: false,
    usageGift: true,
    plantGroup: { name: p.category?.name || "Aroid", slug: p.category?.slug || "aroid" },
    plantType: { name: "Indoor", slug: "indoor" },
    images: p.images.map((img) => ({ src: img.url, alt: img.alt })),
  }));

  return (
    <div id="page-home" className="container-page page-sections scroll-smooth">
      <Hero data={sections.hero_bento} trustStripData={sections.trust_strip}>
        <TrustStrip data={sections.trust_strip} />
      </Hero>

      <ScrollRevealCSS direction="up" delay={0.05}>
        <CatalogSection
          settings={sections.catalog_section}
          plants={catalogPlants}
          topSellerIds={[]}
          nowMs={nowMs}
        />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="up" delay={0.1}>
        <OrderProcess data={sections.order_process} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="up" delay={0.05}>
        <TeamSection data={sections.team_section} dbMembers={teamMembers} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="left" delay={0.05}>
        <GreenSpaceCTA data={sections.greenspace_cta} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="right" delay={0.05}>
        <B2BSection data={sections.b2b_section} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="up" delay={0.05}>
        <JournalSection data={sections.journal_section} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="up" delay={0.1}>
        <ConsultationCTA data={sections.consultation_cta} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="up" delay={0.05}>
        <ExcellenceSection data={sections.excellence_section} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="up" delay={0.1}>
        <TestimonialsSection testimonials={testimonials} />
      </ScrollRevealCSS>

      <ScrollRevealCSS direction="up" delay={0.15}>
        <NewsletterSection data={sections.newsletter_section} />
      </ScrollRevealCSS>
    </div>
  );
}
