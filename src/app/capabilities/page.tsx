import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { capabilities } from "@/data/capabilities";
import { CapabilitySketch } from "@/components/showcases/CapabilitySketch";
import { CapabilitiesStepsTimeline } from "@/components/capabilities/CapabilitiesStepsTimeline";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";

export const metadata: Metadata = {
  title: "Capabilities",
  description:
    "Eight engineering disciplines across React Flow canvas editors, AI agents, full-stack Next.js, multi-tenant NestJS backends, payments, browser IDEs, Kubernetes, and Expo mobile apps.",
  alternates: {
    canonical: "/capabilities",
  },
  openGraph: {
    url: "/capabilities",
    title: "Capabilities · Hasib",
    description:
      "Eight engineering disciplines across React Flow canvas editors, AI agents, full-stack Next.js, multi-tenant NestJS backends, payments, browser IDEs, Kubernetes, and Expo mobile apps.",
  },
};

export default function CapabilitiesPage() {
  return (
    <div className="pt-[calc(var(--nav-h)+3rem)]">
      {/* Editorial header matching metic.studio/en/services */}
      <section data-chapter="Capabilities" className="shell pb-16 md:pb-24">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <div>
            <div className="label mb-4 text-[var(--steel)]">08 Disciplines · End-to-End</div>
            <KineticHeading
              as="h1"
              text="Capabilities."
              entrance
              data-x="Heading"
              data-x-font="true"
              data-note="Scroll down to watch each architectural sketch draw in place."
              className="display-1 text-[var(--ink)]"
            />
          </div>
          <div className="flex items-center gap-3">
            <p className="lead max-w-[36ch]">
              Every discipline below was shipped in production, usually where frontend
              responsiveness and backend correctness meet.
            </p>
          </div>
        </div>
      </section>

      {/* Scroll-scrubbed 12-column editorial list matching metic.studio/en/services */}
      <section data-chapter="Disciplines" aria-label="Engineering disciplines">
        <ol className="shell">
          {capabilities.map((cap) => (
            <li
              key={cap.slug}
              id={cap.slug}
              data-sketch-scope="true"
              className="rule scroll-mt-[var(--nav-h)]"
            >
              <Link
                href={`/capabilities/${cap.slug}`}
                data-x={cap.title}
                className="group grid gap-8 py-12 transition-colors md:grid-cols-12 md:items-center md:gap-10 md:py-16 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-deep)]"
              >
                {/* Left 3 cols: scroll-scrubbed 240×150 pure line-art Sketch */}
                <div className="md:col-span-3">
                  <CapabilitySketch
                    slug={cap.slug}
                    mode="scroll"
                    className="max-w-[240px]"
                  />
                </div>

                {/* Middle 6 cols: index, title, summary & detail */}
                <div className="min-w-0 space-y-3 md:col-span-6">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="measure font-medium text-[var(--accent-deep)]">{cap.index}</span>
                    <span className="measure text-[var(--steel)]">{cap.proofMetric}</span>
                  </div>
                  <KineticHeading
                    as="h2"
                    text={cap.title}
                    lockWidth
                    className="display-3 text-[var(--ink)] transition-colors duration-300 group-hover:text-[var(--accent-deep)] xl:whitespace-nowrap"
                  />
                  <p className="max-w-[48ch] text-base leading-relaxed text-[var(--ink-2)]">
                    {cap.detail}
                  </p>
                </div>

                {/* Right 3 cols: stack preview & action cue */}
                <div className="flex flex-col items-start gap-4 md:col-span-3 md:items-end md:text-end">
                  <div className="flex flex-wrap gap-1.5 md:justify-end">
                    {cap.stack.slice(0, 3).map((tech) => (
                      <span
                        key={tech}
                        className="rounded-full border border-[var(--line)] bg-[var(--paper-2)]/70 px-2.5 py-0.5 font-mono text-[10px] text-[var(--ink-2)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <span className="cap-cta">
                    <span className="cap-cta-label">Take a closer look</span>
                    <span className="cap-cta-dot" aria-hidden="true">
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                        <path
                          d="M3.5 10.5L10.5 3.5M10.5 3.5H4.5M10.5 3.5V9.5"
                          stroke="currentColor"
                          strokeWidth="1.6"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </span>
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      </section>

      <CapabilitiesStepsTimeline />
      <ContactCtaSection />
    </div>
  );
}
