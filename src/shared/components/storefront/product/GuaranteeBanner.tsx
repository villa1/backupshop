export default function GuaranteeBanner() {
  return (
    <>
      {/* Desktop: Cream card */}
      <div className="border-brand-border relative mt-4 mb-8 hidden flex-col items-center justify-between gap-4 overflow-hidden rounded-[24px] border bg-[#FDFBF7] p-6 text-center md:mt-8 md:flex md:flex-row md:text-left">
        <div className="pointer-events-none absolute top-0 right-0 p-4 opacity-10">
          <span className="material-symbols-outlined text-brand-dark text-[120px]">
            verified_user
          </span>
        </div>
        <div className="relative z-10 flex flex-col items-center gap-4 md:flex-row">
          <span className="text-4xl">🛡️</span>
          <div>
            <h3 className="text-brand-dark mb-1 font-serif text-lg font-bold">
              100% GARANSI TANAMAN HIDUP
            </h3>
            <p className="text-brand-dark/70 text-sm">
              Tanaman tidak sampai sehat? Gratis penggantian.{" "}
              <span className="hover:text-brand-dark ml-1 cursor-pointer text-xs font-bold underline">
                S&K berlaku
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Mobile: Dark gradient card */}
      <div className="from-brand-dark to-brand-dark-light flex items-center justify-between rounded-[20px] bg-gradient-to-r p-5 text-white shadow-soft md:hidden">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <span className="text-xl">🛡️</span>
            <h3 className="font-serif text-base font-bold">100% Garansi</h3>
          </div>
          <p className="max-w-[200px] text-xs text-white/80">
            Ganti baru jika tanaman mati saat pengiriman (Maks 5 hari).
          </p>
        </div>
        <span className="material-symbols-outlined text-brand-accent text-3xl opacity-80">
          verified_user
        </span>
      </div>
    </>
  );
}
