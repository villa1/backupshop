import Link from "next/link";
import Image from "next/image";
type ArticleHeroProps = {
  title: string;
  subtitle: string;
  heroImage: string;
  heroImageAlt: string;
  author: string;
  date: string;
  readTime: string;
  breadcrumb: { label: string; href: string }[];
};

export default function ArticleHero({
  title,
  subtitle,
  heroImage,
  heroImageAlt,
  author,
  date,
  readTime,
  breadcrumb,
}: ArticleHeroProps) {
  return (
    <section className="bg-primary mb-8 grid h-auto grid-cols-1 gap-0 overflow-hidden rounded-2xl shadow-md lg:h-[450px] lg:grid-cols-2">
      {/* ── Text Panel ── */}
      <div className="text-primary-foreground relative order-2 flex flex-col justify-between p-8 lg:order-1 lg:p-12">
        {/* Breadcrumb */}
        <nav className="text-primary-foreground/40 mb-6 flex items-center gap-2 font-sans text-xs">
          {breadcrumb.map((item, i) => (
            <span key={i} className="flex items-center gap-2">
              {i > 0 && <span className="material-symbols-outlined text-sm">chevron_right</span>}
              <Link href={item.href} className="hover:text-accent transition-colors">
                {item.label}
              </Link>
            </span>
          ))}
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="truncate">{title}</span>
        </nav>

        {/* Title + Subtitle */}
        <div className="relative z-10">
          <h1 className="text-accent mb-6 font-serif text-3xl leading-[1.1] italic lg:text-5xl">
            {title}
          </h1>
          <p className="text-primary-foreground/80 mb-8 max-w-md text-sm leading-relaxed lg:text-base">
            {subtitle}
          </p>
        </div>

        {/* Author / Date / Read Time */}
        <div className="text-primary-foreground/60 border-primary-foreground/10 mt-auto flex flex-wrap items-center gap-6 border-t pt-6 text-xs font-medium">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-accent text-sm">verified</span>
            <span>{author}</span>
          </div>
          <div className="bg-accent h-1 w-1 rounded-full" />
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-accent text-sm">calendar_today</span>
            <span>{date}</span>
          </div>
          <div className="bg-accent h-1 w-1 rounded-full" />
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-accent text-sm">schedule</span>
            <span>{readTime}</span>
          </div>
        </div>
      </div>

      {/* ── Image Panel (desktop only) ── */}
      <div className="relative order-1 h-64 lg:order-2 lg:h-full">
        <Image
          src={heroImage}
          alt={heroImageAlt}
          fill
          className="object-cover object-center"
          priority
          sizes="(max-width: 1024px) 100vw, 50vw"
        />
        <div className="to-primary/20 absolute inset-0 bg-gradient-to-l from-transparent" />
      </div>
    </section>
  );
}
