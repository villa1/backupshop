"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Header from "@/shared/layout/header";
import { CartDrawer } from "@/shared/components/storefront/cart/CartDrawer";
import { assertSemanticDOM } from "@/shared/lib/validators/assert-semantic-dom";

interface ClientLayoutProps {
  children: React.ReactNode;
}

const ClientLayout = ({ children }: ClientLayoutProps) => {
  const pathname = usePathname();

  // ── Dev-only: Semantic HTML runtime validator ──
  // Catches structural violations that ESLint cannot detect
  // (multi-component issues like nested forms, multiple h1, heading skips)
  // Zero-cost in production — entire code path tree-shaken
  useEffect(() => {
    assertSemanticDOM();
  }, [pathname]);
  const isProtectedRoute =
    pathname?.startsWith("/dashboard") ||
    pathname?.startsWith("/checkout");

  // Boilerplate header: ONLY for auth routes.
  // All storefront routes use BMJ Navbar via StorefrontShell.
  // Admin/dashboard uses full-bleed StaffDashboardPage layout.
  const showBoilerplateHeader =
    pathname?.startsWith("/auth");

  const showHeader = showBoilerplateHeader;

  return (
    <>
      {showHeader && <Header />}
      <div>{children}</div>
      <CartDrawer />
    </>
  );
};

export default ClientLayout;
