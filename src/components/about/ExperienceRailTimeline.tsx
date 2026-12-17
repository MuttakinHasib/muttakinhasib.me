"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience } from "@/data/experience";
import { getCaseStudy } from "@/data/case-studies";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

gsap.registerPlugin(ScrollTrigger);

export function ExperienceRailTimeline() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const railRef = useRef<HTMLDivElement | null>(null);
  const { prefersReducedMotion } = usePortfolio();

  useEffect(() => {
    const wrap = wrapRef.current;
    const rail = railRef.current;
    if (!wrap || !rail) return;

    if (prefersReducedMotion) {
      rail.style.transform = "scaleY(1)";
      return;
    }

    const trigger = ScrollTrigger.create({
      trigger: wrap,
      start: "top 75%",
      end: "bottom 60%",
      scrub: true,
      onUpdate: (self) => {
        rail.style.transform = `scaleY(${self.progress.toFixed(3)})`;
      },
    });

    return () => trigger.kill();
  }, [prefersReducedMotion]);

  return (
    <section data-chapter="Experience" className="border-t border-[var(--line)] py-20">
      <div className="shell">
        <h2 className="display-2 mb-12 text-[var(--ink)]">Experience.</h2>

        <div ref={wrapRef} className="relative pl-7 md:pl-12">
          {/* Background vertical line & scroll-drawn red rail */}
          <div
            aria-hidden="true"
            className="absolute top-6 bottom-6 left-2 w-[1px] bg-[var(--line)] md:left-3.5"
          />
          <div
            ref={railRef}
            aria-hidden="true"
            style={{ transform: "scaleY(0)", transformOrigin: "top center" }}
            className="absolute top-6 bottom-6 left-2 w-[2px] bg-[var(--accent)] will-change-transform md:left-3.5"
          />

          <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {experience.map((entry, idx) => (
              <ScrollReveal
                key={entry.company}
                variant="up"
                delayIndex={idx % 3}
                className="relative grid gap-6 py-10 md:grid-cols-12"
              >
                {/* Rail node circle (pulsing beacon on most recent role) */}
                <span
                  aria-hidden="true"
                  className="absolute top-12 -left-[25px] flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--paper)] md:-left-[39px]"
                >
                  {idx === 0 && (
                    <span className="rd-pulse absolute inset-0 rounded-full bg-[var(--accent)]" />
                  )}
                </span>

                <div className="space-y-2 md:col-span-4">
                  <h3 className="font-display text-2xl font-semibold text-[var(--ink)]">
                    {entry.company}
                  </h3>
                  <div className="measure text-[var(--steel)]">{entry.location}</div>
                  {entry.context && (
                    <p className="max-w-[30ch] text-xs leading-relaxed text-[var(--steel)]">
                      {entry.context}
                    </p>
                  )}
                  {entry.caseStudies.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {entry.caseStudies.map((slug) => {
                        const cs = getCaseStudy(slug);
                        if (!cs) return null;
                        return (
                          <Link
                            key={slug}
                            href={`/work/${slug}`}
                            className="nav-item pressable rounded-full border border-[var(--line)] px-2.5 py-1 font-mono text-[11px] text-[var(--ink)] hover:border-[var(--accent)] hover:text-[var(--accent)]"
                          >
                            {cs.shortTitle} ↗
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="space-y-8 md:col-span-8">
                  {entry.roles.map((role) => (
                    <div key={`${entry.company}-${role.title}`} className="space-y-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h4 className="font-display text-xl font-medium text-[var(--ink)]">
                          {role.title}
                        </h4>
                        <span className="measure text-[var(--accent)]">{role.period}</span>
                      </div>
                      <ul className="space-y-2">
                        {role.points.map((pt) => (
                          <li
                            key={pt}
                            className="flex gap-3 text-sm leading-relaxed text-[var(--ink-2)]"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--steel)]" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
