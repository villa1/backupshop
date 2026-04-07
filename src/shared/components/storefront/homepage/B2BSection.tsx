/* Section 7: B2B Partnership */

import Image from "next/image";
import type { B2BSectionData } from "@/shared/lib/schemas/homepage-sections";
import gardenPathImport from "@/assets/images/garden-path.webp";

const gardenPath = (gardenPathImport as any).src || gardenPathImport;

type Props = { data: B2BSectionData };



export function B2BSection({ data }: Props) {
  return (
    <section
      id="b2b-section"
      className="grid min-h-[400px] grid-cols-1 md:min-h-[500px] lg:grid-cols-2"
    >
      <div className="bento-card border-brand-dark overflow-hidden rounded-2xl border bg-transparent lg:col-span-2">
        <div className="flex flex-col lg:flex-row">
          {/* Left/Bottom: Content */}
          <div className="bg-brand-off-white border-brand-dark order-last flex w-full flex-col justify-center border-t p-5 md:p-8 lg:order-first lg:w-1/2 lg:border-t-0 lg:border-r lg:p-12">
            <span className="bg-brand-dark/10 text-brand-dark text-2xs mb-3 inline-block w-fit rounded-full px-3 py-1 font-bold tracking-widest uppercase md:mb-4 md:px-4 md:text-xs">
              {data.badge}
            </span>
            <h2 className="text-brand-dark mb-4 font-serif text-2xl leading-tight md:mb-6 md:text-3xl lg:text-4xl">
              {data.heading} <br />
              <span className="text-brand-dark/60 italic">{data.headingHighlight}</span>
            </h2>
            {/* 2-col 2x2 grid on all devices to save vertical space and feel cohesive */}
            <div className="mb-5 grid grid-cols-2 gap-x-3 gap-y-4 md:mb-8 md:gap-x-4 md:gap-y-6">
              {data.services.map((svc) => (
                <div key={svc.icon}>
                  <span className="material-symbols-outlined text-brand-accent mb-1 block text-2xl md:text-3xl">
                    {svc.icon}
                  </span>
                  <h3 className="text-brand-dark mb-0.5 text-sm leading-tight font-bold md:text-base">
                    {svc.title}
                  </h3>
                  <p className="text-2xs text-brand-dark/70 leading-snug md:text-sm">{svc.desc}</p>
                </div>
              ))}
            </div>
            <button className="border-brand-dark text-brand-dark hover:bg-brand-dark flex w-full items-center justify-center gap-2 rounded-full border px-8 py-3 text-sm font-bold transition-all hover:text-white sm:w-fit">
              <span className="material-icons text-base">chat</span>
              {data.ctaText}
            </button>
          </div>

          {/* Right/Top: Image */}
          <div className="relative order-first h-[240px] w-full overflow-hidden sm:h-[400px] lg:order-last lg:h-auto lg:w-1/2">
            <Image
              alt="Landscape Project"
              src={data.projectImage}
              fill
              className="object-cover"
              sizes="(max-width: 1024px) 100vw, 50vw"
            />
            <div className="from-brand-dark/90 absolute inset-0 bg-gradient-to-t via-transparent to-transparent" />
            <div className="absolute bottom-0 w-full p-5 md:p-8">
              <div className="flex flex-row items-end justify-between gap-4 text-white">
                <div>
                  <p className="font-serif text-lg italic md:text-xl">{data.projectTitle}</p>
                  <p className="text-2xs mt-1 tracking-widest uppercase opacity-80 md:text-xs">
                    {data.projectSubtitle}
                  </p>
                </div>
                <div className="flex gap-4 text-right sm:gap-6">
                  {data.stats.map((stat, i) => (
                    <div key={i} className="flex flex-col items-center">
                      <h3 className="text-brand-accent font-serif text-xl md:text-2xl">
                        {stat.value}
                      </h3>
                      <p className="text-3xs md:text-2xs mt-1 font-medium tracking-wider uppercase opacity-80">
                        {stat.label}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom: Partner logos — visible on all devices */}
        <div className="border-brand-dark/10 bg-brand-bg w-full border-t p-6 md:p-8">
          <div className="flex flex-col gap-4">
            <span className="text-2xs text-brand-dark/60 text-center font-bold tracking-widest uppercase">
              {data.partnersLabel}
            </span>
            {/* Flex wrapping container for all devices */}
            <div className="flex flex-wrap items-center justify-center gap-6 opacity-60 grayscale transition-opacity duration-500 hover:opacity-100 md:gap-14 md:opacity-50">
              {/* Inline SVG logos matching locked design */}
              <svg
                className="h-6 w-auto md:h-8"
                fill="currentColor"
                viewBox="0 0 100 25"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect height="20" rx="2" width="20" x="0" y="2" />
                <rect height="15" rx="2" width="15" x="24" y="5" />
                <rect height="10" rx="2" width="10" x="43" y="8" />
                <text
                  className="text-xs font-bold"
                  fill="currentColor"
                  fontFamily="sans-serif"
                  x="60"
                  y="16"
                >
                  CIPUTRA
                </text>
              </svg>
              <svg
                className="h-5 w-auto md:h-7"
                fill="currentColor"
                viewBox="0 0 120 30"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M10 5 L20 25 L30 5" fill="none" stroke="currentColor" strokeWidth="3" />
                <text
                  className="text-xs font-bold"
                  fill="currentColor"
                  fontFamily="sans-serif"
                  x="40"
                  y="20"
                >
                  PAKUWON
                </text>
              </svg>
              <svg
                className="h-6 w-auto md:h-8"
                fill="currentColor"
                viewBox="0 0 120 30"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="15" cy="15" r="10" />
                <text
                  className="font-serif text-sm italic"
                  fill="currentColor"
                  fontFamily="serif"
                  x="35"
                  y="19"
                >
                  Marriott
                </text>
              </svg>
              <svg
                className="h-5 w-auto md:h-7"
                fill="currentColor"
                viewBox="0 0 140 30"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect height="15" width="5" x="0" y="5" />
                <rect height="15" width="5" x="8" y="5" />
                <rect height="15" width="5" x="16" y="5" />
                <text
                  className="text-xs font-bold"
                  fill="currentColor"
                  fontFamily="sans-serif"
                  x="30"
                  y="18"
                >
                  PODOMORO
                </text>
              </svg>
              <svg
                className="h-5 w-auto md:h-7"
                fill="currentColor"
                viewBox="0 0 140 30"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M5 15 L15 5 L25 15 L15 25 Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <text
                  className="text-xs font-bold"
                  fill="currentColor"
                  fontFamily="sans-serif"
                  x="35"
                  y="18"
                >
                  SUMMARECON
                </text>
              </svg>
              <svg
                className="hidden h-6 w-auto sm:block md:h-8"
                fill="currentColor"
                viewBox="0 0 120 30"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="15" cy="15" fill="none" r="8" stroke="currentColor" strokeWidth="2" />
                <path d="M15 7 L15 23 M7 15 L23 15" stroke="currentColor" strokeWidth="2" />
                <text
                  className="text-xs font-bold"
                  fill="currentColor"
                  fontFamily="sans-serif"
                  x="35"
                  y="19"
                >
                  SINARMAS
                </text>
              </svg>
              <svg
                className="hidden h-6 w-auto sm:block md:h-8"
                fill="currentColor"
                viewBox="0 0 120 30"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  fill="none"
                  height="20"
                  stroke="currentColor"
                  strokeWidth="2"
                  width="20"
                  x="5"
                  y="5"
                />
                <text
                  className="text-xs font-bold"
                  fill="currentColor"
                  fontFamily="sans-serif"
                  x="35"
                  y="19"
                >
                  JAYA
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
