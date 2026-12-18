"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { experience } from "@/data/experience";
import { getCaseStudy } from "@/data/case-studies";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { KineticHeading } from "@/components/motion/KineticHeading";

gsap.registerPlugin(ScrollTrigger);

type RoleCategory = "engineering" | "leadership" | "founding";

function getCategory(company: string): { kind: RoleCategory; label: string } {
  if (company === "iGOT.ai") return { kind: "leadership", label: "Leadership & AI" };
  if (company === "cocoding.ai" || company === "Self-employed") {
    return { kind: "founding", label: "Founding & Full-Stack" };
  }
  return { kind: "engineering", label: "Engineering" };
}

function CategoryBadgeIcon({ kind }: { kind: RoleCategory }) {
  if (kind === "leadership") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
        <path d="M4 20V5l14 4-14 4" />
      </svg>
    );
  }
  if (kind === "founding") {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
        <polygon points="12 3 21 9 12 15 3 9 12 3" />
        <polyline points="3 15 12 21 21 15" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <polyline points="8 6 2 12 8 18" />
      <polyline points="16 6 22 12 16 18" />
      <line x1="13.5" y1="4.5" x2="10.5" y2="19.5" />
    </svg>
  );
}

/** Builds a smooth sinusoidal vertical rail path matching the measured pixel height. */
function buildWavePath(height: number): string {
  const safeH = Math.max(240, Math.round(height));
  const seg = 110;
  const count = Math.max(3, Math.round(safeH / seg));
  const step = safeH / count;
  let d = "M20 0";
  for (let i = 0; i < count; i++) {
    const y0 = i * step;
    const y1 = (i + 1) * step;
    const midY = y0 + step * 0.5;
    const swing = i % 2 === 0 ? 7 : -7;
    d += ` C${20 + swing} ${(y0 + step * 0.33).toFixed(1)}, ${20 + swing} ${(midY + step * 0.17).toFixed(1)}, 20 ${y1.toFixed(1)}`;
  }
  return d;
}

export function ExperienceRailTimeline() {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const railPathRef = useRef<SVGPathElement | null>(null);
  const [railHeight, setRailHeight] = useState(1400);
  const { prefersReducedMotion } = usePortfolio();

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;

    const updateHeight = () => {
      const nextH = Math.max(240, Math.round(wrap.getBoundingClientRect().height));
      setRailHeight((prev) => (Math.abs(prev - nextH) > 4 ? nextH : prev));
    };

    updateHeight();
    const ro = new ResizeObserver(updateHeight);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const wrap = wrapRef.current;
    const path = railPathRef.current;
    if (!wrap || !path) return;

    const totalLen = path.getTotalLength();
    path.style.strokeDasharray = `${totalLen}`;

    if (prefersReducedMotion) {
      path.style.strokeDashoffset = "0";
      return;
    }

    path.style.strokeDashoffset = `${totalLen}`;

    const trigger = ScrollTrigger.create({
      trigger: wrap,
      start: "top 72%",
      end: "bottom 62%",
      scrub: 0.45,
      onUpdate: (self) => {
        path.style.strokeDashoffset = `${(totalLen * (1 - self.progress)).toFixed(1)}`;
      },
    });

    return () => trigger.kill();
  }, [prefersReducedMotion, railHeight]);

  const wavePath = buildWavePath(railHeight);

  return (
    <section data-chapter="Experience" className="border-t border-[var(--line)] py-20 md:py-28">
      <div className="shell">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="label mb-3 text-[var(--steel)]">Path · 2018 – present</div>
            <KineticHeading
              as="h2"
              text="The road so far."
              data-x="Heading"
              data-x-font="true"
              className="display-2 text-[var(--ink)]"
            />
          </div>
          <span className="measure text-[var(--steel)]">
            {experience.length} chapters · US, SG, FR, VN &amp; BD
          </span>
        </div>

        <div className="pl-12 md:pl-16">
          <div ref={wrapRef} className="relative">
            {/* Sinusoidal wavy SVG rail: muted ghost track + scroll-drawn red rail (stops cleanly at list end) */}
            <svg
              aria-hidden="true"
              viewBox={`0 0 40 ${railHeight}`}
              width="40"
              height={railHeight}
              className="pointer-events-none absolute top-0 -left-12 h-full w-10 overflow-visible md:-left-16"
            >
            <path
              d={wavePath}
              fill="none"
              stroke="var(--line)"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
            <path
              ref={railPathRef}
              d={wavePath}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.2"
              strokeLinecap="round"
            />
          </svg>

          <ol className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {experience.map((entry, idx) => {
              const category = getCategory(entry.company);
              return (
                <li key={entry.company} className="relative">
                  <ScrollReveal
                    variant="up"
                    delayIndex={idx % 3}
                    className="grid gap-6 py-10 md:grid-cols-12"
                  >
                    {/* Rail milestone dot */}
                    <span
                      aria-hidden="true"
                      className="absolute top-12 -left-[35px] flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-[var(--accent)] bg-[var(--paper)] md:-left-[51px]"
                    >
                      {idx === 0 && (
                        <span className="rd-pulse absolute inset-0 rounded-full bg-[var(--accent)]" />
                      )}
                    </span>

                    <div className="space-y-2 md:col-span-4">
                      <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.11em] text-[var(--steel)]">
                        <span className="text-[var(--accent-deep)]">
                          <CategoryBadgeIcon kind={category.kind} />
                        </span>
                        <span>{category.label}</span>
                      </div>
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
                                className="pressable inline-flex min-h-[32px] items-center gap-1 rounded-full border border-[var(--line)] px-3 py-1 font-mono text-[11px] text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent-deep)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent-deep)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-deep)]"
                              >
                                {cs.shortTitle} <ArrowUpRightIcon size={11} />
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
                            <span className="measure tabular-nums text-[var(--accent-deep)]">
                              {role.period}
                            </span>
                          </div>
                          <ul className="space-y-2">
                            {role.points.map((pt) => (
                              <li
                                key={pt}
                                className="flex gap-3 text-sm leading-relaxed text-[var(--ink-2)]"
                              >
                                <span
                                  aria-hidden="true"
                                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--steel)]"
                                />
                                <span>{pt}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </ScrollReveal>
                </li>
              );
            })}
          </ol>
          </div>

          {/* Live "Today" endpoint using the same full-width editorial link + 48px arrow disc as case study pages */}
          <div className="relative pt-10">
            <span
              aria-hidden="true"
              className="absolute top-0 -left-[28.5px] h-11 border-s border-dashed border-[var(--accent)]/60 md:-left-[44.5px]"
            />
            <span
              aria-hidden="true"
              className="absolute top-11 -left-[35px] flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[var(--accent)] md:-left-[51px]"
            >
              <span className="rd-pulse absolute inset-0 rounded-full bg-[var(--accent)]" />
            </span>

            <Link
              href="/start-project"
              className="pressable group flex items-end justify-between gap-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-deep)]"
            >
              <div className="min-w-0">
                <p className="measure text-[var(--accent-deep)]">Today</p>
                <KineticHeading
                  as="span"
                  text="Next up: your team or product."
                  className="display-2 mt-2 block text-[var(--ink)] transition-colors duration-300 group-hover:text-[var(--accent-deep)] group-focus-visible:text-[var(--accent-deep)]"
                />
              </div>

              <span
                aria-hidden="true"
                className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--paper)] transition-transform duration-300 ease-[var(--ease-lens)] group-hover:scale-105 motion-reduce:transform-none"
              >
                <svg
                  width="18"
                  height="18"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="transition-transform duration-300 ease-[var(--ease-lens)] group-hover:rotate-45 motion-reduce:transform-none"
                >
                  <path d="M4.5 11.5L11.5 4.5M5.5 4.5h6v6" />
                </svg>
              </span>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
