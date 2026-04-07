type SegmentItem = {
  label: string;
  description: string;
  icon: string;
  percentage: string;
  examples: string[];
};

type PortfolioSegmentsProps = {
  title: string;
  items: SegmentItem[];
};

export default function PortfolioSegments({ title, items }: PortfolioSegmentsProps) {
  return (
    <section className="mb-12">
      <h2 className="text-foreground mb-8 text-center font-serif text-2xl md:text-3xl">{title}</h2>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {items.map((item, i) => (
          <div
            key={i}
            className="bg-primary text-primary-foreground group relative overflow-hidden rounded-3xl p-8"
          >
            {/* Subtle background accent */}
            <div className="bg-accent/8 group-hover:bg-accent/15 absolute top-0 right-0 h-40 w-40 translate-x-1/2 -translate-y-1/2 rounded-full transition-all duration-500" />

            <div className="relative z-10">
              {/* Header */}
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <div className="mb-2 flex items-center gap-3">
                    <div className="bg-accent/20 border-accent/30 flex h-10 w-10 items-center justify-center rounded-xl border">
                      <span className="material-symbols-outlined text-accent">{item.icon}</span>
                    </div>
                    <h3 className="font-serif text-xl italic">{item.label}</h3>
                  </div>
                  <p className="text-primary-foreground/60 text-sm">{item.description}</p>
                </div>
                <div className="ml-4 shrink-0 text-right">
                  <p className="text-accent font-serif text-4xl leading-none font-bold">
                    {item.percentage}
                  </p>
                  <p className="text-primary-foreground/40 text-[9px] font-bold tracking-[0.12em] uppercase">
                    Revenue
                  </p>
                </div>
              </div>

              {/* Examples */}
              <div className="mt-4 flex flex-wrap gap-2">
                {item.examples.map((ex, j) => (
                  <span
                    key={j}
                    className="border-primary-foreground/15 text-primary-foreground/70 bg-primary-foreground/5 rounded-full border px-3 py-1 text-xs"
                  >
                    {ex}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
