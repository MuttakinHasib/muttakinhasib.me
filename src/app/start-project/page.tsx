import React from "react";
import type { Metadata } from "next";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { StartProjectClient } from "@/components/brief/StartProjectClient";

export const metadata: Metadata = {
  title: "Start a project",
  description:
    "Send a structured engineering brief for a full-time remote role or a product build with Muttakin Islam Hasib.",
  alternates: {
    canonical: "/start-project",
  },
  openGraph: {
    url: "/start-project",
    title: "Start a project · Hasib",
    description:
      "Send a structured engineering brief for a full-time remote role or a product build with Muttakin Islam Hasib.",
  },
};

export default function StartProjectPage() {
  return (
    <div className="pt-[calc(var(--nav-h)+3rem)] pb-28">
      <section data-chapter="Brief" className="shell space-y-12">
        <div className="space-y-4">
          <div className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--steel)]">
            03-Step Brief · Remote Roles &amp; Product Builds
          </div>
          <KineticHeading
            as="h1"
            text="Start a project."
            entrance
            data-x="Heading"
            className="display-1 text-[var(--ink)]"
          />
          <p className="max-w-[44ch] text-base leading-relaxed text-[var(--ink-2)]">
            Whether you are hiring a senior full-stack engineer or scoping a demanding interactive
            product, fill in the three steps below—the draft draws alongside you.
          </p>
        </div>

        <StartProjectClient />
      </section>
    </div>
  );
}
