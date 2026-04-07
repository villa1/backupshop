"use client";

import Link from "next/link";
import { Button } from "@/shared/ui/button";
import { Home, Search, ArrowLeft, Leaf } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center px-4">
      <div className="max-w-md text-center">
        {/* Illustration */}
        <div className="relative mx-auto mb-8 h-40 w-40">
          <div className="bg-primary/5 absolute inset-0 animate-pulse rounded-full" />
          <div className="bg-primary/10 absolute inset-4 flex items-center justify-center rounded-full">
            <Leaf className="text-primary/40 h-16 w-16" />
          </div>
          <span className="text-primary/20 absolute -top-2 -right-2 text-6xl font-black">4</span>
          <span className="text-primary/20 absolute -bottom-2 -left-2 text-6xl font-black">4</span>
        </div>

        <h1 className="mb-3 font-serif text-3xl font-bold md:text-4xl">Halaman Tidak Ditemukan</h1>
        <p className="text-muted-foreground mb-8 leading-relaxed">
          Sepertinya tanaman yang Anda cari belum tumbuh di sini. Coba kembali ke beranda atau
          jelajahi koleksi kami.
        </p>

        <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg">
            <Link href="/">
              <Home className="mr-2 h-4 w-4" />
              Ke Beranda
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link href="/product">
              <Search className="mr-2 h-4 w-4" />
              Lihat Produk
            </Link>
          </Button>
        </div>

        <Button variant="ghost" size="sm" className="mt-6" onClick={() => window.history.back()}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          Kembali ke halaman sebelumnya
        </Button>
      </div>
    </div>
  );
}
