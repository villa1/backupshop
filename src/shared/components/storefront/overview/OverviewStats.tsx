import type { OverviewStatsData } from "@/shared/lib/schemas/overview-sections";

type Props = { data: OverviewStatsData };

export function OverviewStats({ data }: Props) {
  return (
    <section id="statistik">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {data.stats.map((stat) => (
          <div
            key={stat.label}
            className="bg-card border-border flex flex-col items-center rounded-2xl border p-5 text-center lg:p-8"
          >
            <div
              className={`h-10 w-10 rounded-xl lg:h-14 lg:w-14 ${stat.accent ? "bg-accent/10 text-accent" : "bg-muted text-foreground"} mb-3 flex items-center justify-center lg:mb-4`}
            >
              <span className="material-symbols-outlined text-xl lg:text-2xl">{stat.icon}</span>
            </div>
            <span className="text-foreground mb-1 font-serif text-2xl font-bold lg:text-4xl">
              {stat.value}
            </span>
            <span className="text-muted-foreground text-xs font-medium lg:text-sm">
              {stat.label}
            </span>
          </div>
        ))}
      </div>

      {/* NIB badge */}
      <div className="bg-primary mt-3 flex items-center justify-center gap-3 rounded-2xl p-4 lg:mt-4 lg:p-6">
        <span className="material-symbols-outlined text-accent text-lg">verified</span>
        <span className="text-primary-foreground text-xs font-medium lg:text-sm">{data.nibText}</span>
      </div>
    </section>
  );
}
