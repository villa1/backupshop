// Server Component — layout shell (no hooks, no state)

import { Navbar } from "@/shared/components/storefront/layout/navbar";
import { Footer } from "@/shared/components/storefront/layout/Footer";
import { MobileBottomBar } from "@/shared/components/storefront/layout/MobileBottomBar";
import { WhatsAppFAB } from "@/shared/components/storefront/layout/WhatsAppFAB";
import { OrganizationJsonLd } from "@/shared/components/seo/OrganizationJsonLd";
import { getPageContent } from "@/shared/lib/data/page-content";
import { navbarSettingsSchema } from "@/shared/lib/schemas/global-sections";

export default async function StorefrontShell({ children }: { children: React.ReactNode }) {
  const rawNavbar = await getPageContent("navbar");
  const navbarSettings = rawNavbar ? navbarSettingsSchema.parse(rawNavbar) : undefined;

  return (
    <>
      <div className="relative flex w-full flex-col" style={{ overflowX: "clip" }}>
        <OrganizationJsonLd />
        <a
          href="#main-content"
          className="focus:bg-brand-dark sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[200] focus:rounded-lg focus:px-4 focus:py-2 focus:text-white focus:shadow-lg focus:outline-none"
        >
          Langsung ke konten utama
        </a>
        <Navbar settings={navbarSettings} />
        <main id="main-content" className="storefront-main relative z-0 w-full flex-1">
          {children}
        </main>
        <Footer />
        <MobileBottomBar />
        {/* CartDrawer now rendered globally in ClientLayout */}
        <WhatsAppFAB />
      </div>
    </>
  );
}
