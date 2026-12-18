"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { principles } from "@/data/profile";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { buildSketchTimeline, settleSketchReducedMotion } from "@/lib/sketchTimeline";

function PrincipleSketch({ index }: { index: string }) {
  const { prefersReducedMotion } = usePortfolio();
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        settleSketchReducedMotion(svg);
        return;
      }

      const scope = svg.closest<HTMLElement>("[data-sketch-scope]");
      buildSketchTimeline(svg, {
        scrollTrigger: {
          trigger: scope ?? svg,
          start: "top 84%",
          end: "center 48%",
          scrub: 0.65,
        },
      });
    }, svg);

    return () => ctx.revert();
  }, [index, prefersReducedMotion]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 240 120"
      aria-hidden="true"
      className="sketch block w-full max-w-[200px] overflow-visible"
    >
      {/* 01: Own it end to end — UI canvas wired straight to DB cylinder + check */}
      {index === "01" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.76" data-out-o="0.2" d="M0 60.5H240" />
          <rect className="sk-line" data-a="draw" data-t="0.14" data-d="0.22" x="18.5" y="34.5" width="54" height="52" rx="7" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.28" data-d="0.12" d="M18.5 47.5H72.5M30 61.5H60M30 70.5H50" />
          <path className="sk-accent-line sk-thick" data-a="draw" data-t="0.38" data-d="0.18" d="M72.5 60.5H128.5" />
          <rect className="sk-line" data-a="draw" data-t="0.48" data-d="0.22" x="128.5" y="34.5" width="54" height="52" rx="7" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.62" data-d="0.12" d="M128.5 52.5H182.5M128.5 69.5H182.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.78" cx="206" cy="60.5" r="12" />
          <path className="sk-check" data-a="draw" data-t="0.86" data-d="0.1" d="M200.5 60.5L204.5 64.5L212 56.5" />
        </>
      )}

      {/* 02: Treat performance as design — Precision 8.3ms stopwatch */}
      {index === "02" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.76" data-out-o="0.2" d="M0 64.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.04" data-d="0.2" data-out="0.76" data-out-o="0.2" d="M84.5 0V120" />
          {/* Crown & dial */}
          <path className="sk-line" data-a="draw" data-t="0.12" data-d="0.12" d="M76.5 14.5H92.5M84.5 14.5V22.5" />
          <circle className="sk-line" data-a="draw" data-t="0.18" data-d="0.26" cx="84.5" cy="64.5" r="40" />
          {/* 12 dial ticks */}
          {Array.from({ length: 12 }).map((_, i) => {
            const angle = (i * 30 * Math.PI) / 180;
            const x1 = (84.5 + Math.sin(angle) * 32).toFixed(1);
            const y1 = (64.5 - Math.cos(angle) * 32).toFixed(1);
            const x2 = (84.5 + Math.sin(angle) * 37).toFixed(1);
            const y2 = (64.5 - Math.cos(angle) * 37).toFixed(1);
            return (
              <path
                key={i}
                className="sk-line sk-thin"
                data-a="draw"
                data-t={(0.32 + i * 0.015).toFixed(3)}
                data-d="0.08"
                d={`M${x1} ${y1}L${x2} ${y2}`}
              />
            );
          })}
          {/* Swept red 8.3ms arc & hand */}
          <path className="sk-accent-line sk-thick" data-a="draw" data-t="0.54" data-d="0.22" d="M84.5 24.5 A40 40 0 0 1 120 46" />
          <path className="sk-accent-line" data-a="draw" data-t="0.68" data-d="0.14" d="M84.5 64.5L110 49.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.78" cx="84.5" cy="64.5" r="4.5" />
          <text
            x="144"
            y="69"
            fill="var(--ink)"
            fontSize="14"
            fontWeight="600"
            fontFamily="var(--font-ibm-plex-mono), monospace"
            data-a="fade"
            data-t="0.82"
          >
            8.3 ms
          </text>
        </>
      )}

      {/* 03: Make complex systems legible — Precision spirit-level equilibrium */}
      {index === "03" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.76" data-out-o="0.2" d="M120.5 0V120" />
          <path className="sk-guide" data-a="draw" data-t="0.05" data-d="0.2" data-out="0.76" data-out-o="0.2" d="M0 60.5H240" />
          {/* Outer spirit-level body */}
          <rect className="sk-line" data-a="draw" data-t="0.14" data-d="0.26" x="24.5" y="42.5" width="192" height="36" rx="9" />
          {/* Inner calibration vial */}
          <rect className="sk-line sk-thin" data-a="draw" data-t="0.34" data-d="0.18" x="92.5" y="51.5" width="56" height="18" rx="9" />
          {/* Center hairlines */}
          <path className="sk-line sk-thin" data-a="draw" data-t="0.48" data-d="0.12" d="M111.5 51.5V69.5M129.5 51.5V69.5" />
          {/* Bubble sliding gently into exact dead-center balance */}
          <circle
            className="sk-dot"
            data-a="slide"
            data-sx="16"
            data-t="0.58"
            data-d="0.26"
            cx="120.5"
            cy="60.5"
            r="6"
          />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.72" data-d="0.12" d="M40.5 53.5V67.5M200.5 53.5V67.5" />
        </>
      )}

      {/* 04: Lead by raising the floor — 7 nodes lifted above a rising quality bar */}
      {index === "04" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.76" data-out-o="0.2" d="M0 84.5H240" />
          {/* Rising floor bar (quality baseline) */}
          <rect className="sk-line" data-a="draw" data-t="0.14" data-d="0.22" x="22.5" y="76.5" width="166" height="16" rx="8" />
          <path className="sk-accent-line sk-thick" data-a="draw" data-t="0.34" data-d="0.28" d="M30.5 84.5H180.5" />
          {/* 7 team nodes lifted cleanly above the floor */}
          {[36, 58, 80, 102, 124, 146, 168].map((x, idx) => (
            <g key={x}>
              <path
                className="sk-line sk-thin"
                data-a="draw"
                data-t={(0.46 + idx * 0.035).toFixed(3)}
                data-d="0.1"
                d={`M${x} 76.5V${idx === 3 ? 34 : 46}`}
              />
              <circle
                className={idx === 3 ? "sk-dot" : "sk-line"}
                data-a="pop"
                data-t={(0.56 + idx * 0.035).toFixed(3)}
                cx={x}
                cy={idx === 3 ? 28 : 40}
                r={idx === 3 ? 6 : 5}
              />
            </g>
          ))}
          {/* Verified check badge */}
          <circle className="sk-dot" data-a="pop" data-t="0.82" cx="208" cy="84.5" r="11" />
          <path className="sk-check" data-a="draw" data-t="0.89" data-d="0.09" d="M203 84.5L206.5 88L213.5 81" />
        </>
      )}
    </svg>
  );
}

export function AboutPrinciplesSection() {
  return (
    <section
      data-chapter="Principles"
      aria-label="Engineering principles"
      className="border-t border-[var(--line)] py-20 md:py-28"
    >
      <div className="shell">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="label mb-3 text-[var(--steel)]">Principles</div>
            <KineticHeading
              as="h2"
              text="How I work."
              data-x="Heading"
              data-x-font="true"
              className="display-2 text-[var(--ink)]"
            />
          </div>
          <span className="measure text-[var(--steel)]">04 non-negotiables</span>
        </div>

        <ul className="grid gap-x-12 gap-y-14 md:grid-cols-2">
          {principles.map((p) => (
            <li
              key={p.index}
              data-sketch-scope="true"
              data-x="Value"
              className="rule grid gap-4 pt-6 sm:grid-cols-[3rem_1fr]"
            >
              <span className="measure font-medium text-[var(--accent-deep)]">{p.index}</span>
              <div className="min-w-0 space-y-4">
                <PrincipleSketch index={p.index} />
                <div className="space-y-2">
                  <h3 className="display-4 text-[var(--ink)]">{p.title}</h3>
                  <p className="max-w-[44ch] text-sm leading-relaxed text-[var(--ink-2)]">
                    {p.body}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
