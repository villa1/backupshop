import type { OverviewGuaranteeData } from "@/shared/lib/schemas/overview-sections";

type Props = { data: OverviewGuaranteeData };

export function OverviewGuarantee({ data }: Props) {
  return (
    <section
      id="garansi"
      className="bg-primary relative overflow-hidden rounded-2xl p-6 lg:rounded-3xl lg:p-12"
    >
      {/* Dot pattern */}
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-10" />

      <div className="relative z-10 flex flex-col items-center gap-4 text-center lg:flex-row lg:gap-8 lg:text-left">
        {/* Icon */}
        <div className="bg-accent/20 flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-2xl lg:h-20 lg:w-20">
          <span className="material-symbols-outlined text-accent text-3xl lg:text-4xl">
            verified_user
          </span>
        </div>

        {/* Text */}
        <div className="flex-1">
          <h2 className="text-primary-foreground mb-2 font-serif text-xl font-bold lg:mb-3 lg:text-3xl">
            {data.heading}
          </h2>
          <p className="text-primary-foreground/60 max-w-2xl text-sm leading-relaxed lg:text-base">
            {data.description}
          </p>
        </div>

        {/* Badge */}
        <div className="flex-shrink-0">
          <span className="bg-accent text-accent-foreground inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-bold">
            <span className="material-symbols-outlined text-base">verified_user</span>
            {data.badgeText}
          </span>
        </div>
      </div>
    </section>
  );
}
