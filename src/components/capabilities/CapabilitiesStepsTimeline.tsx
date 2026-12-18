"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { buildSketchTimeline, settleSketchReducedMotion } from "@/lib/sketchTimeline";

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Architecture & domain framing",
    body: "Define graph invariants, state boundaries, or database-per-tenant contracts before writing UI.",
  },
  {
    step: "02",
    title: "Interactive craft",
    body: "Build pointer-accurate editors, optimistic previews, and compositor-only motion budgeted to 8.3ms.",
  },
  {
    step: "03",
    title: "Backend & real-time reliability",
    body: "Wire NestJS/FastAPI services, HMAC-verified webhooks, Redis Lua counters, and SSE/WS recovery.",
  },
  {
    step: "04",
    title: "Containerized delivery",
    body: "Ship through multi-stage Docker builds, Helm/Kubernetes rollouts, CI/CD, and automated quality gates.",
  },
] as const;

type ProcessStepNumber = (typeof PROCESS_STEPS)[number]["step"];

function ProcessStepSketch({ step }: { step: ProcessStepNumber }) {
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
          start: "top 86%",
          end: "center 50%",
          scrub: 0.65,
        },
      });
    }, svg);

    return () => ctx.revert();
  }, [step, prefersReducedMotion]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 240 128"
      aria-hidden="true"
      className="sketch block w-full max-w-[220px] overflow-visible"
    >
      {/* 01: Architecture & domain framing — Graph invariants wired through contract gate to isolated tenant DB */}
      {step === "01" && (
        <>
          <path
            className="sk-guide"
            data-a="draw"
            data-t="0"
            data-d="0.2"
            data-out="0.76"
            data-out-o="0.2"
            d="M0 64.5H240"
          />
          <path
            className="sk-guide"
            data-a="draw"
            data-t="0.04"
            data-d="0.2"
            data-out="0.76"
            data-out-o="0.2"
            d="M116.5 8V120"
          />
          {/* Left graph domain box with 2 linked state nodes */}
          <rect
            className="sk-line"
            data-a="draw"
            data-t="0.12"
            data-d="0.22"
            x="16.5"
            y="34.5"
            width="62"
            height="60"
            rx="7"
          />
          <circle className="sk-line sk-thin" data-a="draw" data-t="0.26" data-d="0.1" cx="35.5" cy="52.5" r="6" />
          <circle className="sk-line sk-thin" data-a="draw" data-t="0.32" data-d="0.1" cx="59.5" cy="76.5" r="6" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.38" data-d="0.1" d="M40 57L55 72" />

          {/* Red invariant connector + contract diamond gate */}
          <path className="sk-accent-line sk-thick" data-a="draw" data-t="0.44" data-d="0.18" d="M78.5 64.5H104.5" />
          <path
            className="sk-accent-line"
            data-a="draw"
            data-t="0.52"
            data-d="0.16"
            d="M116.5 52.5L128.5 64.5L116.5 76.5L104.5 64.5Z"
          />
          <path className="sk-accent-line sk-thick" data-a="draw" data-t="0.6" data-d="0.14" d="M128.5 64.5H154.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.66" cx="116.5" cy="64.5" r="3.5" />

          {/* Right tenant database boundary */}
          <rect
            className="sk-line"
            data-a="draw"
            data-t="0.54"
            data-d="0.22"
            x="154.5"
            y="34.5"
            width="68"
            height="60"
            rx="7"
          />
          <path
            className="sk-line sk-thin"
            data-a="draw"
            data-t="0.7"
            data-d="0.14"
            d="M154.5 54.5H222.5M154.5 74.5H222.5"
          />
          <text
            x="156"
            y="113"
            fill="var(--steel)"
            fontSize="10"
            fontFamily="var(--font-ibm-plex-mono), monospace"
            data-a="fade"
            data-t="0.82"
          >
            tenant · 1:1
          </text>
        </>
      )}

      {/* 02: Interactive craft — Snapped canvas editor, cubic-bezier motion curve, pointer & 8.3ms budget */}
      {step === "02" && (
        <>
          <path
            className="sk-guide"
            data-a="draw"
            data-t="0"
            data-d="0.2"
            data-out="0.76"
            data-out-o="0.2"
            d="M0 58.5H240"
          />
          <path
            className="sk-guide"
            data-a="draw"
            data-t="0.04"
            data-d="0.2"
            data-out="0.76"
            data-out-o="0.2"
            d="M84.5 8V120"
          />
          {/* Editor canvas viewport */}
          <rect
            className="sk-line"
            data-a="draw"
            data-t="0.12"
            data-d="0.24"
            x="16.5"
            y="22.5"
            width="138"
            height="84"
            rx="7"
          />
          {/* Snapped selection box + corner handles */}
          <rect
            className="sk-line sk-thin"
            data-a="draw"
            data-t="0.28"
            data-d="0.18"
            x="40.5"
            y="38.5"
            width="74"
            height="44"
            rx="3"
          />
          <rect className="sk-line sk-thin" data-a="pop" data-t="0.42" x="37.5" y="35.5" width="6" height="6" />
          <rect className="sk-line sk-thin" data-a="pop" data-t="0.45" x="111.5" y="35.5" width="6" height="6" />
          <rect className="sk-line sk-thin" data-a="pop" data-t="0.48" x="37.5" y="79.5" width="6" height="6" />
          <rect className="sk-line sk-thin" data-a="pop" data-t="0.51" x="111.5" y="79.5" width="6" height="6" />

          {/* Compositor easing curve */}
          <path
            className="sk-accent-line sk-thick"
            data-a="draw"
            data-t="0.46"
            data-d="0.24"
            d="M28.5 92.5C64 92.5 68 38.5 140.5 38.5"
          />
          {/* Pointer cursor snapping into top-right handle */}
          <path
            className="sk-line"
            data-a="slide"
            data-sx="12"
            data-sy="10"
            data-t="0.62"
            data-d="0.2"
            d="M119.5 86.5L124.5 103.5L128.5 96.5L136.5 94.5Z"
          />
          {/* 8.3ms frame budget bar */}
          <rect
            className="sk-line sk-thin"
            data-a="draw"
            data-t="0.66"
            data-d="0.14"
            x="170.5"
            y="53.5"
            width="54"
            height="10"
            rx="5"
          />
          <path className="sk-accent-line sk-thick" data-a="draw" data-t="0.74" data-d="0.14" d="M175.5 58.5H204.5" />
          <text
            x="171"
            y="81"
            fill="var(--ink)"
            fontSize="11"
            fontWeight="600"
            fontFamily="var(--font-ibm-plex-mono), monospace"
            data-a="fade"
            data-t="0.82"
          >
            8.3 ms
          </text>
        </>
      )}

      {/* 03: Backend & real-time reliability — Service → HMAC shield → SSE pulse & recovery loop */}
      {step === "03" && (
        <>
          <path
            className="sk-guide"
            data-a="draw"
            data-t="0"
            data-d="0.2"
            data-out="0.76"
            data-out-o="0.2"
            d="M0 62.5H240"
          />
          {/* Backend service module */}
          <rect
            className="sk-line"
            data-a="draw"
            data-t="0.12"
            data-d="0.2"
            x="16.5"
            y="40.5"
            width="44"
            height="44"
            rx="7"
          />
          <path
            className="sk-line sk-thin"
            data-a="draw"
            data-t="0.26"
            data-d="0.12"
            d="M25.5 54.5H51.5M25.5 62.5H45.5M25.5 70.5H51.5"
          />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.34" data-d="0.1" d="M60.5 62.5H76.5" />

          {/* HMAC verification shield */}
          <path
            className="sk-line"
            data-a="draw"
            data-t="0.38"
            data-d="0.2"
            d="M94.5 41.5L111.5 48.5V63.5C111.5 74 103.5 81 94.5 84.5C85.5 81 77.5 74 77.5 63.5V48.5Z"
          />
          <path
            className="sk-accent-line"
            data-a="draw"
            data-t="0.52"
            data-d="0.12"
            d="M88.5 62.5L92.5 66.5L101 57.5"
          />

          {/* SSE / WebSocket live pulse + recovery arc */}
          <path
            className="sk-accent-line sk-thick"
            data-a="draw"
            data-t="0.58"
            data-d="0.24"
            d="M111.5 62.5H130.5L139.5 40.5L150.5 84.5L161.5 47.5L170.5 62.5H200.5"
          />
          <path
            className="sk-line sk-thin"
            data-a="draw"
            data-t="0.72"
            data-d="0.16"
            d="M188.5 76.5C180 91 142 91 133.5 76.5"
          />
          <circle className="sk-dot" data-a="pop" data-t="0.82" cx="208.5" cy="62.5" r="5" />
          <text
            x="134"
            y="109"
            fill="var(--steel)"
            fontSize="10"
            fontFamily="var(--font-ibm-plex-mono), monospace"
            data-a="fade"
            data-t="0.84"
          >
            HMAC · SSE
          </text>
        </>
      )}

      {/* 04: Containerized delivery — Multi-stage Docker layers → CI gate → K8s rollout check */}
      {step === "04" && (
        <>
          <path
            className="sk-guide"
            data-a="draw"
            data-t="0"
            data-d="0.2"
            data-out="0.76"
            data-out-o="0.2"
            d="M0 60.5H240"
          />
          {/* Stage 1: Build image */}
          <rect
            className="sk-line"
            data-a="draw"
            data-t="0.12"
            data-d="0.18"
            x="16.5"
            y="42.5"
            width="42"
            height="36"
            rx="6"
          />
          <path
            className="sk-line sk-thin"
            data-a="draw"
            data-t="0.24"
            data-d="0.1"
            d="M24.5 54.5H50.5M24.5 66.5H50.5"
          />
          <path className="sk-accent-line" data-a="draw" data-t="0.32" data-d="0.1" d="M58.5 60.5H76.5" />

          {/* Stage 2: Quality gates */}
          <rect
            className="sk-line"
            data-a="draw"
            data-t="0.36"
            data-d="0.18"
            x="76.5"
            y="42.5"
            width="42"
            height="36"
            rx="6"
          />
          <path
            className="sk-line sk-thin"
            data-a="draw"
            data-t="0.48"
            data-d="0.1"
            d="M87.5 60.5L94 67L107.5 53.5"
          />
          <path className="sk-accent-line" data-a="draw" data-t="0.54" data-d="0.1" d="M118.5 60.5H136.5" />

          {/* Stage 3: Helm / K8s pods */}
          <rect
            className="sk-line"
            data-a="draw"
            data-t="0.58"
            data-d="0.18"
            x="136.5"
            y="42.5"
            width="42"
            height="36"
            rx="6"
          />
          <circle className="sk-line sk-thin" data-a="pop" data-t="0.68" cx="149.5" cy="60.5" r="4" />
          <circle className="sk-line sk-thin" data-a="pop" data-t="0.72" cx="165.5" cy="60.5" r="4" />
          <path className="sk-accent-line sk-thick" data-a="draw" data-t="0.74" data-d="0.1" d="M178.5 60.5H196.5" />

          {/* Shipped release check */}
          <circle className="sk-dot" data-a="pop" data-t="0.82" cx="209.5" cy="60.5" r="12" />
          <path
            className="sk-check"
            data-a="draw"
            data-t="0.88"
            data-d="0.09"
            d="M204 60.5L208 64.5L215.5 56.5"
          />
          <text
            x="76"
            y="102"
            fill="var(--steel)"
            fontSize="10"
            fontFamily="var(--font-ibm-plex-mono), monospace"
            data-a="fade"
            data-t="0.84"
          >
            Docker · Helm · K8s
          </text>
        </>
      )}
    </svg>
  );
}

export function CapabilitiesStepsTimeline() {
  return (
    <section
      data-chapter="Process"
      aria-label="Delivery cadence"
      className="border-t border-[var(--line)] py-20 md:py-28"
    >
      <div className="shell">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="label mb-3 text-[var(--steel)]">Delivery cadence</div>
            <KineticHeading
              as="h2"
              text="How complex features ship."
              data-x="Heading"
              data-x-font="true"
              className="display-2 max-w-[18ch] text-[var(--ink)]"
            />
          </div>
          <span className="measure text-[var(--steel)]">04 stages · end to end</span>
        </div>

        <ol className="grid gap-x-12 gap-y-14 md:grid-cols-2">
          {PROCESS_STEPS.map((item) => (
            <li
              key={item.step}
              data-sketch-scope="true"
              data-x="Process"
              className="rule grid gap-4 pt-6 sm:grid-cols-[3rem_1fr]"
            >
              <span className="measure font-medium text-[var(--accent-deep)] tabular-nums">
                {item.step}
              </span>
              <div className="min-w-0 space-y-5">
                <ProcessStepSketch step={item.step} />
                <div className="space-y-2">
                  <h3 className="display-4 text-[var(--ink)]">{item.title}</h3>
                  <p className="max-w-[44ch] text-sm leading-relaxed text-[var(--ink-2)]">
                    {item.body}
                  </p>
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
