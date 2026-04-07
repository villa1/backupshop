"use client";

import MaterialIcon from "./MaterialIcon";
import { useState } from "react";

export default function SocialShare() {
  const [copied, setCopied] = useState(false);

  const shareUrl = typeof window !== "undefined" ? window.location.href : "";
  const shareText = "Lihat koleksi tanaman premium ini! 🌿";

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <aside
      className="bg-card border-border relative overflow-hidden rounded-2xl border shadow-sm"
      aria-label="Bagikan produk"
    >
      <div className="from-primary via-accent/50 h-1 bg-gradient-to-r to-transparent" />
      <div className="flex flex-col items-start justify-between gap-3 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="bg-primary/10 border-primary/20 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
            <MaterialIcon name="share" className="text-primary" size={20} />
          </div>
          <div>
            <span className="text-primary flex items-center gap-1.5 text-[10px] font-bold tracking-[0.2em] uppercase">
              <span className="bg-accent h-1.5 w-1.5 rounded-full" />
              Komunitas
            </span>
            <h3 className="text-foreground mt-0.5 text-[15px] font-bold">Bagikan Koleksi Ini</h3>
          </div>
        </div>
        <div
          className="flex w-full items-center gap-2 sm:w-auto"
          role="group"
          aria-label="Opsi berbagi"
        >
          <a
            href={`https://wa.me/?text=${encodeURIComponent(shareText + " " + shareUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-primary text-primary-foreground hover:bg-primary/90 flex flex-1 items-center justify-center gap-1.5 rounded-xl px-4 py-2.5 text-xs font-bold shadow-sm transition-colors sm:flex-none"
          >
            <MaterialIcon name="chat" size={16} />
            WhatsApp
          </a>
          <button
            onClick={handleCopy}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-4 py-2.5 text-xs font-semibold transition-all sm:flex-none ${copied ? "bg-primary/10 text-primary border-primary/30" : "bg-background text-foreground border-border hover:border-primary/30 hover:shadow-sm"}`}
            aria-live="polite"
          >
            <MaterialIcon
              name={copied ? "check" : "content_copy"}
              className={copied ? "text-primary" : ""}
              size={16}
            />
            {copied ? "Tersalin!" : "Salin Link"}
          </button>
        </div>
      </div>
    </aside>
  );
}
