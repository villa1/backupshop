import Image from "next/image";

type ProjectHeroProps = {
  title: string;
  category: string;
  heroImage: string | null;
  heroImageAlt: string | null;
  location: string;
  scale: string;
};

export default function ProjectHero({
  title,
  category,
  heroImage,
  heroImageAlt,
  location,
  scale,
}: ProjectHeroProps) {
  return (
    <section className="relative mb-8 min-h-[300px] overflow-hidden rounded-3xl md:min-h-[440px]">
      <Image
        src={heroImage || "/placeholder.jpg"}
        alt={heroImageAlt || title}
        fill
        className="object-cover"
        priority
        sizes="100vw"
      />
      <div className="from-brand-dark/80 via-brand-dark/30 absolute inset-0 bg-gradient-to-t to-transparent" />
      <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12">
        <span className="bg-brand-accent/90 text-brand-dark text-2xs mb-4 self-start rounded-full px-3 py-1 font-bold tracking-wider uppercase">
          {category}
        </span>
        <h1 className="mb-3 font-serif text-3xl leading-tight text-white md:text-5xl">{title}</h1>
        <div className="flex items-center gap-6 text-sm text-white/70">
          <span className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-base">location_on</span>
            {location}
          </span>
          <span className="flex items-center gap-1.5">
            <span className="material-symbols-outlined text-base">forest</span>
            {scale}
          </span>
        </div>
      </div>
    </section>
  );
}
