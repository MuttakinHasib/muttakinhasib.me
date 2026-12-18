"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { capabilities, type CapabilitySlug } from "@/data/capabilities";
import { CapabilitySketch } from "@/components/showcases/CapabilitySketch";
import { PillButton } from "@/components/ui/PillButton";
import { PlusIcon } from "@/components/ui/Icons";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { cn } from "@/lib/cn";

const HOVER_INTENT_MS = 60;

export function CapabilitiesFanSection() {
  const [activeSlug, setActiveSlug] = useState<CapabilitySlug>("01-node-canvas");
  const [mobileOpenSlug, setMobileOpenSlug] = useState<CapabilitySlug | null>("01-node-canvas");
  const [isDesktop, setIsDesktop] = useState(true);
  const hoverTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const mq = window.matchMedia?.("(min-width: 768px)");
    if (!mq) return;
    const sync = () => setIsDesktop(mq.matches);
    sync();
    mq.addEventListener?.("change", sync);
    return () => mq.removeEventListener?.("change", sync);
  }, []);

  const clearHoverIntent = useCallback(() => {
    if (hoverTimerRef.current !== null) {
      window.clearTimeout(hoverTimerRef.current);
      hoverTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearHoverIntent, [clearHoverIntent]);

  const scheduleHoverSelect = useCallback(
    (slug: CapabilitySlug) => {
      clearHoverIntent();
      hoverTimerRef.current = window.setTimeout(() => {
        hoverTimerRef.current = null;
        setActiveSlug(slug);
      }, HOVER_INTENT_MS);
    },
    [clearHoverIntent]
  );

  const selectDesktopImmediate = useCallback(
    (slug: CapabilitySlug) => {
      clearHoverIntent();
      setActiveSlug(slug);
    },
    [clearHoverIntent]
  );

  const toggleMobileAccordion = useCallback((slug: CapabilitySlug) => {
    setMobileOpenSlug((prev) => (prev === slug ? null : slug));
  }, []);

  return (
    <section data-chapter="Capabilities" className="border-t border-[var(--line)] py-24 md:py-40">
      <div className="shell space-y-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <div className="label mb-4 text-[var(--steel)]">Capabilities</div>
            <KineticHeading
              as="h2"
              text="Everything a complex product needs. From one engineer."
              data-x="Heading"
              data-x-font="true"
              className="display-2 max-w-[18ch] text-[var(--ink)]"
            />
          </div>
          <p className="measure text-[var(--steel)]">The fan gives way where you point.</p>
        </div>

        {/* Desktop 8-panel horizontal accordion fan — fixed-width inner sheets prevent text reflow */}
        <ScrollReveal
          variant="up"
          className="hidden gap-2 md:flex md:h-[36rem]"
        >
          {capabilities.map((cap) => {
            const isActive = cap.slug === activeSlug;
            return (
              <div
                key={cap.slug}
                data-x={cap.title}
                onPointerEnter={(e) => {
                  if (e.pointerType === "mouse") scheduleHoverSelect(cap.slug);
                }}
                onPointerLeave={clearHoverIntent}
                className={cn(
                  "relative min-w-0 basis-0 overflow-hidden rounded-[var(--radius-media)] border [contain:layout_style_paint] transition-[flex-grow,background-color,border-color] duration-400 ease-[var(--ease-drawer)] motion-reduce:transition-none",
                  {
                    "flex-[4.6_1_0%] border-[var(--ink)]/22 bg-[var(--paper-2)]": isActive,
                    "flex-[0.82_1_0%] border-[var(--line)] bg-[var(--paper-2)]/55 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/20 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--paper-2)]/80":
                      !isActive,
                  }
                )}
              >
                {/* Collapsed Spine Layer (exits fast, enters cleanly after sheet clears) */}
                <button
                  type="button"
                  aria-expanded={isActive}
                  aria-label={`Inspect ${cap.title}`}
                  tabIndex={isActive ? -1 : 0}
                  onClick={() => selectDesktopImmediate(cap.slug)}
                  className={cn(
                    "absolute inset-0 flex h-full w-full cursor-pointer flex-col items-start justify-between p-5 text-start transition-opacity ease-[var(--ease-lens)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--accent-deep)] motion-reduce:transition-none",
                    {
                      "pointer-events-none opacity-0 duration-150 delay-0": isActive,
                      "opacity-80 duration-220 delay-100 [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-100":
                        !isActive,
                    }
                  )}
                >
                  <span className="measure font-medium text-[var(--steel)]">{cap.index}</span>
                  <span
                    style={{ writingMode: "vertical-rl" }}
                    className="rotate-180 font-display text-[1.05rem] font-medium tracking-[-0.015em] whitespace-nowrap text-[var(--ink)]"
                  >
                    {cap.title}
                  </span>
                </button>

                {/* Expanded Sheet Layer — GPU-cached layer so blade expand/shrink only clips, never repaints */}
                <div
                  aria-hidden={!isActive}
                  inert={!isActive}
                  className={cn(
                    "transform-gpu absolute inset-y-0 start-0 flex w-[23.5rem] flex-col justify-between p-6 [contain:layout_style_paint] transition-[opacity,transform] ease-[var(--ease-drawer)] motion-reduce:translate-x-0 motion-reduce:transition-opacity lg:w-[27rem] xl:w-[29.5rem] 2xl:w-[33.5rem]",
                    {
                      "translate-x-0 opacity-100 duration-280 delay-100": isActive,
                      "pointer-events-none -translate-x-1.5 opacity-0 duration-140 delay-0":
                        !isActive,
                    }
                  )}
                >
                  {/* Top row: index + proof metric */}
                  <div className="flex items-center justify-between gap-2">
                    <span className="measure font-medium text-[var(--accent-deep)]">{cap.index}</span>
                    <span className="measure text-[var(--steel)]">{cap.proofMetric}</span>
                  </div>

                  {/* Metic-exact graph-paper .service-sheet with live GSAP DrawSVG Sketch */}
                  <div className="service-sheet my-4 h-[13.5rem] px-10 py-6">
                    <span className="service-sheet-label measure text-[var(--steel)]">
                      Sketch {cap.index}
                    </span>
                    <CapabilitySketch
                      slug={cap.slug}
                      active={isActive && isDesktop}
                      className="max-h-full max-w-[240px]"
                    />
                    <span className="service-sheet-scale measure text-[var(--steel)]">1 : 1</span>
                  </div>

                  {/* Title, concise editorial description & CTA */}
                  <div className="space-y-4">
                    <div>
                      <h3 className="display-3 text-[var(--ink)]">{cap.title}</h3>
                      <p className="mt-2 max-w-[42ch] text-sm leading-relaxed text-[var(--ink-2)]">
                        {cap.detail}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-1">
                      <div className="flex min-w-0 flex-wrap gap-1.5">
                        {cap.stack.slice(0, 3).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-full border border-[var(--line)] bg-[var(--paper)] px-2.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-[var(--ink-2)]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div className="shrink-0">
                        <PillButton
                          href={`/capabilities/${cap.slug}`}
                          variant="primary"
                          magnetic={false}
                          data-x="Button"
                        >
                          Take a closer look
                        </PillButton>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </ScrollReveal>

        {/* Mobile clean vertical accordion with height + opacity choreography */}
        <div className="space-y-2.5 md:hidden">
          {capabilities.map((cap) => {
            const isOpen = cap.slug === mobileOpenSlug;
            return (
              <div
                key={cap.slug}
                className={cn(
                  "rounded-[var(--radius-media)] border px-4 py-3 transition-colors duration-200 ease-[var(--ease-lens)]",
                  {
                    "border-[var(--ink)]/20 bg-[var(--paper-2)]": isOpen,
                    "border-[var(--line)] bg-[var(--paper-2)]/70": !isOpen,
                  }
                )}
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => toggleMobileAccordion(cap.slug)}
                  className="flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-3 text-left transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent-deep)]"
                >
                  <span className="flex items-baseline gap-3">
                    <span className="measure text-[var(--accent-deep)]">{cap.index}</span>
                    <span className="font-display text-lg font-medium text-[var(--ink)]">
                      {cap.title}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "inline-flex text-[var(--steel)] transition-transform duration-180 ease-[var(--ease-lens)] motion-reduce:transition-none",
                      {
                        "rotate-45 text-[var(--ink)]": isOpen,
                        "rotate-0": !isOpen,
                      }
                    )}
                  >
                    <PlusIcon size={12} />
                  </span>
                </button>

                <div
                  aria-hidden={!isOpen}
                  inert={!isOpen}
                  className={cn(
                    "grid transition-[grid-template-rows] duration-360 ease-[var(--ease-drawer)] motion-reduce:transition-none",
                    {
                      "grid-rows-[1fr]": isOpen,
                      "grid-rows-[0fr]": !isOpen,
                    }
                  )}
                >
                  <div className="min-h-0 overflow-hidden">
                    <div
                      className={cn(
                        "transform-gpu mt-3 space-y-3 border-t border-[var(--line)] pt-3 [contain:layout_style_paint] transition-[opacity,transform] ease-[var(--ease-drawer)] motion-reduce:translate-y-0 motion-reduce:transition-opacity",
                        {
                          "translate-y-0 opacity-100 duration-260 delay-60": isOpen,
                          "-translate-y-1 opacity-0 duration-140 delay-0": !isOpen,
                        }
                      )}
                    >
                      <div className="service-sheet h-[12rem] px-8 py-5">
                        <span className="service-sheet-label measure text-[var(--steel)]">
                          Sketch {cap.index}
                        </span>
                        <CapabilitySketch
                          slug={cap.slug}
                          active={isOpen && !isDesktop}
                          className="max-h-full max-w-[220px]"
                        />
                        <span className="service-sheet-scale measure text-[var(--steel)]">
                          1 : 1
                        </span>
                      </div>
                      <p className="text-sm leading-relaxed text-[var(--ink-2)]">{cap.detail}</p>
                      <Link
                        href={`/capabilities/${cap.slug}`}
                        tabIndex={isOpen ? 0 : -1}
                        className="link pressable inline-flex min-h-[44px] items-center font-mono text-xs text-[var(--ink)] underline underline-offset-4 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent-deep)]"
                      >
                        Take a closer look
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
