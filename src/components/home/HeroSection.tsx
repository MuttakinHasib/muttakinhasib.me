"use client";

import React, { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { profile } from "@/data/profile";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { WordRoll } from "@/components/motion/WordRoll";
import { PillButton } from "@/components/ui/PillButton";
import { ArrowDownIcon, ArrowUpRightIcon } from "@/components/ui/Icons";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

const HeroFiveNodeCanvas = dynamic(
  () => import("@/components/home/HeroFiveNodeCanvas").then((m) => m.HeroFiveNodeCanvas),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="h-[380px] w-full sm:h-[460px] lg:h-[600px]"
      />
    ),
  }
);

const HERO_ROLL_WORDS = [
  "AI products.",
  "SaaS platforms.",
  "Workflow editors.",
  "Backend systems.",
  "Browser IDEs.",
] as const;

const HERO_METRICS = [
  { value: "7+ years", label: "Full-stack experience" },
  { value: "#1 of 33", label: "ImagineArt web commits" },
  { value: "7 engineers", label: "Managed at iGOT.ai" },
  { value: "+80%", label: "Web performance gain" },
] as const;

export function HeroSection() {
  const { prefersReducedMotion } = usePortfolio();
  const sectionRef = useRef<HTMLElement | null>(null);
  const glowRef = useRef<HTMLDivElement | null>(null);
  const [dhakaTime, setDhakaTime] = useState<string>("--:--:--");
  const [rollIndex, setRollIndex] = useState(0);

  // Live Dhaka GMT+6 clock formatted with Intl
  useEffect(() => {
    const fmt = new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Dhaka",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    });
    const update = () => setDhakaTime(fmt.format(new Date()));
    const raf = requestAnimationFrame(update);
    const id = window.setInterval(update, 1000);
    return () => {
      cancelAnimationFrame(raf);
      window.clearInterval(id);
    };
  }, []);

  // Subtle GPU-only pointer ambient spotlight (mouse-only, reduced-motion safe)
  useEffect(() => {
    if (prefersReducedMotion) return;
    const fine = window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches;
    if (!fine) return;

    const section = sectionRef.current;
    const glow = glowRef.current;
    if (!section || !glow) return;

    let rafId = 0;
    let tx = 0;
    let ty = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = section.getBoundingClientRect();
      tx = e.clientX - rect.left;
      ty = e.clientY - rect.top;
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          glow.style.transform = `translate3d(${tx - 260}px, ${ty - 260}px, 0)`;
          glow.style.opacity = "1";
          rafId = 0;
        });
      }
    };

    const onLeave = () => {
      glow.style.opacity = "0";
    };

    section.addEventListener("pointermove", onMove, { passive: true });
    section.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      section.removeEventListener("pointermove", onMove);
      section.removeEventListener("pointerleave", onLeave);
    };
  }, [prefersReducedMotion]);

  return (
    <section
      ref={sectionRef}
      data-chapter="Intro"
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-[calc(var(--nav-h)+1.25rem)] pb-10 md:pb-12"
    >
      {/* Full-bleed architectural blueprint grid */}
      <div
        aria-hidden="true"
        className="hero-blueprint-bg pointer-events-none absolute inset-0"
      />

      {/* Pointer-reactive subtle studio light (GPU transform only) */}
      <div
        ref={glowRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 h-[520px] w-[520px] rounded-full opacity-0 transition-opacity duration-300"
        style={{
          background:
            "radial-gradient(circle, color-mix(in srgb, var(--accent) 8%, transparent) 0%, transparent 66%)",
        }}
      />

      {/* Top Studio Metadata Bar */}
      <div
        style={{ "--d": "0ms" } as React.CSSProperties}
        className="shell hero-chunk relative z-10 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="inline-flex items-center gap-2 font-mono text-[11px] text-[var(--ink-2)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" aria-hidden="true" />
          <span>{profile.availability}</span>
        </div>

        <div className="flex items-center gap-3 font-mono text-[11px] text-[var(--steel)]">
          <span className="tabular-nums">DHAKA · {dhakaTime} GMT+6</span>
          <span className="hidden sm:inline" aria-hidden="true">
            ·
          </span>
          <span className="hidden sm:inline">US · SG · FR · VN</span>
        </div>
      </div>

      {/* Main Open 12-Column Stage: Left 5 cols copy, Right 7 cols full-area 5-node canvas */}
      <div className="shell relative z-10 my-auto py-3 lg:py-4">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-4">
          {/* Left Column: Editorial Headline, Positioning & Actions */}
          <div className="min-w-0 space-y-6 lg:col-span-5">
            <div className="space-y-3">
              <div className="label text-[var(--steel)]">
                {profile.name}, {profile.title}
              </div>

              <h1
                data-x="Heading"
                data-x-font="true"
                data-note="Bricolage Grotesque optical size 96. Line 1 uses kinetic weight wave; line 2 uses spring Word Roll (k=420, c=26)."
                className="space-y-0.5"
              >
                <KineticHeading
                  as="span"
                  text="I build production"
                  className="hero-display block text-[var(--ink)]"
                />
                <WordRoll
                  words={HERO_ROLL_WORDS}
                  onIndexChange={setRollIndex}
                  className="hero-display block leading-[1.06] text-[var(--ink-2)]"
                />
              </h1>
            </div>

            <p
              data-x="Intro"
              data-x-font="true"
              data-note="Resume-backed stack, scale, and leadership summary constrained to 42ch."
              className="lead max-w-[42ch]"
            >
              Over 7 years with TypeScript, React, Next.js, React Flow, Node.js, NestJS,
              PostgreSQL, and Kubernetes. I shipped xyflow workflow editors and AI tools for
              ImagineArt, multi-tenant POS backends for Hashmato, and led 7 engineers at iGOT.ai.
            </p>

            {/* Primary & Secondary Actions */}
            <div
              style={{ "--d": "300ms" } as React.CSSProperties}
              className="hero-chunk flex flex-wrap items-center gap-3 pt-1"
            >
              <PillButton
                href="/start-project"
                variant="primary"
                data-x="Button"
                data-note="44px pill with 32px arrow disc and 0.97 press scale."
              >
                Start a project
              </PillButton>

              <PillButton href="/work" variant="secondary" data-x="Button">
                See the work
              </PillButton>

              <a
                href={profile.resume}
                target="_blank"
                rel="noopener noreferrer"
                className="link pressable ms-1 min-h-[44px] px-1 font-mono text-xs text-[var(--steel)] underline decoration-[var(--line)] underline-offset-4 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-[var(--accent)]"
              >
                Resume PDF <ArrowUpRightIcon size={12} />
                <span className="sr-only"> (opens in new tab)</span>
              </a>
            </div>
          </div>

          {/* Right Column: Full-Area Unboxed 5-Node React Flow Canvas */}
          <div
            style={{ "--d": "200ms" } as React.CSSProperties}
            className="hero-chunk min-w-0 lg:col-span-7 lg:-mr-6"
          >
            <HeroFiveNodeCanvas activeIndex={rollIndex} onSelectIndex={setRollIndex} />
          </div>
        </div>
      </div>

      {/* Bottom Real-Proof Metric Ledger + Invisible Ink H */}
      <div
        style={{ "--d": "300ms" } as React.CSSProperties}
        className="shell hero-chunk relative z-10"
      >
        <div className="flex flex-wrap items-end justify-between gap-6 border-t border-[var(--line)] pt-5">
          <dl className="grid grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4 sm:gap-x-10">
            {HERO_METRICS.map((item) => (
              <div
                key={item.label}
                className="group space-y-0.5 transition-colors duration-200"
              >
                <dt className="font-mono text-[10.5px] tracking-wide text-[var(--steel)] uppercase transition-colors duration-200 group-hover:text-[var(--ink)]">
                  {item.label}
                </dt>
                <dd className="font-display text-xl font-semibold tracking-tight text-[var(--ink)] tabular-nums sm:text-2xl">
                  {item.value}
                </dd>
              </div>
            ))}
          </dl>

          <div className="flex items-center gap-3">
            <span className="hidden items-center gap-1.5 font-mono text-[10.5px] text-[var(--steel)] md:inline-flex">
              <span>Scroll to build</span>
              <ArrowDownIcon size={11} />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
