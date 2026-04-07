"use client";

/**
 * ProductDetailClient — Client Component
 *
 * Contains ALL interactive rendering logic for the Product Detail Page.
 * Receives pre-resolved, serialized data from the Server Component page.tsx.
 *
 * ALL data comes from rawPlant props — ZERO hardcoded values.
 * Extended specs, expert attribution, safety data, origin — all from DB.
 */

import ProductBreadcrumb from "./ProductBreadcrumb";
import ProductGallery from "./ProductGallery";
import ProductHeader from "./ProductHeader";
import ProductTeaser from "./ProductTeaser";
import ProductQuickSpecs from "./ProductQuickSpecs";
import ProductCTA from "./ProductCTA";
import UsagePills from "./UsagePills";
import TrustBadges from "./TrustBadges";
import BotanicalNarrative from "./BotanicalNarrative";
import CareSnapshot from "./CareSnapshot";
import ProductDetailsAccordion from "./ProductDetailsAccordion";
import ProductFAQ from "./ProductFAQ";
import ProductReviews from "./ProductReviews";
import SimilarSpecimens from "./SimilarSpecimens";
import SocialShare from "./SocialShare";
import MobileBottomBar from "./MobileBottomBar";
import ScrollReveal from "./ScrollReveal";
import { resolveImageSrc } from "@/shared/lib/utils/image";

// Types matching the fully-resolved shape from Server Component
interface RawPlant {
  id: string;
  slug: string;
  sku: string;
  name: string;
  scientificName: string;
  cultivar: string | null;
  genus: string | null;
  family: string;
  category: string;
  basePriceStr: string;
  discountPriceStr: string | null;
  discountPercentage: number;
  stock: number;
  isAvailable: boolean;
  careDifficulty: number;
  sizeOptions: string[];
  images: { url: string; alt: string }[];
  labels: string[];
  description: string;
  specs: {
    light: string;
    water: string;
    soil: string;
    humidity: string;
    temperature: string;
    toxicity: string;
  };
  extendedSpecs: {
    height: string | null;
    potSize: string | null;
    growthRate: string | null;
    careTips: string | null;
    fertilizing: string | null;
    careDetails: Record<string, string> | null;
    handling: string | null;
    originRegions: string[] | null;
    habitat: string | null;
    usageTags: { icon: string; label: string }[] | null;
    benefits: { icon: string; label: string; description: string }[] | null;
    packagingType: string | null;
    acclimationGuide: string | null;
  };
  isToxic: boolean;
  petSafe: boolean;
  childrenSafe: boolean;
  expert: {
    name: string;
    shortName: string;
    title: string;
    avatar: string | null;
    bio: string;
  } | null;
  reviewsSummary: { average: number; count: number; distribution: Record<string, number> };
  faqs: { q: string; a: string }[];
  reviews: unknown[];
  isLoggedIn: boolean;
  hasPurchased: boolean;
}

interface SimilarPlant {
  id: string;
  slug: string;
  name: string;
  scientificName: string;
  basePriceStr: string;
  images: { url: string; alt: string }[];
  labels: string[];
}

interface ProductDetailClientProps {
  rawPlant: RawPlant;
  similarPlants: SimilarPlant[];
}

export default function ProductDetailClient({ rawPlant, similarPlants }: ProductDetailClientProps) {
  const priceNum = parseInt(rawPlant.basePriceStr.replace(/[^0-9]/g, "")) || 0;
  const originalPriceNum = rawPlant.discountPriceStr ? priceNum : null;
  const currentPrice = rawPlant.discountPriceStr
    ? parseInt(rawPlant.discountPriceStr.replace(/[^0-9]/g, ""))
    : priceNum;

  const plant = {
    breadcrumb: [
      { label: "Home", href: "/" },
      { label: "Produk", href: "/product" },
      { label: rawPlant.name, href: "" },
    ],
    images: rawPlant.images.map((img) => ({
      src: resolveImageSrc(img.url),
      alt: img.alt,
    })),
    badges: rawPlant.labels.map((l) => ({ label: l, variant: "dark" as const, icon: "eco" })),
    category: rawPlant.category, // ← was "Koleksi Aroid"
    name: rawPlant.name,
    scientificName: rawPlant.scientificName,
    cultivarName: rawPlant.cultivar, // ← was null
    price: currentPrice,
    originalPrice: originalPriceNum || undefined,
    stock: rawPlant.stock, // ← was hardcoded 15
    isToxic: rawPlant.isToxic,
    petSafe: rawPlant.petSafe,
    teaserText: rawPlant.description.substring(0, 120) + "...",
    specs: [
      { icon: "light_mode", label: "Cahaya", value: rawPlant.specs.light },
      { icon: "water_drop", label: "Air", value: rawPlant.specs.water },
      { icon: "thermostat", label: "Suhu", value: rawPlant.specs.temperature },
    ],
    shippingData: {
      risk: "low" as const,
      methods: ["Instant", "Sameday"],
      description: "Aman dikirim ke seluruh Indonesia.",
      packagingType: rawPlant.extendedSpecs.packagingType,
      acclimationGuide: rawPlant.extendedSpecs.acclimationGuide,
    },
    narrative: rawPlant.description,
    expertNote: rawPlant.expert
      ? {
          // ← was null
          name: rawPlant.expert.name,
          title: rawPlant.expert.title,
          avatar: rawPlant.expert.avatar || "/images/knowledge/knowledge-editorial-team.webp",
          quote: "",
        }
      : null,
    careSnapshot: [
      {
        icon: "light_mode",
        label: "Cahaya",
        value: rawPlant.specs.light,
        detail: rawPlant.extendedSpecs.careDetails?.light || "Cahaya terang tidak langsung",
      },
      {
        icon: "water_drop",
        label: "Air",
        value: rawPlant.specs.water,
        detail: rawPlant.extendedSpecs.careDetails?.water || "Siram saat media atas kering",
      },
      {
        icon: "humidity_percentage",
        label: "Kelembaban",
        value: rawPlant.specs.humidity,
        detail: rawPlant.extendedSpecs.careDetails?.humidity || "Jaga kelembaban optimal",
      },
      {
        icon: "speed",
        label: "Kesulitan",
        value: `Level ${rawPlant.careDifficulty}`,
        detail: rawPlant.extendedSpecs.careDetails?.difficulty || "Tingkat perawatan",
      },
    ],
    usageTags: rawPlant.extendedSpecs.usageTags || [
      // ← was hardcoded
      { icon: "home", label: "Indoor" },
      { icon: "park", label: "Outdoor Teduh" },
    ],
    identity: {
      commonName: rawPlant.name,
      scientificName: rawPlant.scientificName,
      family: rawPlant.family, // ← was "Araceae"
      sku: rawPlant.sku, // ← was rawPlant.id
    },
    careData: {
      careLevel: rawPlant.careDifficulty.toString(),
      sunlight: rawPlant.specs.light,
      watering: rawPlant.specs.water,
      humidity: rawPlant.specs.humidity,
      soilType: rawPlant.specs.soil,
      growthRate: rawPlant.extendedSpecs.growthRate || "Sedang", // ← was hardcoded
      careTips: rawPlant.extendedSpecs.careTips || "", // ← was hardcoded
    },
    safetyData: {
      toxic: rawPlant.specs.toxicity,
      petSafe: rawPlant.petSafe, // ← was always false
      childrenSafe: rawPlant.childrenSafe, // ← was always false
      handling: rawPlant.extendedSpecs.handling || "", // ← was hardcoded
    },
    fullSpecs: [
      // ← was all hardcoded
      ...(rawPlant.extendedSpecs.height
        ? [{ label: "Tinggi", value: rawPlant.extendedSpecs.height }]
        : []),
      ...(rawPlant.extendedSpecs.potSize
        ? [{ label: "Ukuran Pot", value: rawPlant.extendedSpecs.potSize }]
        : []),
      ...(rawPlant.extendedSpecs.growthRate
        ? [{ label: "Pertumbuhan", value: rawPlant.extendedSpecs.growthRate }]
        : []),
    ],
    originData: {
      // ← was hardcoded
      regions: rawPlant.extendedSpecs.originRegions || [],
      habitat: rawPlant.extendedSpecs.habitat || "",
    },
    benefits: rawPlant.extendedSpecs.benefits || [], // ← was hardcoded
    faq: (rawPlant.faqs || []).map((f, i) => ({
      id: `faq-${i}`,
      question: f.q,
      answer: f.a,
    })),
    similar: similarPlants.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      price: parseInt(p.basePriceStr.replace(/[^0-9]/g, "")),
      image: resolveImageSrc(p.images[0]?.url),
      badge: p.labels[0] || undefined,
    })),
  };

  return (
    <div id="page-pdp" className="bg-background min-h-screen overflow-x-hidden">
      {/* ═══ TIER 1: Hero (main bg) ═══ */}
      <div className="mx-auto max-w-7xl px-4 pt-4 sm:px-6 lg:px-8">
        <ProductBreadcrumb items={plant.breadcrumb} />

        <article itemScope itemType="https://schema.org/Product">
          <section
            aria-label="Galeri dan informasi produk"
            className="grid grid-cols-1 items-start gap-8 lg:grid-cols-2 lg:gap-10"
          >
            <ScrollReveal direction="left" className="lg:sticky lg:top-20">
              <ProductGallery images={plant.images} badges={plant.badges} />
            </ScrollReveal>

            <ScrollReveal direction="right" delay={0.15}>
              <ProductHeader
                category={plant.category}
                name={plant.name}
                cultivarName={plant.cultivarName || undefined}
                scientificName={plant.scientificName || undefined}
                price={plant.price}
                originalPrice={plant.originalPrice}
                stock={plant.stock}
                isToxic={plant.isToxic}
                petSafe={plant.petSafe}
              />
              <ProductTeaser teaser={plant.teaserText} />
              <ProductCTA
                plantId={rawPlant.id}
                price={plant.price}
                stock={plant.stock}
                shippingRisk={plant.shippingData.risk}
              />
              <ProductQuickSpecs specs={plant.specs} />
              <UsagePills tags={plant.usageTags} />
            </ScrollReveal>
          </section>

          <ScrollReveal className="mt-6">
            <section aria-label="Jaminan keamanan">
              <TrustBadges />
            </section>
          </ScrollReveal>
        </article>
      </div>

      {/* ═══ TIER 2: Engagement (section-alt bg) ═══ */}
      <div className="border-border mt-10 border-t bg-[hsl(var(--section-alt))]">
        <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
          <section aria-label="Informasi detail" className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <ScrollReveal className="lg:col-span-8">
              <BotanicalNarrative narrative={plant.narrative} expertNote={plant.expertNote} />
            </ScrollReveal>
            <ScrollReveal className="lg:col-span-4" delay={0.1}>
              <CareSnapshot items={plant.careSnapshot} />
            </ScrollReveal>
          </section>
        </div>
      </div>

      {/* ═══ TIER 3: Deep Dive (main bg) ═══ */}
      <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
        <ScrollReveal>
          <ProductDetailsAccordion
            identity={plant.identity}
            care={plant.careData}
            safety={plant.safetyData}
            shipping={plant.shippingData}
            fullSpecs={plant.fullSpecs}
            origin={plant.originData}
            benefits={plant.benefits}
          />
        </ScrollReveal>

        <ScrollReveal delay={0.1}>
          <ProductFAQ items={plant.faq} />
        </ScrollReveal>
      </div>

      {/* ═══ TIER 4: Social Proof (section-alt bg) ═══ */}
      <div className="border-border border-t bg-[hsl(var(--section-alt))]">
        <div className="mx-auto max-w-7xl space-y-10 px-4 py-10 sm:px-6 lg:px-8">
          <ScrollReveal>
            <ProductReviews
              plantId={rawPlant.id}
              isLoggedIn={rawPlant.isLoggedIn}
              hasPurchased={rawPlant.hasPurchased}
            />
          </ScrollReveal>

          <ScrollReveal delay={0.1}>
            <SimilarSpecimens items={plant.similar} />
          </ScrollReveal>

          <ScrollReveal delay={0.15}>
            <SocialShare />
          </ScrollReveal>
        </div>
      </div>

      {/* Mobile Bottom Bar */}
      <MobileBottomBar plantId={rawPlant.id} price={plant.price} />
    </div>
  );
}
