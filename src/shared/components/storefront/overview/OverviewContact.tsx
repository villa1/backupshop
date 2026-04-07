"use client";

import { useState, type FormEvent } from "react";
import type { OverviewContactData } from "@/shared/lib/schemas/overview-sections";

type Props = { data: OverviewContactData };

export function OverviewContact({ data }: Props) {
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitting(true);
    const fd = new FormData(e.currentTarget);
    const name = fd.get("name") as string;
    const email = fd.get("email") as string;
    const projectType = fd.get("projectType") as string;
    const message = fd.get("message") as string;

    const waMsg = encodeURIComponent(
      `Halo BMJ, saya ${name} ingin menanyakan:\n\nEmail: ${email}\nJenis Proyek: ${projectType}\n\nPesan:\n${message}`
    );
    window.open(`https://wa.me/${data.waNumber}?text=${waMsg}`, "_blank");
    setSubmitting(false);
  };

  return (
    <section id="kontak" className="space-y-4 lg:space-y-6">
      {/* Header */}
      <div className="text-center">
        <span className="bg-accent/10 border-accent/30 text-accent text-2xs mb-3 inline-block rounded-full border px-3 py-1.5 font-bold tracking-wider uppercase lg:mb-4 lg:text-xs">
          {data.badge}
        </span>
        <h2 className="text-foreground mb-2 font-serif text-xl font-bold lg:text-3xl">{data.heading}</h2>
        <p className="text-muted-foreground mx-auto max-w-2xl text-sm lg:text-base">{data.subtitle}</p>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-6">
        {/* Left: Info — 5 cols */}
        <div className="space-y-4 lg:col-span-5">
          <div className="bg-card border-border space-y-4 rounded-2xl border p-5 lg:p-6">
            {data.contactInfo.map((item) => (
              <a
                key={item.label}
                href={item.href}
                className="group flex items-start gap-3 lg:gap-4"
                target={item.href.startsWith("http") ? "_blank" : undefined}
                rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
              >
                <div className="bg-muted text-foreground group-hover:bg-primary group-hover:text-primary-foreground flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl transition-colors duration-300 lg:h-12 lg:w-12">
                  <span className="material-symbols-outlined text-lg">{item.icon}</span>
                </div>
                <div>
                  <span className="text-muted-foreground mb-0.5 block text-xs font-medium tracking-wider uppercase">
                    {item.label}
                  </span>
                  <span className="text-foreground group-hover:text-accent text-sm font-medium transition-colors lg:text-base">
                    {item.value}
                  </span>
                </div>
              </a>
            ))}
          </div>

          <div className="bg-card border-border rounded-2xl border p-5 lg:p-6">
            <p className="text-muted-foreground mb-3 text-xs font-medium tracking-wider uppercase">
              Ikuti Kami
            </p>
            <div className="flex flex-wrap gap-2">
              {data.social.map((s) => (
                <a
                  key={s.name}
                  href={s.href}
                  className="bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground rounded-full px-4 py-2 text-xs font-medium transition-colors duration-200"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  {s.name}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Right: RFQ Form — 7 cols */}
        <div className="bg-card border-border rounded-2xl border p-5 lg:col-span-7 lg:p-8">
          <h3 className="text-foreground mb-1 font-serif text-base font-bold lg:mb-2 lg:text-xl">
            {data.formTitle}
          </h3>
          <p className="text-muted-foreground mb-4 text-xs lg:mb-6 lg:text-sm">{data.formSubtitle}</p>

          <form onSubmit={handleSubmit} className="space-y-3 lg:space-y-4">
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 lg:gap-4">
              <div>
                <label
                  htmlFor="rfq-name"
                  className="text-foreground mb-1.5 block text-xs font-medium"
                >
                  Nama Lengkap
                </label>
                <input
                  id="rfq-name"
                  name="name"
                  type="text"
                  required
                  placeholder="Contoh: Ahmad Hidayat"
                  className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-accent/30 focus:border-accent w-full rounded-xl border px-4 py-2.5 text-sm transition-colors focus:ring-2 focus:outline-none"
                />
              </div>
              <div>
                <label
                  htmlFor="rfq-email"
                  className="text-foreground mb-1.5 block text-xs font-medium"
                >
                  Email
                </label>
                <input
                  id="rfq-email"
                  name="email"
                  type="email"
                  required
                  placeholder="email@perusahaan.com"
                  className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-accent/30 focus:border-accent w-full rounded-xl border px-4 py-2.5 text-sm transition-colors focus:ring-2 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="rfq-type"
                className="text-foreground mb-1.5 block text-xs font-medium"
              >
                Jenis Proyek
              </label>
              <select
                id="rfq-type"
                name="projectType"
                required
                defaultValue=""
                className="border-border bg-background text-foreground focus:ring-accent/30 focus:border-accent w-full rounded-xl border px-4 py-2.5 text-sm transition-colors focus:ring-2 focus:outline-none"
              >
                <option value="" disabled>
                  Pilih Jenis Proyek
                </option>
                {data.projectTypes.map((t: string) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="rfq-msg" className="text-foreground mb-1.5 block text-xs font-medium">
                Detail Kebutuhan
              </label>
              <textarea
                id="rfq-msg"
                name="message"
                rows={4}
                required
                placeholder="Jelaskan jenis tanaman, jumlah, lokasi proyek, timeline..."
                className="border-border bg-background text-foreground placeholder:text-muted-foreground focus:ring-accent/30 focus:border-accent w-full resize-none rounded-xl border px-4 py-2.5 text-sm transition-colors focus:ring-2 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bg-primary text-primary-foreground hover:bg-primary/90 focus:ring-accent/30 flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
            >
              <span className="material-symbols-outlined text-base">send</span>
              {submitting ? "Mengirim..." : "Kirim Permintaan"}
            </button>

            <p className="text-2xs text-muted-foreground text-center lg:text-xs">
              Form ini akan mengarahkan ke WhatsApp untuk konfirmasi langsung.
            </p>
          </form>
        </div>
      </div>
    </section>
  );
}
