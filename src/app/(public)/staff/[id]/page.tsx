// src/app/(storefront)/staff/[id]/page.tsx — Server Component
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getStaffProfileById } from "@/shared/lib/data/staff-profiles";

type Props = {
  params: Promise<{ id: string }>;
};

/** Dynamic SEO metadata — per Next.js generateMetadata best practice */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const profile = await getStaffProfileById(id);

  if (!profile) {
    return { title: "Staff Tidak Ditemukan" };
  }

  const name = profile.shortName || profile.user?.name || "Staff BMJ";
  return {
    title: `${name} — ${profile.title}`,
    description: profile.bio
      ? `${profile.bio.substring(0, 160)}`
      : `Profil ${name}, ${profile.title} di BMJ Plant Store.`,
    alternates: {
      canonical: `/staff/${id}`,
    },
    openGraph: {
      title: `${name} — ${profile.title} | BMJ Plant Store`,
      description: profile.bio
        ? profile.bio.substring(0, 200)
        : `Profil ${name}, ${profile.title}.`,
      url: `/staff/${id}`,
    },
  };
}

export default async function StaffProfilePage({ params }: Props) {
  const { id } = await params;
  const profile = await getStaffProfileById(id);

  if (!profile) {
    notFound();
  }

  const displayName = profile.shortName || profile.user?.name || "Staff BMJ";
  const initials = displayName
    .split(/\s+/)
    .map((w) => w.replace(/\./g, "")[0]?.toUpperCase() ?? "")
    .slice(0, 2)
    .join("");

  return (
    <div className="container-page py-12 md:py-20">
      <div className="mx-auto max-w-3xl">
        {/* Profile Header */}
        <div className="mb-10 flex flex-col items-center gap-6 md:flex-row md:items-start">
          {/* Avatar */}
          <div className="from-primary to-primary/80 flex h-32 w-32 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br md:h-40 md:w-40">
            {profile.avatar ? (
              <Image
                src={profile.avatar}
                alt={displayName}
                width={160}
                height={160}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="font-serif text-5xl font-bold text-white/90 select-none md:text-6xl">
                {initials}
              </span>
            )}
          </div>

          {/* Name & Title */}
          <div className="text-center md:text-left">
            <h1 className="text-foreground mb-1 font-serif text-2xl font-bold md:text-3xl">
              {displayName}
            </h1>
            <p className="text-primary mb-2 text-sm font-semibold md:text-base">{profile.title}</p>
            <div className="flex flex-wrap justify-center gap-2 md:justify-start">
              {profile.badge && (
                <span className="bg-accent/10 border-accent/30 text-accent inline-block rounded-full border px-3 py-1 text-xs font-bold tracking-wider uppercase">
                  {profile.badge}
                </span>
              )}
              {profile.staffRole && (
                <span className="bg-muted border-border text-muted-foreground inline-block rounded-full border px-3 py-1 text-xs font-medium">
                  {profile.staffRole}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Bio */}
        {profile.bio && (
          <div className="mb-10">
            <h2 className="text-foreground mb-3 font-serif text-lg font-semibold">Tentang</h2>
            <p className="text-muted-foreground leading-relaxed">{profile.bio}</p>
          </div>
        )}

        {/* Articles */}
        {profile.articles && profile.articles.length > 0 && (
          <div className="mb-10">
            <h2 className="text-foreground mb-4 font-serif text-lg font-semibold">
              Artikel Terbaru
            </h2>
            <div className="space-y-3">
              {profile.articles.map((article) => (
                <Link
                  key={article.slug}
                  href={`/knowledge/${article.slug}`}
                  className="bg-card border-border hover:border-primary/30 block rounded-xl border p-4 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-primary text-lg">article</span>
                    <div>
                      <h3 className="text-foreground text-sm font-medium">{article.title}</h3>
                      {article.category && (
                        <p className="text-muted-foreground mt-0.5 text-xs">{article.category}</p>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Curated Products */}
        {profile.curatedProducts && profile.curatedProducts.length > 0 && (
          <div className="mb-10">
            <h2 className="text-foreground mb-4 font-serif text-lg font-semibold">Produk Kurasi</h2>
            <div className="space-y-3">
              {profile.curatedProducts.map((product) => (
                <Link
                  key={product.slug}
                  href={`/product/${product.slug}`}
                  className="bg-card border-border hover:border-primary/30 block rounded-xl border p-4 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-accent text-lg">eco</span>
                    <h3 className="text-foreground text-sm font-medium">{product.name}</h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Back link */}
        <div className="border-border border-t pt-6">
          <Link
            href="/overview#tim"
            className="text-muted-foreground hover:text-primary inline-flex items-center gap-2 text-sm transition-colors"
          >
            <span className="material-symbols-outlined text-lg">arrow_back</span>
            Kembali ke Tim Kami
          </Link>
        </div>
      </div>
    </div>
  );
}
