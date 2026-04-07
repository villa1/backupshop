type ServiceCard = { icon: string; title: string; description: string; tag: string };

type PortfolioServicesProps = {
  services: ServiceCard[];
};

export default function PortfolioServices({ services }: PortfolioServicesProps) {
  return (
    <section className="mb-12">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {services.map((service, i) => (
          <div
            key={i}
            className="group bg-card border-border flex flex-col rounded-3xl border p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md lg:p-8"
          >
            {/* Icon */}
            <div className="bg-primary group-hover:bg-accent mb-5 flex h-14 w-14 items-center justify-center rounded-2xl transition-colors duration-300">
              <span className="material-symbols-outlined text-primary-foreground group-hover:text-accent-foreground text-2xl transition-colors duration-300">
                {service.icon}
              </span>
            </div>

            {/* Tag */}
            <span className="text-accent mb-2 text-[10px] font-bold tracking-[0.12em] uppercase">
              {service.tag}
            </span>

            {/* Content */}
            <h2 className="text-foreground mb-3 font-serif text-xl leading-tight">
              {service.title}
            </h2>
            <p className="text-muted-foreground flex-grow text-sm leading-relaxed">
              {service.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
