/* Section: Quick Contact — gold gradient card
   Desktop: horizontal layout with phone number + WhatsApp CTA
   Mobile: compact card with phone + WA icon button */

import type { LayananQuickContactData } from "@/shared/lib/schemas/layanan-sections";

type Props = { data: LayananQuickContactData };

export function LayananQuickContact({ data }: Props) {
  const WA_LINK = `https://wa.me/62${data.phoneNumber.slice(1)}`;

  return (
    <section className="w-full">
      <div className="from-brand-accent border-brand-accent flex flex-col items-center justify-between gap-6 rounded-2xl border bg-gradient-to-r to-yellow-600 p-6 shadow-lg md:flex-row">
        {/* Left: icon + text */}
        <div className="text-brand-dark flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-full border border-white/30 bg-white/20 backdrop-blur-sm">
            <span className="material-icons text-3xl text-white">support_agent</span>
          </div>
          <div>
            <h2 className="text-xl font-bold text-white">{data.heading}</h2>
            <p className="text-brand-dark text-sm font-medium">{data.subtitle}</p>
          </div>
        </div>

        {/* Right: phone number + WhatsApp button */}
        <div className="flex items-center gap-4">
          <a
            className="mr-2 hidden flex-col items-end text-right md:flex"
            href={`tel:+62${data.phoneNumber.slice(1)}`}
          >
            <span className="text-brand-dark/70 text-xs font-bold tracking-wider uppercase">
              Telepon
            </span>
            <span className="font-mono text-2xl font-bold tracking-tight text-white">
              {data.phoneDisplay}
            </span>
          </a>
          <a
            className="text-brand-dark group flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold transition-all hover:shadow-lg"
            href={WA_LINK}
            target="_blank"
            rel="noopener noreferrer"
          >
            <span className="material-icons text-green-600 transition-transform group-hover:scale-110">
              chat
            </span>
            {data.waButtonText}
          </a>
        </div>
      </div>
    </section>
  );
}
