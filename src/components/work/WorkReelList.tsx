"use client";

import React from "react";
import { caseStudies } from "@/data/case-studies";
import { CaseStudyShowcase } from "@/components/showcases/CaseStudyShowcase";
import { MeasureFrame } from "@/components/motion/MeasureFrame";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { PillButton } from "@/components/ui/PillButton";
import { BrowserBar } from "@/components/ui/BrowserBar";
import { cn } from "@/lib/cn";

export function WorkReelList() {
  return (
    <section data-chapter="Reels" className="shell space-y-24 pb-24 md:space-y-36">
      {caseStudies.map((study, idx) => {
        const reversed = idx % 2 === 1;
        return (
          <ScrollReveal
            key={study.slug}
            assemble
            delayMs={60}
            className="grid items-center gap-10 md:grid-cols-12 md:gap-12"
          >
            {/* 7-col browser-framed interactive reel */}
            <div
              data-loupe-target={idx === 0 ? "reel" : undefined}
              className={cn("min-w-0 md:col-span-7", {
                "md:order-2": reversed,
                "md:order-1": !reversed,
              })}
            >
              <MeasureFrame>
                <div
                  data-x="Case study"
                  className="cx-body-clip overflow-hidden rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper-2)] transition-colors duration-200 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/25"
                >
                  <BrowserBar
                    label={`${study.company.toLowerCase().replace(/[^a-z0-9]+/g, "")}.com/${study.slug}`}
                  />
                  <div className="frame-bleed">
                    <CaseStudyShowcase slug={study.slug} mode="compact" />
                  </div>
                </div>
              </MeasureFrame>
            </div>

            {/* 5-col metadata column with ghost index */}
            <div
              className={cn("relative min-w-0 space-y-5 md:col-span-5", {
                "md:order-1": reversed,
                "md:order-2": !reversed,
              })}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 180 120"
                className="pointer-events-none block h-[clamp(4.5rem,11vw,9.5rem)] w-auto select-none"
              >
                <text
                  x="0"
                  y="102"
                  fill="var(--ink)"
                  fillOpacity="0.06"
                  className="font-display text-[112px] font-semibold tracking-[-0.04em]"
                >
                  {study.index}
                </text>
              </svg>

              <div className="-mt-6 space-y-3">
                <div className="measure text-[var(--accent-deep)]">
                  {study.company} · {study.period}
                </div>
                <KineticHeading
                  as="h2"
                  text={study.title}
                  data-x="Heading"
                  data-x-font="true"
                  className="display-3 text-[var(--ink)]"
                />
                <p className="text-base leading-relaxed text-[var(--ink-2)]">{study.summary}</p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {study.disciplines.map((pill) => (
                  <span
                    key={pill}
                    className="rounded-full border border-[var(--line)] bg-[var(--paper-2)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-2)]"
                  >
                    {pill}
                  </span>
                ))}
              </div>

              <div className="pt-2">
                <PillButton
                  href={`/work/${study.slug}`}
                  variant="secondary"
                  data-x="Button"
                >
                  See the case study
                </PillButton>
              </div>
            </div>
          </ScrollReveal>
        );
      })}
    </section>
  );
}
