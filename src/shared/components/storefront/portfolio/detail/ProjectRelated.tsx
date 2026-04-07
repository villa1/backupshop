import Link from "next/link";
import Image from "next/image";
type RelatedProject = {
  slug: string;
  title: string;
  category: string;
  location: string;
  heroImage: string | null;
  heroImageAlt: string | null;
};

type ProjectRelatedProps = {
  projects: RelatedProject[];
};

export default function ProjectRelated({ projects }: ProjectRelatedProps) {
  if (projects.length === 0) return null;

  return (
    <section className="mb-12">
      <h2 className="text-brand-dark mb-6 font-serif text-2xl">Proyek Terkait</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {projects.map((p) => (
          <Link
            key={p.slug}
            href={`/portfolio/${p.slug}`}
            className="group relative aspect-[4/3] overflow-hidden rounded-2xl"
          >
            <Image
              src={p.heroImage || "/placeholder.jpg"}
              alt={p.heroImageAlt || p.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
            <div className="from-brand-dark/70 absolute inset-0 bg-gradient-to-t to-transparent" />
            <div className="absolute right-0 bottom-0 left-0 p-4">
              <span className="text-2xs text-brand-accent/80 font-bold tracking-wider uppercase">
                {p.category}
              </span>
              <h3 className="group-hover:text-brand-accent font-serif text-sm leading-snug text-white transition-colors">
                {p.title}
              </h3>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
