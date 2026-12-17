"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

gsap.registerPlugin(ScrollTrigger);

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
];

export function CapabilitiesStepsTimeline() {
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
      end: "bottom 55%",
      scrub: true,
      onUpdate: (self) => {
        rail.style.transform = `scaleY(${self.progress.toFixed(3)})`;
      },
    });

    return () => trigger.kill();
  }, [prefersReducedMotion]);

  return (
    <section data-chapter="Process" className="border-t border-[var(--line)] py-20 md:py-28">
      <div className="shell">
        <div className="mb-12">
          <div className="label mb-3 text-[var(--steel)]">Delivery cadence</div>
          <h2 className="display-2 max-w-[18ch] text-[var(--ink)]">How complex features ship.</h2>
        </div>

        <div ref={wrapRef} className="relative pl-8 md:pl-12">
          <div
            aria-hidden="true"
            className="absolute top-2 bottom-2 left-2.5 w-[1px] bg-[var(--line)] md:left-4"
          />
          <div
            ref={railRef}
            aria-hidden="true"
            style={{ transform: "scaleY(0)", transformOrigin: "top center" }}
            className="absolute top-2 bottom-2 left-2.5 w-[1.5px] bg-[var(--accent)] will-change-transform md:left-4"
          />

          <div className="grid gap-10 md:grid-cols-2">
            {PROCESS_STEPS.map((item, idx) => (
              <ScrollReveal
                key={item.step}
                variant="up"
                delayIndex={idx}
                className="relative rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper-2)]/55 p-6"
              >
                <span
                  aria-hidden="true"
                  className="absolute top-7 -left-[27px] h-3 w-3 rounded-full border-2 border-[var(--accent)] bg-[var(--paper)] md:-left-[39px]"
                />
                <div className="measure text-[var(--accent)]">{item.step}</div>
                <h3 className="display-4 mt-2 text-[var(--ink)]">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-2)]">{item.body}</p>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
