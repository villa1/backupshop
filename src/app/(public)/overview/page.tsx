// Server Component — no "use client" needed
import type { Metadata } from "next";
import { OverviewHero } from "@/shared/components/storefront/overview/OverviewHero";
import { OverviewStickyNav } from "@/shared/components/storefront/overview/OverviewStickyNav";
import { OverviewStats } from "@/shared/components/storefront/overview/OverviewStats";
import { OverviewAbout } from "@/shared/components/storefront/overview/OverviewAbout";
import { OverviewNetwork } from "@/shared/components/storefront/overview/OverviewNetwork";
import { OverviewGallery } from "@/shared/components/storefront/overview/OverviewGallery";
import { OverviewTeam } from "@/shared/components/storefront/overview/OverviewTeam";
import { OverviewLogistics } from "@/shared/components/storefront/overview/OverviewLogistics";
import { OverviewGuarantee } from "@/shared/components/storefront/overview/OverviewGuarantee";
import { OverviewTestimonials } from "@/shared/components/storefront/overview/OverviewTestimonials";
import { OverviewFAQ } from "@/shared/components/storefront/overview/OverviewFAQ";
import { OverviewContact } from "@/shared/components/storefront/overview/OverviewContact";
import { ScrollRevealCSS } from "@/shared/ui/ScrollRevealCSS";
import { getOverviewContent } from "@/shared/lib/data/page-content-typed";
import { getCachedTeamMembers } from "@/shared/lib/data/staff-profiles";

export const metadata: Metadata = {
  title: "Tentang Kami",
  description:
    "Nursery tanaman hias premium di Indonesia. Spesialis Monstera, Philodendron, dan tanaman langka.",
  alternates: {
    canonical: "/overview",
  },
  openGraph: {
    title: "Tentang Kami | BMJ Plant Store",
    description:
      "Nursery tanaman hias premium di Indonesia. Spesialis Monstera, Philodendron, dan tanaman langka.",
    url: "/overview",
  },
};

export default async function OverviewPage() {
  const [data, teamMembers] = await Promise.all([
    getOverviewContent(),
    getCachedTeamMembers(),
  ]);

  return (
    <div id="page-overview" className="flex min-h-screen flex-col pb-16">
      <div className="container-page page-sections">
        <OverviewHero data={data.overview_hero} />
      </div>
      <OverviewStickyNav data={data.overview_sticky_nav} />
      <div className="container-page space-y-16 pt-12 pb-24 md:space-y-32">
        <ScrollRevealCSS direction="up" delay={0.05}>
          <OverviewStats data={data.overview_stats} />
        </ScrollRevealCSS>

        <ScrollRevealCSS direction="up" delay={0.08}>
          <OverviewAbout data={data.overview_about} />
        </ScrollRevealCSS>

        <ScrollRevealCSS direction="left" delay={0.05}>
          <OverviewNetwork data={data.overview_network} />
        </ScrollRevealCSS>

        <ScrollRevealCSS direction="up" delay={0.05}>
          <OverviewGallery data={data.overview_gallery} />
        </ScrollRevealCSS>

        <ScrollRevealCSS direction="up" delay={0.08}>
          <OverviewTeam data={data.overview_team} dbMembers={teamMembers} />
        </ScrollRevealCSS>

        <ScrollRevealCSS direction="right" delay={0.05}>
          <OverviewLogistics data={data.overview_logistics} />
        </ScrollRevealCSS>

        <ScrollRevealCSS direction="up" delay={0.05}>
          <OverviewGuarantee data={data.overview_guarantee} />
        </ScrollRevealCSS>

        <ScrollRevealCSS direction="up" delay={0.08}>
          <OverviewTestimonials data={data.overview_testimonials} />
        </ScrollRevealCSS>

        <ScrollRevealCSS direction="up" delay={0.05}>
          <OverviewFAQ data={data.overview_faq} />
        </ScrollRevealCSS>

        <ScrollRevealCSS direction="up" delay={0.1}>
          <OverviewContact data={data.overview_contact} />
        </ScrollRevealCSS>
      </div>
    </div>
  );
}
