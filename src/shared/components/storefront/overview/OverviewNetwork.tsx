"use client";

import { useState, useEffect } from "react";
import type { OverviewNetworkData } from "@/shared/lib/schemas/overview-sections";

type Props = { data: OverviewNetworkData };

export function OverviewNetwork({ data }: Props) {
  const [radius, setRadius] = useState(130);

  useEffect(() => {
    const handleResize = () => setRadius(window.innerWidth < 1024 ? 85 : 130);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <section
      id="jaringan"
      className="bg-muted/50 border-border grid grid-cols-1 gap-4 rounded-2xl border p-3 lg:grid-cols-12 lg:gap-6 lg:rounded-3xl lg:p-4"
    >
      {/* Hub diagram — 7 cols */}
      <div className="bg-primary relative flex min-h-[360px] flex-col justify-center overflow-hidden rounded-2xl p-6 lg:col-span-7 lg:min-h-[440px] lg:p-10">
        {/* Dot grid */}
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-10" />

        <div className="relative z-10 flex w-full flex-col items-center justify-center py-8">
          {/* Hub */}
          <div
            className="relative mb-8 lg:mb-12"
            style={{ width: radius * 2 + 80, height: radius * 2 + 80 }}
          >
            {/* Center */}
            <div className="border-accent bg-primary absolute top-1/2 left-1/2 z-20 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 shadow-[0_0_40px_rgba(212,175,55,0.3)] lg:h-32 lg:w-32">
              <div className="text-center">
                <span className="text-primary-foreground block font-serif text-xl font-bold lg:text-2xl">
                  {data.centerLabel}
                </span>
                <span className="text-3xs lg:text-2xs text-accent mt-1 block tracking-widest uppercase">
                  {data.centerSubtitle}
                </span>
              </div>
            </div>

            {/* Satellites */}
            {data.satellites.map((sat, i: number) => {
              const radian = (sat.angle * Math.PI) / 180;
              const x = Math.cos(radian) * radius;
              const y = Math.sin(radian) * radius;
              return (
                <div
                  key={i}
                  className="absolute top-1/2 left-1/2 z-10"
                  style={{
                    transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
                  }}
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-white/20 bg-white/10 backdrop-blur-sm lg:h-16 lg:w-16">
                    <span className="text-3xs lg:text-3xs text-primary-foreground/80 px-1 text-center leading-tight font-medium">
                      {sat.label}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <h2 className="text-primary-foreground mb-2 text-center font-serif text-xl lg:text-3xl">
            {data.heading}
          </h2>
          <p className="text-primary-foreground/60 max-w-md text-center text-xs lg:text-sm">
            {data.description}
          </p>
        </div>
      </div>

      {/* Mitra — 5 cols */}
      <div className="flex flex-col justify-center gap-3 p-2 lg:col-span-5 lg:gap-4 lg:p-4">
        <h3 className="text-foreground mb-1 px-2 text-base font-bold lg:text-xl">{data.mitraTitle}</h3>

        {data.mitra.map((mitra) => (
          <div
            key={mitra.name}
            className="bg-card border-border flex flex-col gap-2 rounded-xl border p-4 lg:p-5"
          >
            <div className="flex items-center gap-3">
              <div className="bg-muted flex h-10 w-10 items-center justify-center rounded-xl lg:h-12 lg:w-12">
                <span className="material-symbols-outlined text-foreground text-xl">eco</span>
              </div>
              <div>
                <h4 className="text-foreground font-serif text-sm font-bold lg:text-base">
                  {mitra.name}
                </h4>
                <p className="text-accent text-xs font-medium">{mitra.specialty}</p>
              </div>
            </div>
            <p className="text-muted-foreground text-xs">Kapasitas: {mitra.capacity}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
