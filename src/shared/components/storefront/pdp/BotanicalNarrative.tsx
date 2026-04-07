import MaterialIcon from "./MaterialIcon";
import type { ExpertNote } from "@/shared/lib/data/types/pdp";

type BotanicalNarrativeProps = {
  narrative: string;
  expertNote: ExpertNote | null;
};

export default function BotanicalNarrative({ narrative, expertNote }: BotanicalNarrativeProps) {
  return (
    <article className="bg-card border-border relative overflow-hidden rounded-2xl border shadow-sm">
      {/* Decorative top accent bar */}
      <div className="from-primary via-primary/60 h-1 bg-gradient-to-r to-transparent" />

      {/* Section eyebrow header */}
      <header className="flex items-start gap-3 px-6 pt-5 pb-0">
        <div className="bg-primary/10 border-primary/20 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
          <MaterialIcon name="eco" className="text-primary" size={20} />
        </div>
        <div>
          <span className="text-primary flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] uppercase">
            <span className="bg-primary h-1.5 w-1.5 rounded-full" />
            Cerita Tanaman
          </span>
          <h2 className="text-foreground mt-0.5 font-serif text-2xl font-bold">Narasi Botanikal</h2>
        </div>
      </header>

      <div className="px-6 py-5">
        <p className="text-foreground/65 text-[13px] leading-[1.9]">{narrative}</p>
      </div>

      {/* Author Byline — E-E-A-T Expertise Signal */}
      <footer className="border-border mx-6 mb-6 flex items-start gap-3 border-t pt-4">
        <div className="bg-primary flex-shrink-0 rounded-full p-2" aria-hidden="true">
          <MaterialIcon name="person" className="text-primary-foreground" size={16} />
        </div>
        <div>
          <p className="text-foreground text-[13px] font-semibold">
            Dikurasi oleh{" "}
            <cite className="text-primary font-bold not-italic">
              {expertNote?.name || "Tim Botanikal BMJ"}
            </cite>
          </p>
          <p className="text-muted-foreground mt-0.5 text-[11px]">
            {expertNote?.title || "Botanical Specialist · BMJ Plant Store"}
          </p>
          <a
            href="#"
            className="text-primary mt-1 inline-flex items-center gap-1 text-[11px] font-semibold hover:underline"
          >
            <MaterialIcon name="open_in_new" size={12} />
            Lihat profil
          </a>
        </div>
      </footer>

      {/* Decorative corner */}
      <div className="pointer-events-none absolute top-3 right-3 opacity-[0.04]">
        <MaterialIcon name="spa" size={80} className="text-primary" />
      </div>
    </article>
  );
}
