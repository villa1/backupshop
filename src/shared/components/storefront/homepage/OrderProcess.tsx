/* Section 4: Order Process — Step by step delivery process */

import type { OrderProcessData } from "@/shared/lib/schemas/homepage-sections";
import { StaggerChildren } from "../layout/StaggerChildren";

type Props = { data: OrderProcessData };

export function OrderProcess({ data }: Props) {
  const steps = data.steps.map((step, i) => ({
    ...step,
    hasArrow: i < data.steps.length - 1,
  }));

  return (
    <section id="order-process" className="grid grid-cols-1">
      <div className="border-brand-dark/15 group/section relative overflow-hidden rounded-2xl border bg-white/80 p-6 shadow-sm backdrop-blur-sm md:p-10 lg:p-12">
        {/* Subtle background decoration */}
        <div className="via-brand-dark/5 absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent to-transparent"></div>

        <h2 className="text-brand-dark mb-10 text-center font-serif text-2xl md:mb-16 md:text-3xl">
          {data.sectionTitle}
        </h2>

        <div className="relative mx-auto max-w-5xl">
          {/* ── Background Connecting Lines ── */}
          {/* Desktop Horizontal Line */}
          <div className="border-brand-dark/15 absolute top-[32px] right-[15%] left-[15%] z-0 hidden h-[0px] border-t-2 border-dashed md:block" />

          {/* Mobile Vertical Line */}
          <div className="border-brand-dark/15 absolute top-[10%] bottom-[10%] left-[31px] z-0 block w-[0px] border-l-2 border-dashed md:hidden" />

          {/* ── Steps ── */}
          <StaggerChildren
            stagger={0.15}
            className="relative z-10 flex flex-col gap-8 md:flex-row md:justify-between md:gap-4"
          >
            {steps.map((step, idx) => (
              <div
                key={step.icon}
                className="group relative flex flex-1 cursor-default flex-row items-start text-left md:flex-col md:items-center md:text-center"
              >
                {/* Icon Circle */}
                <div className="border-brand-dark/15 group-hover:border-brand-dark/40 group-hover:bg-brand-sage/5 relative z-10 mr-4 flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 bg-white transition-all duration-300 md:mr-0 md:mb-5">
                  <span className="material-symbols-outlined text-brand-dark/80 text-2xl transition-transform duration-300 group-hover:scale-110 md:text-3xl">
                    {step.icon}
                  </span>
                </div>

                {/* Text Content */}
                <div className="flex flex-col justify-center pt-1 md:pt-0">
                  <h3 className="text-brand-dark mb-1 flex items-center gap-2 text-sm font-bold tracking-widest uppercase md:mb-1.5 md:justify-center">
                    <span className="text-brand-dark/30 font-mono text-xs md:hidden">
                      {idx + 1}.
                    </span>
                    {step.title}
                  </h3>
                  <p className="text-brand-dark/60 mx-auto max-w-[220px] text-sm leading-relaxed md:max-w-[240px] md:text-xs lg:text-sm">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </StaggerChildren>
        </div>
      </div>
    </section>
  );
}
