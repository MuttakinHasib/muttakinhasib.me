import React from "react";
import type { Metadata } from "next";
import { otherShippedWork } from "@/data/case-studies";
import { WorkReelList } from "@/components/work/WorkReelList";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";
import { KineticHeading } from "@/components/motion/KineticHeading";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Five flagship engineering case studies and seven additional shipped systems across AI workflows, canvas editors, browser IDEs, and multi-tenant SaaS.",
  alternates: {
    canonical: "/work",
  },
  openGraph: {
    url: "/work",
    title: "Work · Hasib",
    description:
      "Five flagship engineering case studies and seven additional shipped systems across AI workflows, canvas editors, browser IDEs, and multi-tenant SaaS.",
  },
};

export default function WorkPage() {
  return (
    <div className="pt-[calc(var(--nav-h)+3rem)]">
      <section data-chapter="Work" className="shell pb-16 md:pb-24">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="label mb-4 text-[var(--steel)]">
              Archive // 05 Case Studies + 07 Shipped
            </div>
            <KineticHeading
              as="h1"
              text="Work."
              entrance
              data-x="Heading"
              data-x-font="true"
              data-note="Five flagship deep dives with interactive showcases, followed by resume-backed shipped work."
              className="display-1 text-[var(--ink)]"
            />
          </div>
          <div className="flex items-center gap-3">
            <p className="lead max-w-[32ch]">
              Interactive case studies built from real production engineering—hover, drag, and test
              each system directly, or hold the loupe over the first reel.
            </p>
          </div>
        </div>
      </section>

      <WorkReelList />

      {/* 7-item Other Shipped Work typographic ledger */}
      <section data-chapter="Other work" className="border-t border-[var(--line)] py-20 md:py-28">
        <div className="shell">
          <div className="mb-10 flex flex-wrap items-baseline justify-between gap-4">
            <KineticHeading
              as="h2"
              text="Other shipped work."
              data-x="Heading"
              data-x-font="true"
              className="display-2 text-[var(--ink)]"
            />
            <span className="measure text-[var(--steel)]">
              7 resume-backed deliveries · no invented links
            </span>
          </div>

          <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
            {otherShippedWork.map((item, idx) => (
              <div
                key={`${item.company}-${item.title}`}
                className="grid gap-3 py-6 md:grid-cols-12 md:items-baseline"
              >
                <div className="measure text-[var(--accent-deep)] md:col-span-1">0{idx + 1}</div>
                <div className="label text-[var(--steel)] md:col-span-2">{item.company}</div>
                <h3 className="display-4 text-[var(--ink)] md:col-span-4">{item.title}</h3>
                <p className="text-sm leading-relaxed text-[var(--ink-2)] md:col-span-5">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <ContactCtaSection />
    </div>
  );
}
