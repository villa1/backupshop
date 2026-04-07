import Image from "next/image";
import type { OverviewAboutData } from "@/shared/lib/schemas/overview-sections";
import greenhouseImg from "@/assets/images/greenhouse-interior.webp";

type Props = { data: OverviewAboutData };

export function OverviewAbout({ data }: Props) {
  // aboutImage falls back to static import if schema default is empty string
  const resolvedImage = data.aboutImage || greenhouseImg;

  return (
    <section
      id="tentang-kami"
      className="bg-card border-border overflow-hidden rounded-2xl border lg:rounded-3xl"
    >
      <div className="grid grid-cols-1 gap-0 lg:grid-cols-12">
        {/* Text — 7 cols */}
        <div className="flex flex-col justify-center p-6 lg:col-span-7 lg:p-12">
          <span className="bg-accent/10 border-accent/30 text-accent text-2xs mb-4 inline-block w-fit rounded-full border px-3 py-1.5 font-bold tracking-wider uppercase lg:mb-6 lg:text-xs">
            {data.badge}
          </span>

          <h2 className="text-foreground mb-4 font-serif text-xl leading-snug font-bold lg:mb-6 lg:text-3xl">
            {data.heading}
          </h2>

          <div className="text-muted-foreground space-y-4 text-sm leading-relaxed lg:text-base">
            {data.paragraphs.map((p: string, i: number) => (
              <p key={i}>{p}</p>
            ))}
          </div>

          {/* Mini stats */}
          <div className="border-border mt-6 flex items-center gap-6 border-t pt-5 lg:mt-8 lg:gap-8 lg:pt-6">
            <div className="text-center">
              <span className="text-foreground block font-serif text-2xl font-bold lg:text-3xl">
                {data.stat1Value}
              </span>
              <span className="text-2xs text-muted-foreground font-medium tracking-wide uppercase lg:text-xs">
                {data.stat1Label}
              </span>
            </div>
            <div className="bg-border h-10 w-px" />
            <div className="text-center">
              <span className="text-accent block font-serif text-2xl font-bold lg:text-3xl">
                {data.stat2Value}
              </span>
              <span className="text-2xs text-muted-foreground font-medium tracking-wide uppercase lg:text-xs">
                {data.stat2Label}
              </span>
            </div>
          </div>
        </div>

        {/* Photo — 5 cols */}
        <div className="relative h-[280px] min-h-[300px] lg:col-span-5 lg:h-auto">
          <Image
            src={resolvedImage}
            alt={data.aboutImageAlt}
            fill
            className="object-cover"
            sizes="(max-width: 1024px) 100vw, 42vw"
          />
        </div>
      </div>
    </section>
  );
}
