const DESKTOP_STEPS = [
  { emoji: "🌿", title: "Dipilih", description: "Langsung dari nurseri, dipilih oleh ahli." },
  { emoji: "📦", title: "Dikemas", description: "Standar perlindungan bungkus ganda." },
  { emoji: "🚛", title: "Dikirim", description: "Pengiriman kilat 1-3 hari area Jawa." },
  { emoji: "✅", title: "Sampai", description: "Garansi tiba sehat dalam 24 jam." },
];

const MOBILE_STEPS = [
  { icon: "check_circle", title: "1. Seleksi", description: "Sortir ketat QC" },
  { icon: "science", title: "2. Treatmen", description: "Vitamin B1 & Fungisida" },
  { icon: "inventory_2", title: "3. Packing", description: "4-Layer Protection" },
  { icon: "local_shipping", title: "4. Kirim", description: "Ekspedisi Kilat" },
];

export default function ShippingStrip() {
  return (
    <div className="border-brand-border/10 mt-6 mb-4 border-t pt-6 md:mt-8 md:pt-10">
      {/* Desktop heading */}
      <div className="mb-6 hidden flex-row items-center justify-between gap-4 md:flex">
        <h3 className="text-brand-dark font-serif text-xl font-bold">
          Pengiriman Tanaman Hidup — Dari Cipanas
        </h3>
        <div className="bg-brand-border/20 ml-4 h-[1px] w-auto flex-grow" />
      </div>

      {/* Mobile heading */}
      <h3 className="text-brand-dark/60 mb-3 ml-1 text-xs font-bold tracking-widest uppercase md:hidden">
        Proses Logistik
      </h3>

      {/* Desktop: 4-col grid with emoji */}
      <div className="hidden gap-4 md:grid md:grid-cols-2 lg:grid-cols-4">
        {DESKTOP_STEPS.map((step) => (
          <div
            key={step.title}
            className="border-brand-border flex items-center gap-4 rounded-[16px] border bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="bg-brand-bg flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full text-xl">
              {step.emoji}
            </div>
            <div>
              <h4 className="text-brand-dark mb-1 text-xs font-bold tracking-wider uppercase">
                {step.title}
              </h4>
              <p className="text-brand-dark/60 text-xs leading-tight">{step.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Mobile: horizontal scroll with material icons */}
      <div className="scrollbar-hide flex gap-3 overflow-x-auto pb-2 md:hidden">
        {MOBILE_STEPS.map((step) => (
          <div
            key={step.title}
            className="border-brand-border/10 flex min-w-[140px] flex-col items-center gap-2 rounded-[16px] border bg-white p-4 text-center shadow-sm"
          >
            <div className="bg-brand-bg text-brand-dark flex h-10 w-10 items-center justify-center rounded-full">
              <span className="material-symbols-outlined text-xl">{step.icon}</span>
            </div>
            <div>
              <h4 className="text-brand-dark text-xs font-bold">{step.title}</h4>
              <p className="text-3xs text-brand-dark/60 mt-0.5">{step.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
