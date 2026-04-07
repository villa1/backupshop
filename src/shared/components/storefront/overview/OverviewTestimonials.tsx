import type { OverviewTestimonialsData } from "@/shared/lib/schemas/overview-sections";

type Props = { data: OverviewTestimonialsData };

interface Testimonial {
  name: string;
  company: string;
  rating: number;
  content: string;
  initials: string;
}

function Stars({ count }: { count: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <span
          key={s}
          className={`material-symbols-outlined [font-variation-settings:'FILL'_1] text-sm ${s <= count ? "text-accent" : "text-muted"}`}
        >
          star
        </span>
      ))}
    </div>
  );
}

export function OverviewTestimonials({ data }: Props) {
  const testimonials = data.testimonials as Testimonial[];

  if (testimonials.length === 0) return null;

  return (
    <section id="testimoni" className="space-y-4 lg:space-y-6">
      {/* Header */}
      <div className="text-center">
        <span className="bg-accent/10 border-accent/30 text-accent text-2xs mb-3 inline-block rounded-full border px-3 py-1.5 font-bold tracking-wider uppercase lg:mb-4 lg:text-xs">
          {data.badge}
        </span>
        <h2 className="text-foreground font-serif text-xl font-bold lg:text-3xl">{data.heading}</h2>
      </div>

      {/* Cards */}
      <div className="scrollbar-hide -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0">
        {testimonials.map((t) => (
          <article
            key={t.name}
            className="bg-card border-border flex w-[280px] flex-shrink-0 flex-col gap-3 rounded-2xl border p-5 lg:w-auto lg:gap-4 lg:p-6"
          >
            <Stars count={t.rating} />

            <blockquote className="text-foreground m-0 flex-1 border-none p-0 text-sm leading-relaxed lg:text-base">
              <p>&ldquo;{t.content}&rdquo;</p>
            </blockquote>

            <footer className="border-border flex items-center gap-3 border-t pt-2">
              {/* Initials avatar */}
              <div className="bg-primary flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full">
                <span className="text-primary-foreground text-xs font-bold">{t.initials}</span>
              </div>
              <div>
                <cite className="text-foreground block text-sm font-semibold not-italic">
                  {t.name}
                </cite>
                <span className="text-muted-foreground text-xs">{t.company}</span>
              </div>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}
