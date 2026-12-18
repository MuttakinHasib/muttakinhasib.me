"use client";

import React, { useCallback, useId, useRef, useState } from "react";
import { playSound } from "@/lib/sound";
import { GenFillPlate } from "./imagineart/GenFillPlate";
import { CompositorPlate } from "./imagineart/CompositorPlate";
import { CreativeAnalyzerPlate } from "./imagineart/CreativeAnalyzerPlate";
import { CombineAvPlate } from "./imagineart/CombineAvPlate";
import { HandNudge } from "@/components/ui/HandNudge";
import { BrowserBar } from "@/components/ui/BrowserBar";

type PlateId = "genfill" | "compositor" | "analyzer" | "combine";

interface PlateMeta {
  id: PlateId;
  num: string;
  label: string;
  title: string;
  caption: string;
}

const PLATES: PlateMeta[] = [
  {
    id: "genfill",
    num: "01",
    label: "Generative Fill",
    title: "Generative Fill: In-Place Inpaint & Outpaint Editor",
    caption:
      "Paint masks directly on the canvas with brush, eraser, and undo history, or switch to Outpaint and drag the frame handles with aspect presets.",
  },
  {
    id: "compositor",
    num: "02",
    label: "Compositor",
    title: "Compositor: Multi-Layer Artboard Editor",
    caption:
      "Drag layers across the artboard with 5px center snap guides, adjust opacity and blend modes, align layers, or toggle Remove Background live.",
  },
  {
    id: "analyzer",
    num: "03",
    label: "Creative Analyzer",
    title: "Creative Analyzer: Brainsuite ACE Score & KPI Gauges",
    caption:
      "Switch between campaign creatives (Red 29, Amber 58, Green 80) to watch the ACE ring, 3-band meter, and six Brainsuite KPI gauges update live.",
  },
  {
    id: "combine",
    num: "04",
    label: "Combine A/V",
    title: "Combine Audio & Video: Tracker Timeline Node",
    caption:
      "Drag or edge-trim video and ElevenLabs audio clips on a 0.1s snap grid, scrub the synced playhead, mute tracks, and re-render stale outputs.",
  },
];

function PlateView({ id, compact }: { id: PlateId; compact: boolean }) {
  switch (id) {
    case "genfill":
      return <GenFillPlate compact={compact} />;
    case "compositor":
      return <CompositorPlate compact={compact} />;
    case "analyzer":
      return <CreativeAnalyzerPlate compact={compact} />;
    case "combine":
      return <CombineAvPlate compact={compact} />;
  }
}

export function GenerativeFillShowcase({
  mode = "compact",
}: {
  mode?: "compact" | "expanded";
}) {
  const [activeId, setActiveId] = useState<PlateId>("genfill");
  const active = PLATES.find((p) => p.id === activeId) ?? PLATES[0];
  const uid = useId();
  const tabRefs = useRef<Partial<Record<PlateId, HTMLButtonElement | null>>>({});

  const selectPlate = useCallback((id: PlateId, focusTab = false) => {
    playSound("tick");
    setActiveId(id);
    if (focusTab) {
      requestAnimationFrame(() => tabRefs.current[id]?.focus());
    }
  }, []);

  return (
    <div data-no-lens="true" className="relative space-y-4 [.frame-bleed_&]:space-y-0">
      {/* Metic-exact Edge-to-Edge Browser Frame (zero inner padding, vector-sharp code) */}
      <div
        data-x="Cover"
        data-note="Interactive Retina-sharp reconstruction of the shipped ImagineArt Flow tools."
        className="overflow-hidden rounded-[12px] border border-[var(--line)] bg-[var(--paper-2)]"
      >
        {mode === "expanded" && (
          <BrowserBar label="imagine.art" href="https://www.imagine.art" />
        )}

        <div
          role="tabpanel"
          id={`${uid}-panel-${activeId}`}
          aria-labelledby={`${uid}-tab-${activeId}`}
        >
          <PlateView id={activeId} compact={mode === "compact"} />
        </div>
      </div>

      {mode === "compact" && (
        <HandNudge label="Try all four" arrow="left" className="right-5 bottom-[11px] !hidden lg:!flex" />
      )}

      {/* Outside Frame on Warm Paper Canvas: Switcher Pills (compact) or Caption + Pills (expanded) */}
      <div
        className={
          mode === "compact"
            ? "flex items-center justify-between gap-2 [.frame-bleed_&]:border-t [.frame-bleed_&]:border-[var(--line)] [.frame-bleed_&]:bg-[color-mix(in_srgb,var(--paper)_80%,transparent)] [.frame-bleed_&]:px-3 [.frame-bleed_&]:py-2.5"
            : "flex flex-col gap-3 pt-1 lg:flex-row lg:items-start lg:justify-between"
        }
      >
        {mode === "expanded" && (
          <div className="min-w-0">
            <p className="text-[14px] font-medium tracking-[-0.015em] text-[var(--ink)]">
              <span className="mr-2 font-mono text-[11px] text-[var(--accent-deep)]">
                {active.num}
              </span>
              {active.title}
            </p>
            <p className="mt-1 max-w-[62ch] text-[13px] leading-[1.55] text-[var(--ink-2)]">
              {active.caption}
            </p>
          </div>
        )}

        <div className={mode === "compact" ? "min-w-0" : "relative shrink-0"}>
          <div
            role="tablist"
            aria-label="ImagineArt creative studio tools"
            onKeyDown={(e) => {
              const idx = PLATES.findIndex((p) => p.id === activeId);
              if (e.key === "ArrowRight") {
                e.preventDefault();
                selectPlate(PLATES[(idx + 1) % PLATES.length].id, true);
              } else if (e.key === "ArrowLeft") {
                e.preventDefault();
                selectPlate(PLATES[(idx - 1 + PLATES.length) % PLATES.length].id, true);
              } else if (e.key === "Home") {
                e.preventDefault();
                selectPlate(PLATES[0].id, true);
              } else if (e.key === "End") {
                e.preventDefault();
                selectPlate(PLATES[PLATES.length - 1].id, true);
              }
            }}
            className={`flex items-center gap-1.5 ${
              mode === "compact"
                ? "min-w-0 flex-nowrap touch-pan-x overflow-x-auto overscroll-x-contain [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                : "flex-wrap"
            }`}
          >
            {PLATES.map((plate) => {
              const isActive = plate.id === activeId;
              return (
                <button
                  key={plate.id}
                  ref={(el) => {
                    tabRefs.current[plate.id] = el;
                  }}
                  id={`${uid}-tab-${plate.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls={`${uid}-panel-${plate.id}`}
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => selectPlate(plate.id)}
                  className={`tab-pill cursor-pointer whitespace-nowrap rounded-full border px-2.5 py-1 font-mono text-[11px] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:active:scale-100 ${
                    isActive
                      ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                      : "border-[var(--line)] bg-transparent text-[var(--ink-2)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/50 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--paper)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--ink)]"
                  }`}
                >
                  {plate.num} {plate.label}
                </button>
              );
            })}
          </div>

          {mode === "expanded" && (
            <HandNudge
              label="Try all four tools"
              arrow="up-left"
              className="top-[calc(100%+10px)] right-4 !hidden lg:!flex"
            />
          )}
        </div>
      </div>
    </div>
  );
}
