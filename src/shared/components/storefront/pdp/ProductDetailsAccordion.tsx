import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/ui/accordion";
import MaterialIcon from "./MaterialIcon";

const sectionStyles: Record<string, { iconBg: string; iconColor: string; iconBorder: string }> = {
  checklist: {
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
    iconBorder: "border-primary/20",
  },
  fingerprint: { iconBg: "bg-accent/10", iconColor: "text-accent", iconBorder: "border-accent/20" },
  gpp_maybe: {
    iconBg: "bg-destructive/10",
    iconColor: "text-destructive",
    iconBorder: "border-destructive/20",
  },
  eco: { iconBg: "bg-primary/10", iconColor: "text-primary", iconBorder: "border-primary/20" },
  public: { iconBg: "bg-accent/10", iconColor: "text-accent", iconBorder: "border-accent/20" },
  package_2: {
    iconBg: "bg-primary/10",
    iconColor: "text-primary",
    iconBorder: "border-primary/20",
  },
  favorite: { iconBg: "bg-primary/10", iconColor: "text-primary", iconBorder: "border-primary/20" },
  science: { iconBg: "bg-primary/10", iconColor: "text-primary", iconBorder: "border-primary/20" },
};

interface AccordionSection {
  icon: string;
  title: string;
  content: React.ReactNode;
}

interface ProductDetailsAccordionProps {
  identity: {
    commonName: string;
    scientificName: string;
    family?: string;
    localName?: string;
    cultivarName?: string;
    commonNames?: string[];
    sku?: string;
  };
  care: {
    careLevel: string;
    sunlight: string;
    watering: string;
    humidity?: string;
    soilType?: string;
    growthRate?: string;
    careTips?: string;
  };
  safety: {
    toxic?: string;
    petSafe?: boolean;
    childrenSafe?: boolean;
    handling?: string;
  };
  shipping: {
    risk?: string;
    methods?: string[];
    description?: string;
  };
  fullSpecs: { label: string; value: string }[];
  origin: {
    regions?: string[];
    habitat?: string;
  };
  benefits: { icon: string; label: string; description: string }[];
}

function Field({
  label,
  value,
  italic = false,
}: {
  label: string;
  value: string;
  italic?: boolean;
}) {
  return (
    <div className="flex items-baseline justify-between">
      <dt className="text-muted-foreground/70 text-[11px] tracking-wider uppercase">{label}</dt>
      <dd className={`text-foreground text-sm font-bold ${italic ? "italic" : ""}`}>{value}</dd>
    </div>
  );
}

export default function ProductDetailsAccordion({
  identity,
  care,
  safety,
  shipping,
  fullSpecs,
  origin,
  benefits,
}: ProductDetailsAccordionProps) {
  const sections: AccordionSection[] = [
    {
      icon: "checklist",
      title: "Spesifikasi Lengkap",
      content: (
        <dl className="grid grid-cols-2 gap-x-6 gap-y-3">
          {fullSpecs.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-muted-foreground/70 text-[11px] tracking-wider uppercase">
                {label}
              </dt>
              <dd className="text-foreground mt-0.5 text-sm font-bold">{value}</dd>
            </div>
          ))}
        </dl>
      ),
    },
    {
      icon: "fingerprint",
      title: "Identitas Tanaman",
      content: (
        <dl className="space-y-3">
          <Field label="Nama Umum" value={identity.commonName} />
          <Field label="Nama Ilmiah" value={identity.scientificName} italic />
          {identity.family && <Field label="Family" value={identity.family} />}
          {identity.sku && <Field label="SKU" value={identity.sku} />}
        </dl>
      ),
    },
    {
      icon: "eco",
      title: "Panduan Perawatan",
      content: (
        <dl className="space-y-2.5">
          <Field label="Tingkat Kesulitan" value={care.careLevel} />
          <Field label="Cahaya" value={care.sunlight} />
          <Field label="Penyiraman" value={care.watering} />
          {care.humidity && <Field label="Kelembaban" value={care.humidity} />}
          {care.soilType && <Field label="Media Tanam" value={care.soilType} />}
          {care.growthRate && <Field label="Kecepatan Tumbuh" value={care.growthRate} />}
          {care.careTips && (
            <div className="bg-secondary/50 mt-3 rounded-lg p-3">
              <p className="text-muted-foreground mb-1 text-xs font-semibold tracking-wide uppercase">
                Tips
              </p>
              <p className="text-foreground text-sm leading-relaxed">{care.careTips}</p>
            </div>
          )}
        </dl>
      ),
    },
    {
      icon: "gpp_maybe",
      title: "Keamanan",
      content: (
        <div className="space-y-3">
          {safety.toxic && (
            <mark className="bg-destructive/10 text-destructive border-destructive/20 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold">
              ⚠️ Toksisitas: {safety.toxic}
            </mark>
          )}
          <div className="flex flex-wrap gap-4">
            {safety.petSafe !== undefined && (
              <span
                className={`flex items-center gap-1.5 text-sm ${safety.petSafe ? "text-primary" : "text-destructive"}`}
              >
                <MaterialIcon name="pets" size={16} />
                {safety.petSafe ? "Aman hewan" : "Tidak aman hewan"}
              </span>
            )}
          </div>
          {safety.handling && (
            <p className="text-muted-foreground bg-secondary/50 rounded-lg p-2.5 text-xs">
              {safety.handling}
            </p>
          )}
        </div>
      ),
    },
    {
      icon: "public",
      title: "Asal-Usul",
      content: (
        <div className="space-y-2">
          {origin.regions && origin.regions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {origin.regions.map((r) => (
                <span
                  key={r}
                  className="bg-secondary border-border text-foreground rounded border px-2 py-1 text-xs"
                >
                  {r}
                </span>
              ))}
            </div>
          )}
          {origin.habitat && (
            <p className="text-foreground/70 text-[13px] leading-relaxed">{origin.habitat}</p>
          )}
        </div>
      ),
    },
    {
      icon: "favorite",
      title: "Manfaat",
      content:
        benefits.length > 0 ? (
          <div className="space-y-2.5">
            {benefits.map((b, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="bg-primary/10 mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg">
                  <MaterialIcon name={b.icon} className="text-primary" size={16} />
                </div>
                <div>
                  <p className="text-foreground text-sm font-semibold">{b.label}</p>
                  <p className="text-muted-foreground text-xs leading-relaxed">{b.description}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground text-sm">Data belum tersedia.</p>
        ),
    },
    {
      icon: "package_2",
      title: "Pengiriman & Aklimatisasi",
      content: (
        <div className="space-y-3">
          {shipping.methods && (
            <div className="flex flex-wrap gap-2">
              {shipping.methods.map((m) => (
                <span
                  key={m}
                  className="bg-primary/10 text-primary rounded-full px-3 py-1 text-xs font-semibold"
                >
                  {m}
                </span>
              ))}
            </div>
          )}
          {shipping.description && (
            <p className="text-foreground/70 text-[13px] leading-relaxed">{shipping.description}</p>
          )}
          <aside className="bg-accent/10 border-accent/20 rounded-xl border p-3.5">
            <p className="text-accent flex items-center gap-1.5 text-xs font-bold">
              <MaterialIcon name="schedule" size={14} />
              Garansi 7 Hari
            </p>
            <p className="text-foreground/60 mt-1 text-[12px]">
              Laporkan kerusakan dalam 24 jam dengan foto unboxing untuk klaim.
            </p>
          </aside>
        </div>
      ),
    },
  ];

  return (
    <section aria-label="Detail produk">
      <div className="mb-4 flex items-start gap-3">
        <div className="bg-accent/15 border-accent/25 mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
          <MaterialIcon name="auto_stories" className="text-accent" size={20} />
        </div>
        <div>
          <span className="text-accent flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] uppercase">
            <span className="bg-accent h-1.5 w-1.5 rounded-full" />
            Detail Lengkap
          </span>
          <h2 className="text-foreground mt-0.5 font-serif text-2xl font-bold">Informasi Produk</h2>
        </div>
      </div>
      <Accordion
        type="multiple"
        className="bg-card border-border overflow-hidden rounded-2xl border shadow-sm"
      >
        {sections.map(({ icon, title, content }, idx) => {
          const style = sectionStyles[icon] || sectionStyles.checklist;
          return (
            <AccordionItem key={title} value={`item-${idx}`} className="border-border px-6">
              <AccordionTrigger className="gap-3 py-5 hover:no-underline">
                <span className="flex items-center gap-3">
                  <div className={`${style.iconBg} rounded-lg border p-1.5 ${style.iconBorder}`}>
                    <MaterialIcon
                      name={icon}
                      className={style.iconColor}
                      size={18}
                      aria-hidden="true"
                    />
                  </div>
                  <span className="text-foreground text-[13px] font-bold">{title}</span>
                </span>
              </AccordionTrigger>
              <AccordionContent className="pb-5">{content}</AccordionContent>
            </AccordionItem>
          );
        })}
      </Accordion>
    </section>
  );
}
