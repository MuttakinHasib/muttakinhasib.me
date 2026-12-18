import React from "react";
import { LostDiscoveryBeacon } from "@/components/chrome/LostDiscoveryBeacon";
import { LostMapSketch } from "@/components/chrome/LostMapSketch";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { PillButton } from "@/components/ui/PillButton";

const chunk = (ms: number) => ({ "--d": `${ms}ms` }) as React.CSSProperties;

export default function NotFound() {
  return (
    <section
      data-chapter="404"
      className="shell grid min-h-[78svh] items-center gap-12 pt-[calc(var(--nav-h)+2.5rem)] pb-20 md:pt-[calc(var(--nav-h)+3.5rem)] md:pb-24 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-10"
    >
      <LostDiscoveryBeacon />
      <div className="min-w-0 space-y-6">
        <div style={chunk(100)} className="hero-chunk space-y-3">
          <div className="label text-[var(--accent)]">404 // Off the map</div>

          <KineticHeading
            as="h1"
            text="Nothing at this coordinate."
            entrance
            data-x="Heading"
            data-x-font="true"
            data-note="Bricolage Grotesque optical size 96 with kinetic weight wave."
            className="display-1 max-w-[14ch] text-balance text-[var(--ink)]"
          />
        </div>

        <p
          style={chunk(200)}
          data-x="Intro"
          data-x-font="true"
          className="hero-chunk lead max-w-[42ch]"
        >
          The address you entered does not exist—though visiting it just logged a discovery in your
          bottom-right checklist.
        </p>

        <div style={chunk(300)} className="hero-chunk flex flex-wrap items-center gap-3 pt-2">
          <PillButton
            href="/"
            variant="primary"
            data-x="Button"
            data-note="52px pill with 36px arrow disc, 0.96 press scale, and magnetic spring."
          >
            Return home
          </PillButton>
          <PillButton href="/work" variant="secondary" data-x="Button">
            Browse work
          </PillButton>
        </div>
      </div>

      <div
        style={chunk(200)}
        data-x="Sketch 404"
        className="hero-chunk flex justify-center lg:justify-end"
      >
        <LostMapSketch />
      </div>
    </section>
  );
}
