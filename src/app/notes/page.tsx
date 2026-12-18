import React from "react";
import type { Metadata } from "next";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { NotesIndexClient } from "@/components/notes/NotesIndexClient";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";

export const metadata: Metadata = {
  title: "Notes",
  description:
    "Engineering notes and interactive diagrams on 120fps canvas rendering budgets, batched PostgreSQL pricing queries, and SSE multi-agent timelines.",
  alternates: {
    canonical: "/notes",
  },
  openGraph: {
    url: "/notes",
    title: "Notes · Hasib",
    description:
      "Engineering notes and interactive diagrams on 120fps canvas rendering budgets, batched PostgreSQL pricing queries, and SSE multi-agent timelines.",
  },
};

export default function NotesPage() {
  return (
    <div className="pt-[calc(var(--nav-h)+3rem)]">
      <section data-chapter="Notes" className="shell pb-16">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="label mb-4 text-[var(--steel)]">
              Engineering Notes // 03 Deep Dives
            </div>
            <KineticHeading
              as="h1"
              text="Notes."
              entrance
              data-x="Heading"
              data-note="Three technical field notes derived directly from production bottlenecks."
              className="display-1 text-[var(--ink)]"
            />
          </div>

          <div className="flex items-center gap-3">
            <p className="lead max-w-[34ch]">
              Architectural trade-offs from shipping canvas editors, multi-tenant PostgreSQL
              services, and streaming AI interfaces.
            </p>
          </div>
        </div>
      </section>

      <NotesIndexClient />
      <ContactCtaSection />
    </div>
  );
}
