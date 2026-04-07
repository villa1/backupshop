import Link from "next/link";
import { Button } from "@/shared/ui/button";
import { Search, ArrowLeft } from "lucide-react";

/**
 * Product-specific 404 page.
 * Triggered when `notFound()` is called from product/[slug]/page.tsx
 * (i.e., slug doesn't match any product in catalog).
 *
 * Unlike the root not-found.tsx, this provides product-specific context
 * and directs users to the product catalog instead of the homepage.
 */
export default function ProductNotFound() {
  return (
    <div className="container-page py-20 text-center">
      <div className="mx-auto max-w-md">
        <div className="bg-muted mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full">
          <Search className="text-muted-foreground h-8 w-8" />
        </div>
        <h2 className="mb-3 font-serif text-2xl font-bold">Produk Tidak Ditemukan</h2>
        <p className="text-muted-foreground mb-6 leading-relaxed">
          Produk yang Anda cari mungkin sudah tidak tersedia, terjual habis, atau URL tidak valid.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/product">
              <Search className="mr-2 h-4 w-4" />
              Jelajahi Katalog
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Ke Beranda
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
