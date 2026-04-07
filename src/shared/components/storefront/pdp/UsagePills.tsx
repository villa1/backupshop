import MaterialIcon from "./MaterialIcon";
import type { UsageTag } from "@/shared/lib/data/types/pdp";

type UsagePillsProps = {
  tags: UsageTag[];
};

export default function UsagePills({ tags }: UsagePillsProps) {
  return (
    <div id="pdp-usage" className="border-border border-t pt-4">
      <p className="text-muted-foreground/70 mb-2.5 flex items-center gap-1.5 text-[9px] font-bold tracking-widest uppercase">
        <MaterialIcon name="check_circle" className="text-primary" size={12} />
        Cocok Untuk
      </p>
      <div className="flex flex-wrap gap-2">
        {tags.map(({ icon, label }, idx) => (
          <span
            key={label}
            className={`hover:border-primary/40 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-bold transition-colors ${idx % 2 === 0 ? "bg-primary/5 text-primary border-primary/15" : "bg-accent/5 text-accent border-accent/15"}`}
          >
            <MaterialIcon name={icon} size={14} />
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}
