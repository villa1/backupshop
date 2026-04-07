import StorefrontShell from "@/shared/components/storefront/layout/storefront-shell";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return <StorefrontShell>{children}</StorefrontShell>;
}
