import Link from "next/link";
import { Button } from "@/shared/ui/button";
import { FolderOpen, ArrowLeft } from "lucide-react";

/**
 * Portfolio project-specific 404 page.
 * Triggered when `notFound()` is called from portfolio/[slug]/page.tsx.
 */
export default function PortfolioNotFound() {
  return (
    <div className="container-page py-20 text-center">
      <div className="mx-auto max-w-md">
        <div className="bg-muted mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full">
          <FolderOpen className="text-muted-foreground h-8 w-8" />
        </div>
        <h2 className="mb-3 font-serif text-2xl font-bold">Proyek Tidak Ditemukan</h2>
        <p className="text-muted-foreground mb-6 leading-relaxed">
          Proyek yang Anda cari mungkin telah dipindahkan atau URL tidak valid.
        </p>
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild>
            <Link href="/portfolio">
              <FolderOpen className="mr-2 h-4 w-4" />
              Lihat Portfolio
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
