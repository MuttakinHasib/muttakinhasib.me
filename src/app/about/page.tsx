import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { bioAbout, profile } from "@/data/profile";
import { education, toolboxGroups } from "@/data/experience";
import { capabilities } from "@/data/capabilities";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { PillButton } from "@/components/ui/PillButton";
import { EngineeringRoomSection } from "@/components/about/EngineeringRoomSection";
import { AboutStoriesSection } from "@/components/about/AboutStoriesSection";
import { AboutPrinciplesSection } from "@/components/about/AboutPrinciplesSection";
import { ArchitectureStackSection } from "@/components/about/ArchitectureStackSection";
import { ExperienceRailTimeline } from "@/components/about/ExperienceRailTimeline";
import { AboutRoomTracker } from "@/components/about/AboutRoomTracker";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";

export const metadata: Metadata = {
  title: "About",
  description:
    "Muttakin Islam Hasib — Senior Full Stack Engineer in Dhaka, Bangladesh with 7+ years building AI products, canvas editors, and multi-tenant SaaS.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    url: "/about",
    title: "About · Hasib",
    description:
      "Muttakin Islam Hasib — Senior Full Stack Engineer in Dhaka, Bangladesh with 7+ years building AI products, canvas editors, and multi-tenant SaaS.",
  },
};

export default function AboutPage() {
  return (
    <div className="pt-[calc(var(--nav-h)+3rem)]">
      {/* 01. Editorial Hero & Narrative (no photo, clean Swiss 12-col split) */}
      <section data-chapter="About" className="shell space-y-12 pb-20 md:pb-28">
        <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-5 lg:col-span-6">
            <div className="label text-[var(--steel)]">
              {profile.location} · {profile.timezone}
            </div>
            <KineticHeading
              as="h1"
              text="Muttakin Hasib."
              entrance
              data-x="Heading"
              data-x-font="true"
              data-note="Scroll through the full room to unlock the About discovery."
              className="display-1 text-[var(--ink)]"
            />
            <p
              data-x="Intro"
              data-x-font="true"
              className="lead max-w-[36ch]"
            >
              {profile.heroIntro}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <PillButton
                href={profile.resume}
                external
                variant="primary"
                data-x="Button"
              >
                Download Resume (PDF)
              </PillButton>
            </div>
          </div>

          <div className="space-y-4 lg:col-span-6">
            {bioAbout.map((paragraph) => (
              <p
                key={paragraph}
                className="max-w-[56ch] text-base leading-relaxed text-[var(--ink-2)] md:text-[1.0625rem]"
              >
                {paragraph}
              </p>
            ))}
            <p className="measure pt-2 text-[var(--steel)]">
              {profile.name} — {profile.title}
            </p>
          </div>
        </div>

        {/* Clean typographic remote footprint ledger */}
        <dl className="grid grid-cols-2 gap-x-8 gap-y-5 border-y border-[var(--line)] py-6 sm:grid-cols-4">
          {profile.teams.map((entry, idx) => (
            <div key={entry.place} className="min-w-0 space-y-1">
              <dt className="font-mono text-[11px] uppercase tracking-[0.11em] text-[var(--accent-deep)]">
                0{idx + 1} · {entry.place}
              </dt>
              <dd className="font-display text-base font-medium text-[var(--ink)]">
                {entry.companies}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 03. Pinned 1-point perspective studio room -> live production frame */}
      <EngineeringRoomSection />

      {/* 04. Three real production craft stories with scroll-scrubbed DrawSVG sketches */}
      <AboutStoriesSection />

      {/* 05. Four principles with 2×2 index subgrid & scroll-scrubbed sketches */}
      <AboutPrinciplesSection />

      {/* 06. Pinned bottom-up + interactive 4-layer 30° isometric stack */}
      <ArchitectureStackSection />

      {/* 07. Wavy sinusoidal scroll-drawn career timeline + live Today beacon */}
      <ExperienceRailTimeline />

      {/* 08. Toolbox & Education */}
      <section data-chapter="Toolbox" className="border-t border-[var(--line)] py-20 md:py-24">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <h2 className="display-3 text-[var(--ink)]">Toolbox</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {toolboxGroups.map((group) => (
                <div
                  key={group.label}
                  className="rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper-2)]/55 p-5"
                >
                  <h3 className="label mb-3 text-[var(--accent-deep)]">{group.label}</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-full border border-[var(--line)] bg-[var(--paper)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--ink)]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-6 lg:col-span-5">
            <h2 className="display-3 text-[var(--ink)]">Education</h2>
            <div className="space-y-4">
              {education.map((edu) => (
                <div
                  key={edu.degree}
                  className="rounded-[var(--radius-media)] border border-[var(--line)] p-5"
                >
                  <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                    {edu.degree}
                  </h3>
                  <div className="mt-1 text-sm text-[var(--ink-2)]">{edu.school}</div>
                  <div className="mt-2 font-mono text-xs text-[var(--accent-deep)]">{edu.note}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 09. Compact horizontal "What I build" capability directory strip */}
      <section aria-label="What I build" className="shell pb-8">
        <div className="rule pt-5">
          <h2 className="measure mb-4 text-[var(--steel)]">What I build</h2>
          <ul className="flex flex-wrap gap-x-8 gap-y-3">
            {capabilities.map((cap) => (
              <li key={cap.slug}>
                <Link
                  href={`/capabilities/${cap.slug}`}
                  className="link pressable inline-flex min-h-[36px] items-center font-display text-lg font-medium text-[var(--ink)] transition-colors hover:text-[var(--accent-deep)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-deep)] md:text-xl"
                >
                  {cap.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <AboutRoomTracker />
      <ContactCtaSection />
    </div>
  );
}
