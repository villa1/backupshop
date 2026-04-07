import Link from "next/link";
import type { OverviewTeamData } from "@/shared/lib/schemas/overview-sections";
import type { TeamMemberDB } from "@/shared/lib/data/types/staff";

type Props = {
  data: OverviewTeamData;
  dbMembers?: TeamMemberDB[];
};

const BG_CLASSES = [
  "from-primary to-primary/80",
  "from-accent/80 to-accent",
  "from-primary/80 to-primary",
  "from-accent to-accent/80",
];

/** Extract initials from name: "Dr. Hartono" → "DH", "Budi Santoso" → "BS" */
function getInitials(name: string): string {
  return name
    .split(/\s+/)
    .filter((w) => w.length > 0 && w !== ".")
    .map((w) => w.replace(/\./g, "")[0]?.toUpperCase() ?? "")
    .slice(0, 2)
    .join("");
}

export function OverviewTeam({ data, dbMembers }: Props) {
  // Priority: DB data > CMS data
  const members =
    dbMembers && dbMembers.length > 0
      ? dbMembers.map((m, i) => ({
        name: m.shortName,
        role: m.title,
        quote: m.bio ? `"${m.bio}"` : "",
        initials: getInitials(m.shortName),
        bgClass: BG_CLASSES[i % BG_CLASSES.length],
        profileId: m.id,
      }))
      : data.members.map((m) => ({
        ...m,
        profileId: undefined as string | undefined,
      }));

  return (
    <section id="tim" className="space-y-4 lg:space-y-6">
      {/* Header */}
      <div className="text-center">
        <span className="bg-accent/10 border-accent/30 text-accent text-2xs mb-3 inline-block rounded-full border px-3 py-1.5 font-bold tracking-wider uppercase lg:mb-4 lg:text-xs">
          {data.badge}
        </span>
        <h2 className="text-foreground font-serif text-xl font-bold lg:text-3xl">{data.heading}</h2>
      </div>

      {/* Cards */}
      <div className="scrollbar-hide -mx-4 flex gap-3 overflow-x-auto px-4 pb-2 lg:mx-0 lg:grid lg:grid-cols-3 lg:gap-4 lg:overflow-visible lg:px-0 lg:pb-0">
        {members.map((member) => {
          const card = (
            <article
              key={member.name}
              className="bg-card border-border w-[260px] flex-shrink-0 overflow-hidden rounded-2xl border lg:w-auto"
            >
              {/* Initials avatar area */}
              <div
                className={`relative h-[200px] bg-gradient-to-br lg:h-[240px] ${member.bgClass} flex items-center justify-center`}
              >
                <span className="font-serif text-5xl font-bold text-white/90 select-none lg:text-6xl">
                  {member.initials}
                </span>
                <span className="material-symbols-outlined absolute right-3 bottom-3 text-4xl text-white/20">
                  person
                </span>
              </div>
              <div className="p-4 lg:p-5">
                <h3 className="text-foreground font-serif text-sm font-bold lg:text-base">
                  {member.name}
                </h3>
                <p className="text-accent mb-2 text-xs font-medium lg:text-sm">{member.role}</p>
                {member.quote && (
                  <p className="text-muted-foreground text-xs italic lg:text-sm">{member.quote}</p>
                )}
              </div>
            </article>
          );
          // Wrap in Link if we have a profile ID from DB
          return member.profileId ? (
            <Link
              key={member.name}
              href={`/staff/${member.profileId}`}
              className="block w-[260px] flex-shrink-0 transition-opacity hover:opacity-90 lg:w-auto"
            >
              {card}
            </Link>
          ) : (
            card
          );
        })}
      </div>
    </section>
  );
}
