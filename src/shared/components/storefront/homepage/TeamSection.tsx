import Link from "next/link";
import Image from "next/image";
/* Section: Team — E-E-A-T Focused, Simple but Prominent */

import type { TeamSectionData } from "@/shared/lib/schemas/homepage-sections";
import type { TeamMemberDB } from "@/shared/lib/data/types/staff";
import { StaggerChildren } from "../layout/StaggerChildren";

type Props = {
  data: TeamSectionData;
  dbMembers?: TeamMemberDB[];
};

export function TeamSection({ data, dbMembers }: Props) {
  // DB members → mapped to display shape. CMS members used only if no DB records.
  const members =
    dbMembers && dbMembers.length > 0
      ? dbMembers.map((m) => ({
        name: m.shortName,
        role: m.title,
        bio: m.bio ?? "",
        image: m.avatar ?? "/images/placeholder.jpg",
        tags: m.badge ? [m.badge] : [],
        profileId: m.id,
      }))
      : data.members.map((m) => ({ ...m, profileId: undefined as string | undefined }));

  return (
    <section id="team-section" className="flex flex-col gap-7 py-10">
      {/* Header */}
      <div className="flex flex-col gap-2">
        <span className="inline-flex items-center gap-[5px] text-[0.7rem] font-medium uppercase tracking-[0.08em] text-brand-text-muted">
          <span className="material-symbols-outlined text-[15px] text-brand-dark">verified</span>
          {data.sectionLabel}
        </span>
        <h2 className="font-serif text-[1.75rem] font-semibold text-brand-dark leading-[1.2] md:text-[2.25rem]">
          {data.sectionTitle} <span className="italic font-normal text-brand-text-muted">{data.sectionTitleHighlight}</span>
        </h2>
        <p className="text-sm text-brand-text-muted max-w-[480px] leading-[1.5]">{data.sectionDescription}</p>
        <Link href="/overview" className="group inline-flex items-center gap-1.5 mt-3 text-[0.8125rem] font-semibold text-primary no-underline transition-[gap] duration-200 ease-out hover:gap-2.5">
          Kenali Tim Kami
          <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>
            arrow_forward
          </span>
        </Link>
      </div>

      {/* Member Cards — 3-col desktop, 1-col stacked mobile */}
      <StaggerChildren stagger={0.1} className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
        {members.map((member, idx) => {
          const card = (
            <article key={idx} className="group/card flex flex-row items-stretch bg-brand-surface border border-brand-border rounded-[14px] overflow-hidden min-h-[140px] cursor-pointer transition-[border-color,box-shadow,transform] duration-300 ease-out hover:-translate-y-1 hover:border-brand-sage hover:shadow-soft md:min-h-[160px]">
              <div className="w-[40%] md:w-[42%] shrink-0 overflow-hidden relative">
                <Image
                  alt={`${member.name} — ${member.role}`}
                  src={member.image || "/images/placeholder.jpg"}
                  width={120}
                  height={120}
                  className="h-full w-full object-cover object-[center_top] transition-transform duration-300 ease-out group-hover/card:scale-105"
                />
              </div>
              <div className="flex flex-col justify-center gap-1 p-3 md:px-[18px] md:py-4 min-w-0 flex-1">
                <h3 className="font-serif text-base font-semibold text-brand-dark leading-[1.25] md:text-[1.0625rem]">{member.name}</h3>
                <span className="text-[0.65rem] font-semibold text-brand-dark uppercase tracking-[0.05em] opacity-60">{member.role}</span>
                {member.bio && <p className="text-[0.78rem] text-brand-text-muted leading-[1.45] mt-1 line-clamp-2 md:line-clamp-none">{member.bio}</p>}
              </div>
            </article>
          );
          // Wrap in Link if we have a profile ID from DB
          return member.profileId ? (
            <Link
              key={idx}
              href={`/staff/${member.profileId}`}
              className="block transition-opacity hover:opacity-90"
            >
              {card}
            </Link>
          ) : (
            card
          );
        })}
      </StaggerChildren>
    </section>
  );
}
