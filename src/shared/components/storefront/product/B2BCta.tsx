export default function B2BCta() {
  return (
    <>
      {/* Desktop: Dark card with texture */}
      <div className="bg-brand-dark group relative mb-4 hidden flex-col items-center justify-between gap-6 overflow-hidden rounded-[24px] p-8 text-white shadow-xl md:flex md:flex-row md:p-10">
        <div className="dot-grid absolute inset-0 opacity-10" />
        <div className="bg-brand-accent/20 group-hover:bg-brand-accent/30 absolute -right-10 -bottom-10 h-64 w-64 rounded-full blur-3xl transition-all duration-700" />
        <div className="relative z-10 text-center md:text-left">
          <span className="text-2xs bg-brand-accent/20 text-brand-accent border-brand-accent/30 mb-3 inline-block rounded-full border px-3 py-1 font-bold tracking-widest uppercase">
            B2B & Projects
          </span>
          <h2 className="mb-2 font-serif text-2xl font-bold md:text-3xl">
            🏗️ Butuh untuk proyek lanskap?
          </h2>
          <p className="max-w-xl text-sm text-white/70 md:text-base">
            Supply 100+ unit · Konsultasi Gratis · Harga Grosir Spesial
          </p>
        </div>
        <div className="relative z-10 w-full flex-shrink-0 md:w-auto">
          <a
            href="https://wa.me/6281586664516"
            target="_blank"
            rel="noopener noreferrer"
            className="text-brand-dark hover:bg-brand-accent hover:text-brand-dark group/btn flex w-full items-center justify-center gap-3 rounded-full bg-white px-8 py-4 text-sm font-bold tracking-widest uppercase shadow-lg transition-all duration-300 hover:shadow-xl md:w-auto"
          >
            Chat via WhatsApp
            <span className="material-symbols-outlined text-lg transition-transform group-hover/btn:translate-x-1">
              arrow_forward
            </span>
          </a>
        </div>
      </div>

      {/* Mobile: White card with gold CTA */}
      <div className="mb-8 px-4 md:hidden">
        <div className="border-brand-border rounded-[24px] border bg-white p-6 text-center shadow-soft">
          <h3 className="text-brand-dark mb-2 font-serif text-lg font-bold">
            Proyek Lanskap & Grosir?
          </h3>
          <p className="text-brand-dark/70 mb-4 px-2 text-xs">
            Dapatkan penawaran khusus untuk arsitek, desainer interior, dan reseller.
          </p>
          <a
            href="https://wa.me/6281586664516"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-brand-accent flex w-full items-center justify-center gap-2 rounded-full py-3 text-xs font-bold tracking-wider text-white uppercase shadow-lg transition-all hover:brightness-110"
          >
            <span className="material-symbols-outlined text-lg">chat</span>
            Hubungi Tim B2B
          </a>
        </div>
      </div>
    </>
  );
}
