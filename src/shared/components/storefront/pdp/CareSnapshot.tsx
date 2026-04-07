import MaterialIcon from "./MaterialIcon";
import type { CareItem } from "@/shared/lib/data/types/pdp";

type CareSnapshotProps = {
  items: CareItem[];
};

export default function CareSnapshot({ items }: CareSnapshotProps) {
  return (
    <aside
      className="bg-card border-border relative overflow-hidden rounded-2xl border shadow-sm"
      aria-label="Ringkasan perawatan"
    >
      {/* Decorative top accent bar */}
      <div className="from-primary via-accent/50 h-1 bg-gradient-to-r to-transparent" />

      <div className="flex items-start gap-3 px-6 pt-5 pb-0">
        <div className="bg-primary/10 border-primary/20 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
          <MaterialIcon name="spa" className="text-primary" size={20} />
        </div>
        <div>
          <span className="text-primary flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] uppercase">
            <span className="bg-accent h-1.5 w-1.5 rounded-full" />
            Perawatan
          </span>
          <h2 className="text-foreground mt-0.5 font-serif text-2xl font-bold">
            Ringkasan Perawatan
          </h2>
        </div>
      </div>

      <dl className="grid grid-cols-2 gap-3 p-6">
        {items.map(({ icon, label, value }, idx) => (
          <div
            key={label}
            className="bg-secondary/40 border-border hover:border-primary/30 relative overflow-hidden rounded-xl border p-3.5 transition-colors"
          >
            <div
              className={`absolute top-2 bottom-2 left-0 w-[3px] rounded-full ${idx % 2 === 0 ? "bg-primary" : "bg-accent"}`}
            />
            <div className="pl-2">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${idx % 2 === 0 ? "bg-primary/10" : "bg-accent/10"}`}
              >
                <MaterialIcon
                  name={icon}
                  className={idx % 2 === 0 ? "text-primary" : "text-accent"}
                  size={20}
                  aria-hidden="true"
                />
              </div>
              <dt className="text-muted-foreground/70 mt-2 text-[9px] tracking-widest uppercase">
                {label}
              </dt>
              <dd className="text-foreground mt-0.5 text-[15px] leading-tight font-bold">
                {value}
              </dd>
            </div>
          </div>
        ))}
      </dl>

      {/* Decorative watermark */}
      <div className="pointer-events-none absolute right-2 bottom-2 opacity-[0.03]">
        <MaterialIcon name="forest" size={64} className="text-primary" />
      </div>
    </aside>
  );
}
