type ProcessStep = {
  number: string;
  title: string;
  description: string;
  icon: string;
};

type PortfolioProcessCTAProps = {
  process: {
    title: string;
    steps: ProcessStep[];
  };
  cta: {
    title: string;
    subtitle: string;
    primaryLabel: string;
    secondaryLabel: string;
  };
};

export default function PortfolioProcessCTA({ process, cta }: PortfolioProcessCTAProps) {
  return (
    <>
      {/* ── Process ── */}
      <section className="mb-12">
        <h2 className="text-foreground mb-8 text-center font-serif text-2xl md:text-3xl">
          {process.title}
        </h2>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {process.steps.map((step, i) => (
            <div key={i} className="relative">
              {/* Connector line (desktop) */}
              {i < process.steps.length - 1 && (
                <div className="bg-accent/30 absolute top-8 right-0 z-20 hidden h-0.5 w-4 translate-x-2 lg:block" />
              )}

              <div className="bg-card border-border flex h-full flex-col items-center rounded-3xl border p-6 text-center shadow-sm">
                {/* Number */}
                <div className="bg-primary text-accent relative mb-4 flex h-14 w-14 items-center justify-center rounded-2xl">
                  <span className="material-symbols-outlined text-xl">{step.icon}</span>
                  <span className="bg-accent text-accent-foreground absolute -top-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold">
                    {step.number}
                  </span>
                </div>

                <h3 className="text-foreground mb-2 font-serif text-lg">{step.title}</h3>
                <p className="text-muted-foreground text-xs leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="bg-primary relative mb-8 overflow-hidden rounded-3xl p-8 text-center lg:p-12">
        {/* Decorative circles */}
        <div className="bg-accent/5 absolute top-0 left-0 h-48 w-48 -translate-x-1/2 -translate-y-1/2 rounded-full" />
        <div className="bg-accent/5 absolute right-0 bottom-0 h-64 w-64 translate-x-1/3 translate-y-1/3 rounded-full" />

        <div className="relative z-10 mx-auto max-w-2xl">
          <span className="material-symbols-outlined text-accent mb-4 block text-4xl">
            handshake
          </span>
          <h2 className="text-primary-foreground mb-4 font-serif text-3xl leading-tight italic md:text-4xl">
            {cta.title}
          </h2>
          <p className="text-primary-foreground/70 mx-auto mb-8 max-w-lg text-sm leading-relaxed md:text-base">
            {cta.subtitle}
          </p>

          <div className="flex flex-col justify-center gap-3 sm:flex-row">
            <button className="bg-accent text-accent-foreground flex items-center justify-center gap-2 rounded-xl px-8 py-3.5 text-sm font-bold tracking-wider uppercase shadow-lg transition-all hover:brightness-110">
              <span className="material-symbols-outlined text-lg">chat</span>
              {cta.primaryLabel}
            </button>
            <button className="border-primary-foreground/20 text-primary-foreground hover:bg-primary-foreground/10 flex items-center justify-center gap-2 rounded-xl border px-8 py-3.5 text-sm font-bold tracking-wider uppercase transition-colors">
              <span className="material-symbols-outlined text-lg">inventory_2</span>
              {cta.secondaryLabel}
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
