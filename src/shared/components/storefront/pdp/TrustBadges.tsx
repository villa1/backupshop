import MaterialIcon from "./MaterialIcon";

const badges = [
  {
    icon: "local_shipping",
    label: "Pengiriman Aman",
    sub: "Packing premium",
    accent: "primary" as const,
  },
  {
    icon: "verified_user",
    label: "Garansi 7 Hari",
    sub: "Uang kembali",
    accent: "accent" as const,
  },
  {
    icon: "support_agent",
    label: "Support 24/7",
    sub: "Siap membantu",
    accent: "primary" as const,
  },
];

export default function TrustBadges() {
  return (
    <ul className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:gap-4" aria-label="Jaminan layanan">
      {badges.map(({ icon, label, sub, accent }) => (
        <li
          key={label}
          className="bg-card border-border hover:border-primary/30 relative flex flex-col items-center overflow-hidden rounded-xl border p-3 text-center shadow-sm transition-all hover:shadow-md sm:p-4"
        >
          <div
            className={`absolute top-0 right-0 left-0 h-[3px] ${accent === "primary" ? "from-primary/70 to-primary/20 bg-gradient-to-r" : "from-accent/70 to-accent/20 bg-gradient-to-r"}`}
          />
          <div
            className={`${accent === "primary" ? "bg-primary/10 border-primary/20" : "bg-accent/10 border-accent/20"} mb-2 rounded-full border p-2.5`}
            aria-hidden="true"
          >
            <MaterialIcon
              name={icon}
              className={accent === "primary" ? "text-primary" : "text-accent"}
              size={20}
            />
          </div>
          <strong className="text-foreground text-[11px] font-bold tracking-wide uppercase">
            {label}
          </strong>
          <small className="text-muted-foreground/60 mt-0.5 text-[10px]">{sub}</small>
        </li>
      ))}
    </ul>
  );
}
