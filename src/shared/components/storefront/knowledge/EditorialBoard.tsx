import Image from "next/image";
import type { KnowledgeEditorialData } from "@/shared/lib/schemas/knowledge-sections";
import type { TeamMemberDB } from "@/shared/lib/data/types/staff";
import editorialImg from "@/assets/images/knowledge-editorial-team.webp";

type Props = {
  data: KnowledgeEditorialData;
  dbMembers?: TeamMemberDB[];
};

export function EditorialBoard({ data, dbMembers }: Props) {
  // Priority: DB data > CMS data. dbMembers is Prisma-optional (not CMS fallback).
  const experts =
    dbMembers && dbMembers.length > 0
      ? dbMembers.map((m) => ({
        name: m.shortName,
        role: m.title,
        specialty: m.bio ?? "",   // Prisma nullable guard — allowed
      }))
      : data.experts;

  return (
    <section className="container-page py-12 md:py-20">
      {/* Header */}
      <div className="mb-8 md:mb-12">
        <span className="border-border text-muted-foreground mb-3 inline-block rounded-full border px-3 py-1 text-[10px] font-bold tracking-[0.15em] uppercase">
          {data.badgeText}
        </span>
        <h2 className="text-foreground mb-2 font-serif text-2xl md:text-3xl">{data.heading}</h2>
        <p className="text-muted-foreground max-w-lg text-sm leading-relaxed font-light">
          {data.subtitle}
        </p>
      </div>

      {/* Content: Image + Experts + Quote */}
      <div className="grid items-start gap-6 md:grid-cols-2 md:gap-10">
        {/* Left: Team image */}
        <div className="relative aspect-[16/10] overflow-hidden rounded-xl">
          <Image
            src={editorialImg}
            alt="Tim ahli botani BMJ"
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>

        {/* Right: Expert list + Quote */}
        <div className="flex flex-col gap-6">
          {/* Expert cards */}
          <div className="flex flex-col gap-4">
            {experts.map((expert, i: number) => (
              <div
                key={i}
                className="bg-card border-border flex items-center gap-4 rounded-xl border p-4"
              >
                <div className="bg-muted flex h-12 w-12 shrink-0 items-center justify-center rounded-full">
                  <span className="material-symbols-outlined text-muted-foreground text-xl">
                    person
                  </span>
                </div>
                <div className="min-w-0">
                  <h4 className="text-foreground font-serif text-base font-semibold">
                    {expert.name}
                  </h4>
                  <p className="text-primary text-[10px] font-bold tracking-widest uppercase">
                    {expert.role}
                  </p>
                  <p className="text-muted-foreground mt-0.5 text-xs">{expert.specialty}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Quote */}
          <blockquote className="border-primary/40 border-l-2 py-1 pl-4">
            <p className="text-foreground/80 mb-1.5 font-serif text-sm leading-relaxed italic">
              &ldquo;{data.quoteText}&rdquo;
            </p>
            <cite className="text-muted-foreground text-[10px] font-bold tracking-widest uppercase not-italic">
              {data.quoteAuthor}
            </cite>
          </blockquote>
        </div>
      </div>

      {/* Disclaimer — subtle footnote */}
      <div className="text-muted-foreground mt-8 flex items-start gap-2.5 md:mt-12">
        <span className="material-symbols-outlined mt-0.5 text-sm">info</span>
        <p className="text-xs leading-relaxed font-light italic">
          <span className="font-semibold not-italic">{data.disclaimerTitle}:</span> {data.disclaimerText}
        </p>
      </div>
    </section>
  );
}
