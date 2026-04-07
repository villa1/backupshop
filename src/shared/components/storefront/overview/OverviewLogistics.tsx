import type { OverviewLogisticsData } from "@/shared/lib/schemas/overview-sections";

type Props = { data: OverviewLogisticsData };

export function OverviewLogistics({ data }: Props) {
  return (
    <section id="logistik" className="space-y-4 lg:space-y-6">
      {/* Header */}
      <div className="text-center">
        <span className="bg-muted text-foreground text-2xs mb-3 inline-block rounded-full px-3 py-1.5 font-bold tracking-wider uppercase lg:mb-4 lg:text-xs">
          {data.badge}
        </span>
        <h2 className="text-foreground mb-2 font-serif text-xl font-bold lg:text-3xl">{data.heading}</h2>
        <p className="text-muted-foreground mx-auto max-w-2xl text-sm lg:text-base">{data.subtitle}</p>
      </div>

      {/* Step cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {data.steps.map((step) => (
          <div
            key={step.step}
            className="bg-card border-border flex flex-col rounded-2xl border p-4 lg:p-6"
          >
            <div className="mb-3 flex items-center gap-2 lg:mb-4 lg:gap-3">
              <span className="text-accent text-xs font-bold">{step.step}</span>
              <div className="bg-muted text-foreground flex h-8 w-8 items-center justify-center rounded-xl lg:h-10 lg:w-10">
                <span className="material-symbols-outlined text-base lg:text-lg">{step.icon}</span>
              </div>
            </div>
            <h3 className="text-foreground mb-1 font-serif text-sm font-bold lg:mb-2 lg:text-base">
              {step.title}
            </h3>
            <p className="text-muted-foreground text-xs leading-relaxed lg:text-sm">{step.desc}</p>
          </div>
        ))}
      </div>

      {/* Partners bar */}
      <div className="bg-card border-border rounded-2xl border p-4 lg:p-6">
        <p className="text-muted-foreground mb-4 text-center text-xs font-medium tracking-wide uppercase lg:text-sm">
          {data.partnersLabel}
        </p>
        <div className="flex flex-wrap items-center justify-center gap-4 lg:gap-8">
          {data.partners.map((name: string) => (
            <div
              key={name}
              className="bg-muted flex h-10 w-16 items-center justify-center rounded-lg px-3 py-2 lg:h-12 lg:w-20"
            >
              <span className="text-muted-foreground text-xs font-bold lg:text-sm">{name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
