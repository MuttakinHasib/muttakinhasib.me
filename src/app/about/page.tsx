import React from "react";
import type { Metadata } from "next";
import { bioAbout, principles, profile } from "@/data/profile";
import { education, toolboxGroups } from "@/data/experience";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { AboutCraftVisual } from "@/components/about/AboutCraftVisual";
import { EngineeringRoomSection } from "@/components/about/EngineeringRoomSection";
import { ArchitectureStackSection } from "@/components/about/ArchitectureStackSection";
import { ExperienceRailTimeline } from "@/components/about/ExperienceRailTimeline";
import { AboutRoomTracker } from "@/components/about/AboutRoomTracker";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";

export const metadata: Metadata = {
  title: "About",
  description:
    "Muttakin Islam Hasib — Senior Full Stack Engineer in Dhaka, Bangladesh with 7+ years building AI products, canvas editors, and multi-tenant SaaS.",
};

export default function AboutPage() {
  return (
    <div className="pt-[calc(var(--nav-h)+3rem)]">
      {/* Founder-style editorial header */}
      <section data-chapter="About" className="shell space-y-12 pb-20">
        <div className="grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <div className="label mb-4 text-[var(--steel)]">
              {profile.location} · {profile.timezone}
            </div>
            <KineticHeading
              as="h1"
              text="Muttakin Hasib."
              entrance
              data-x="Heading"
              data-note="Scroll through the full room to unlock the About discovery."
              className="display-1 text-[var(--ink)]"
            />
          </div>

          <div className="space-y-4 lg:col-span-6">
            {bioAbout.map((paragraph) => (
              <p key={paragraph} className="text-base leading-relaxed text-[var(--ink-2)]">
                {paragraph}
              </p>
            ))}
            <div className="flex items-center gap-4 pt-2">
              <a
                href={profile.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="pressable inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--ink)] px-5 font-mono text-xs text-[var(--paper)]"
              >
                Download Resume (PDF) ↗
              </a>
            </div>
          </div>
        </div>

        <AboutCraftVisual />
      </section>

      {/* Sticky isometric workstation room */}
      <EngineeringRoomSection />

      {/* 4-layer isometric architecture stack */}
      <ArchitectureStackSection />

      {/* 4 Principles */}
      <section data-chapter="Principles" className="border-t border-[var(--line)] py-20">
        <div className="shell">
          <h2 className="display-2 mb-12 text-[var(--ink)]">How I work.</h2>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {principles.map((p) => (
              <div key={p.index} className="rule pt-5">
                <div className="measure text-[var(--accent)]">{p.index}</div>
                <h3 className="display-4 mt-3 text-[var(--ink)]">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-2)]">{p.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Vertical scroll-drawn rail Experience Timeline */}
      <ExperienceRailTimeline />

      {/* Toolbox & Education */}
      <section data-chapter="Toolbox" className="border-t border-[var(--line)] py-20">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <h2 className="display-3 text-[var(--ink)]">Toolbox</h2>
            <div className="grid gap-6 sm:grid-cols-2">
              {toolboxGroups.map((group) => (
                <div
                  key={group.label}
                  className="rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper-2)]/55 p-5"
                >
                  <div className="label mb-3 text-[var(--accent)]">{group.label}</div>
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
                  <div className="font-display text-lg font-semibold text-[var(--ink)]">
                    {edu.degree}
                  </div>
                  <div className="mt-1 text-sm text-[var(--ink-2)]">{edu.school}</div>
                  <div className="mt-2 font-mono text-xs text-[var(--accent)]">{edu.note}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <AboutRoomTracker />
      <ContactCtaSection />
    </div>
  );
}
