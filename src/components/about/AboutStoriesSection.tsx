"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { ArrowRightIcon } from "@/components/ui/Icons";
import gsap from "gsap";
import { craftStories, type CraftStory } from "@/data/profile";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { buildSketchTimeline, settleSketchReducedMotion } from "@/lib/sketchTimeline";

function CraftStorySketch({ id }: { id: CraftStory["id"] }) {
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
          start: "top 82%",
          end: "center 44%",
          scrub: 0.65,
        },
      });
    }, svg);

    return () => ctx.revert();
  }, [id, prefersReducedMotion]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 240 150"
      aria-hidden="true"
      className="sketch block w-full max-w-[260px] overflow-visible"
    >
      {id === "frame-budget" && (
        <>
          {/* Construction grid */}
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.2" d="M0 58.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.04" data-d="0.2" data-out="0.78" data-out-o="0.2" d="M0 128.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.08" data-d="0.2" data-out="0.78" data-out-o="0.2" d="M40.5 0V150" />
          <path className="sk-guide" data-a="draw" data-t="0.1" data-d="0.2" data-out="0.78" data-out-o="0.2" d="M184.5 0V150" />

          {/* 25 vertical 120 Hz beat ticks (every 6th tick is a red frame boundary) */}
          {Array.from({ length: 25 }).map((_, i) => {
            const x = 22 + i * 8;
            const isFrame = i % 6 === 0;
            const y1 = isFrame ? 24 : 36;
            const y2 = isFrame ? 68 : 58;
            return (
              <path
                key={x}
                className={isFrame ? "sk-accent-line sk-thick" : "sk-line sk-thin"}
                data-a="draw"
                data-t={(0.12 + i * 0.015).toFixed(3)}
                data-d="0.1"
                d={`M${x} ${y1}V${y2}`}
              />
            );
          })}

          {/* Frame-budget easing & LOD curve below */}
          <path className="sk-line sk-thin" data-a="draw" data-t="0.44" data-d="0.14" d="M22 128.5H218" />
          <path
            className="sk-line"
            data-a="draw"
            data-t="0.52"
            data-d="0.24"
            d="M24 128 C58 92 108 86 214 84"
          />
          <circle className="sk-dot" data-a="pop" data-t="0.76" cx="98" cy="91" r="4.5" />
          <text
            x="214"
            y="114"
            textAnchor="end"
            fill="var(--accent)"
            fontSize="10"
            fontFamily="var(--font-ibm-plex-mono), monospace"
            data-a="fade"
            data-t="0.8"
          >
            8.3 ms · 120 Hz
          </text>
        </>
      )}

      {id === "batched-query" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.2" d="M0 75.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.05" data-d="0.2" data-out="0.78" data-out-o="0.2" d="M108.5 0V150" />
          {/* Left catalog request node */}
          <rect className="sk-line" data-a="draw" data-t="0.12" data-d="0.22" x="18.5" y="53.5" width="44" height="44" rx="7" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.26" data-d="0.12" d="M28 69.5H52M28 79.5H46" />
          {/* Chaotic N+1 fan-out lines that dissolve as the single batched bus locks in */}
          {[32, 48, 64, 86, 102, 118].map((y, idx) => (
            <path
              key={y}
              className="sk-line sk-thin"
              data-a="draw"
              data-t={(0.22 + idx * 0.025).toFixed(3)}
              data-d="0.14"
              data-out="0.6"
              data-out-o="0.14"
              d={`M62.5 75.5 C84 75.5 92 ${y} 138 ${y}`}
            />
          ))}
          {/* Single batched ANY($1::uuid[]) red pipeline */}
          <path className="sk-accent-line sk-thick" data-a="draw" data-t="0.52" data-d="0.2" d="M62.5 75.5H138.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.68" cx="108.5" cy="75.5" r="4" />
          {/* Isolated tenant DB block */}
          <rect className="sk-line" data-a="draw" data-t="0.54" data-d="0.22" x="138.5" y="34.5" width="76" height="82" rx="8" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.7" data-d="0.14" d="M138.5 58.5H214.5M138.5 84.5H214.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.82" cx="202" cy="103" r="10.5" />
          <path className="sk-check" data-a="draw" data-t="0.89" data-d="0.09" d="M197.5 103L200.8 106.3L207 100" />
          <text
            x="108.5"
            y="134"
            textAnchor="middle"
            fill="var(--steel)"
            fontSize="9.5"
            fontFamily="var(--font-ibm-plex-mono), monospace"
            data-a="fade"
            data-t="0.78"
          >
            1 QUERY · BATCHED
          </text>
        </>
      )}

      {id === "sse-timeline" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.2" d="M0 75.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.05" data-d="0.2" data-out="0.78" data-out-o="0.2" d="M84.5 0V150" />
          {/* Left generic spinner crossed out & softened */}
          <circle className="sk-line sk-thin" data-a="draw" data-t="0.12" data-d="0.2" data-out="0.58" data-out-o="0.25" cx="44" cy="75.5" r="18" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.34" data-d="0.14" data-out="0.58" data-out-o="0.35" d="M26 93.5L62 57.5" />
          {/* Right structured live SSE timeline */}
          <path className="sk-accent-line" data-a="draw" data-t="0.42" data-d="0.26" d="M84.5 28.5V122.5" />
          {[32, 75.5, 118].map((y, idx) => (
            <g key={y}>
              <circle className="sk-dot" data-a="pop" data-t={(0.48 + idx * 0.1).toFixed(2)} cx="84.5" cy={y} r="4" />
              <rect
                className={idx === 2 ? "sk-accent-line" : "sk-line"}
                data-a="slide"
                data-sx="12"
                data-t={(0.52 + idx * 0.1).toFixed(2)}
                data-d="0.16"
                x="100.5"
                y={y - 13}
                width={idx === 1 ? 114 : 96}
                height="26"
                rx="6"
              />
              <path
                className="sk-line sk-thin"
                data-a="draw"
                data-t={(0.64 + idx * 0.08).toFixed(2)}
                data-d="0.12"
                d={`M111 ${y}H${idx === 1 ? 196 : 178}`}
              />
            </g>
          ))}
        </>
      )}
    </svg>
  );
}

export function AboutStoriesSection() {
  return (
    <section
      data-chapter="Craft"
      aria-label="Engineering craft stories"
      className="border-t border-[var(--line)] py-20 md:py-28"
    >
      <div className="shell">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="label mb-3 text-[var(--steel)]">From production</div>
            <KineticHeading
              as="h2"
              text="Three details that changed the product."
              data-x="Heading"
              data-x-font="true"
              className="display-2 max-w-[20ch] text-[var(--ink)]"
            />
          </div>
          <p className="measure text-[var(--steel)]">Scroll to draw each technical note.</p>
        </div>

        <ul className="grid gap-12 md:grid-cols-3 md:gap-10">
          {craftStories.map((story) => (
            <li
              key={story.id}
              data-sketch-scope="true"
              data-x="Story"
              data-note="Rule, air, animated blueprint sketch, then the concrete production lesson."
              className="rule flex flex-col justify-between gap-6 pt-6"
            >
              <div className="space-y-5">
                <div className="flex items-center justify-between gap-2 font-mono text-[11px] uppercase tracking-[0.11em]">
                  <span className="text-[var(--accent-deep)]">{story.index}</span>
                  <span className="text-[var(--steel)]">{story.tag}</span>
                </div>

                <div className="py-1">
                  <CraftStorySketch id={story.id} />
                </div>

                <div className="space-y-2.5">
                  <h3 className="display-4 text-[var(--ink)]">{story.title}</h3>
                  <p className="text-sm leading-relaxed text-[var(--ink-2)]">{story.body}</p>
                </div>
              </div>

              <div>
                <Link
                  href={story.href}
                  className="link pressable inline-flex min-h-[44px] items-center gap-2 font-mono text-xs text-[var(--ink)] transition-colors hover:text-[var(--accent-deep)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-deep)]"
                >
                  <span>{story.linkLabel}</span>
                  <ArrowRightIcon
                    size={12}
                    className="transition-transform duration-200 ease-[var(--ease-lens)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 motion-reduce:transform-none"
                  />
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
