import MaterialIcon from "./MaterialIcon";

interface QuickSpec {
  icon?: string;
  label: string;
  value: string;
}

interface ProductQuickSpecsProps {
  specs: QuickSpec[];
}

const shadeMap: Record<number, string> = {
  0: "bg-gradient-to-r from-primary/60 to-accent/60",
  1: "bg-gradient-to-r from-primary/80 to-primary/40",
  2: "bg-gradient-to-r from-accent/70 to-primary/70",
};

const ICON_MAP: Record<string, string> = {
  cahaya: "light_mode",
  light: "light_mode",
  air: "water_drop",
  water: "water_drop",
  siram: "water_drop",
  suhu: "thermostat",
  temperature: "thermostat",
  keamanan: "pets",
  toxicity: "pets",
  pertumbuhan: "trending_up",
  growth: "trending_up",
  asal: "pin_drop",
  origin: "pin_drop",
};

function getIcon(spec: QuickSpec): string {
  if (spec.icon) return spec.icon;
  const lower = spec.label.toLowerCase();
  for (const [key, icon] of Object.entries(ICON_MAP)) {
    if (lower.includes(key)) return icon;
  }
  return "eco";
}

export default function ProductQuickSpecs({ specs }: ProductQuickSpecsProps) {
  if (specs.length === 0) return null;

  return (
    <div className="border-border border-t pt-4 pb-4">
      <div className="mb-3 flex items-center gap-2.5">
        <div className="bg-primary/10 border-primary/20 flex h-8 w-8 items-center justify-center rounded-lg border">
          <MaterialIcon name="dashboard" className="text-primary" size={16} />
        </div>
        <span className="text-primary/60 text-[10px] font-bold tracking-[0.2em] uppercase">
          Spesifikasi Cepat
        </span>
      </div>
      <dl className="grid grid-cols-3 gap-2">
        {specs.slice(0, 3).map((spec, idx) => (
          <div
            key={spec.label}
            className="bg-card border-border group hover:border-primary/30 relative overflow-hidden rounded-xl border p-3 text-center transition-colors"
          >
            {/* Top accent line */}
            <div className={`absolute top-0 right-0 left-0 h-[3px] ${shadeMap[idx % 3]}`} />
            <div className="bg-primary/10 mx-auto flex h-9 w-9 items-center justify-center rounded-full">
              <MaterialIcon
                name={getIcon(spec)}
                className="text-primary"
                size={20}
                aria-hidden="true"
              />
            </div>
            <dt className="text-muted-foreground/70 mt-2 text-[9px] tracking-widest uppercase">
              {spec.label}
            </dt>
            <dd className="text-foreground mt-0.5 text-[13px] font-bold">{spec.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
