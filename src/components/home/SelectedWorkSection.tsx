"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { caseStudies } from "@/data/case-studies";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { CaseStudyShowcase } from "@/components/showcases/CaseStudyShowcase";
import { MeasureFrame } from "@/components/motion/MeasureFrame";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { Magnetic } from "@/components/motion/Magnetic";
import { PillButton } from "@/components/ui/PillButton";
import { ArrowUpRightIcon } from "@/components/ui/Icons";

gsap.registerPlugin(ScrollTrigger);

export function SelectedWorkSection({
  markFirstReel = false,
}: {
  markFirstReel?: boolean;
}) {
  const { prefersReducedMotion } = usePortfolio();
  const listRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = listRef.current;
    if (!container || prefersReducedMotion) return;

    const cards = Array.from(
      container.querySelectorAll<HTMLElement>("[data-stack-card]")
    );
    const triggers: ScrollTrigger[] = [];

    // GPU-only compositor animation: transform (translate3d + scale) + scrim opacity.
    // Replaces expensive filter: brightness()/saturate() repaints on scroll.
    cards.forEach((card, idx) => {
      if (idx === cards.length - 1) return;
      const next = cards[idx + 1];
      const surface = card.querySelector<HTMLElement>("[data-stack-surface]");
      const scrim = card.querySelector<HTMLElement>("[data-stack-scrim]");
      if (!surface) return;

      const trigger = ScrollTrigger.create({
        trigger: next,
        start: "top 86%",
        end: "top 18%",
        scrub: 0.45,
        onUpdate: (self) => {
          // Subtle ease-out curve so recession starts immediately as the next card enters
          const eased = 1 - Math.pow(1 - self.progress, 2);
          const scale = 1 - eased * 0.045;
          const ty = -eased * 12;
          surface.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
          if (scrim) {
            scrim.style.opacity = (eased * 0.12).toFixed(3);
          }
        },
      });
      triggers.push(trigger);
    });

    return () => {
      triggers.forEach((t) => t.kill());
      cards.forEach((c) => {
        const surface = c.querySelector<HTMLElement>("[data-stack-surface]");
        const scrim = c.querySelector<HTMLElement>("[data-stack-scrim]");
        if (surface) surface.style.transform = "";
        if (scrim) scrim.style.opacity = "";
      });
    };
  }, [prefersReducedMotion]);

  return (
    <section
      data-chapter="Work"
      className="border-t border-[var(--line)] py-24 md:py-40"
    >
      <div className="shell">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="label mb-3 text-[var(--steel)]">Work</div>
            <KineticHeading
              as="h2"
              text="Selected work."
              data-x="Heading"
              data-x-font="true"
              className="display-2 text-[var(--ink)]"
            />
          </div>

          <Magnetic strength={0.18}>
            <Link
              href="/work"
              data-x="Button"
              className="nav-item pressable group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--line)] px-4 font-mono text-xs text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/45 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--paper-2)]/60"
            >
              <span>All work</span>
              <ArrowUpRightIcon
                size={12}
                className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-0.5 motion-reduce:transform-none"
              />
            </Link>
          </Magnetic>
        </div>

        <div ref={listRef} className="space-y-8 md:space-y-12">
          {caseStudies.map((study, idx) => (
            <div
              key={study.slug}
              data-stack-card=""
              data-loupe-target={markFirstReel && idx === 0 ? "reel" : undefined}
              style={{
                top: `calc(var(--nav-h) + ${idx * 0.9}rem)`,
                zIndex: idx + 1,
              }}
              className="sticky"
            >
              <div data-stack-surface="" className="relative origin-top">
                <MeasureFrame>
                  <article
                    data-x="Case study"
                    className="relative grid gap-6 overflow-hidden rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper-2)] p-5 shadow-[0_-1px_0_rgba(17,17,17,0.04),0_20px_50px_-28px_rgba(17,17,17,0.22)] transition-colors duration-200 hover:border-[var(--ink)]/25 md:h-[496px] md:grid-cols-12 md:items-stretch md:p-8"
                  >
                    {/* Left 5 columns: metadata + punchy summary + CTA */}
                    <div className="flex min-w-0 flex-col justify-between gap-6 md:col-span-5">
                      <div className="space-y-3.5">
                        <div className="measure text-[var(--steel)]">
                          {study.company} · {study.period}
                        </div>
                        <KineticHeading
                          as="h3"
                          text={study.title}
                          data-x="Heading"
                          data-x-font="true"
                          className="display-3 text-[var(--ink)]"
                        />
                        <p className="text-sm leading-relaxed text-[var(--ink-2)]">
                          {study.summary}
                        </p>
                      </div>

                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-1.5">
                          {study.disciplines.map((pill) => (
                            <span
                              key={pill}
                              className="rounded-full border border-[var(--line)] bg-[var(--paper)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink-2)]"
                            >
                              {pill}
                            </span>
                          ))}
                        </div>

                        <PillButton
                          href={`/work/${study.slug}`}
                          variant="primary"
                          magnetic={false}
                          data-x="Button"
                        >
                          Case study
                        </PillButton>
                      </div>
                    </div>

                    {/* Right 7 columns: live code-built interactive showcase */}
                    <div className="flex min-w-0 flex-col justify-center md:col-span-7">
                      <CaseStudyShowcase slug={study.slug} mode="compact" />
                    </div>

                    {/* GPU-composited recession scrim (opacity-only, zero filter repaint) */}
                    <div
                      data-stack-scrim=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-[var(--radius-media)] bg-[#0c0c0e] opacity-0"
                    />
                  </article>
                </MeasureFrame>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
