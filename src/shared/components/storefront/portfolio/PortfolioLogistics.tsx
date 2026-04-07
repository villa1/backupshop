type IslandCoverage = { name: string; active: boolean };
type LogisticsDestination = { city: string };

type PortfolioLogisticsProps = {
  title: string;
  subtitle: string;
  islands: IslandCoverage[];
  destinations: LogisticsDestination[];
  shippingNote: string;
};

export default function PortfolioLogistics({
  title,
  subtitle,
  islands,
  destinations,
  shippingNote,
}: PortfolioLogisticsProps) {
  return (
    <section className="bg-card border-border mb-12 rounded-3xl border p-8 shadow-sm lg:p-10">
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {/* Left — Title + Islands */}
        <div>
          <h2 className="text-foreground mb-2 font-serif text-2xl md:text-3xl">{title}</h2>
          <p className="text-accent mb-6 font-serif text-lg italic">{subtitle}</p>

          {/* Island pills */}
          <div className="mb-6 flex flex-wrap gap-2">
            {islands.map((island, i) => (
              <span
                key={i}
                className={`rounded-full px-4 py-2 text-xs font-bold tracking-wider uppercase transition-colors ${
                  island.active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground border-border border"
                }`}
              >
                {island.name}
              </span>
            ))}
          </div>

          {/* Shipping note */}
          <div className="bg-muted/50 border-border flex items-start gap-3 rounded-xl border p-4">
            <span className="material-symbols-outlined text-accent mt-0.5">info</span>
            <p className="text-muted-foreground text-sm leading-relaxed">{shippingNote}</p>
          </div>
        </div>

        {/* Right — Destinations */}
        <div>
          <h3 className="text-accent mb-4 text-[10px] font-bold tracking-[0.15em] uppercase">
            Destinasi Utama
          </h3>
          <div className="grid grid-cols-2 gap-3">
            {destinations.map((dest, i) => (
              <div
                key={i}
                className="bg-muted/30 border-border hover:bg-muted flex items-center gap-3 rounded-xl border px-4 py-3 transition-colors"
              >
                <span className="material-symbols-outlined text-muted-foreground text-sm">
                  location_on
                </span>
                <span className="text-foreground text-sm font-medium">{dest.city}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
