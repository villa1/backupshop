// Server Component — wraps client WishlistContent in Suspense boundary
import type { Metadata } from "next";
import { Suspense } from "react";
import WishlistContent from "@/shared/components/storefront/wishlist/WishlistContent";
import { BreadcrumbJsonLd } from "@/shared/components/seo/BreadcrumbJsonLd";
import { WishlistGridFallbackSkeleton } from "@/shared/ui/skeletons";

export const metadata: Metadata = {
  title: "Wishlist Saya",
  description: "Daftar tanaman hias favorit Anda di BMJ Plant Store.",
  alternates: { canonical: "/wishlist" },
  openGraph: {
    title: "Wishlist Saya | BMJ Plant Store",
    description: "Daftar tanaman hias favorit Anda.",
    url: "/wishlist",
  },
};

export default function WishlistPage() {
  return (
    <>
      <BreadcrumbJsonLd
        items={[
          { name: "Beranda", url: "https://bmjplantstore.com" },
          { name: "Wishlist", url: "https://bmjplantstore.com/wishlist" },
        ]}
      />
      <div className="container-page py-8">
        <h1 className="mb-6 font-serif text-2xl font-bold md:text-3xl">Wishlist Saya</h1>
        <Suspense fallback={<WishlistGridFallbackSkeleton />}>
          <WishlistContent />
        </Suspense>
      </div>
    </>
  );
}
