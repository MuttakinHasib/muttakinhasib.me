"use client";

import React, { useState } from "react";
import type { NoteSlug } from "@/data/notes";
import { CheckIcon } from "@/components/ui/Icons";

export function NoteDiagram({
  slug,
  expanded = false,
}: {
  slug: NoteSlug;
  expanded?: boolean;
}) {
  const [hz, setHz] = useState<60 | 120>(120);
  const [batched, setBatched] = useState(true);
  const [timelineMode, setTimelineMode] = useState<"timeline" | "spinner">("timeline");

  return (
    <div
      data-no-lens="true"
      onClick={(e) => e.stopPropagation()}
      className={`flex h-full w-full flex-col justify-between bg-[var(--paper-2)]/70 p-4 text-[var(--ink)] select-none ${
        expanded ? "min-h-[280px] rounded-[var(--radius-media)] border border-[var(--line)] p-6" : ""
      }`}
    >
      {slug === "8-3ms-frame-budget" && (
        <>
          <div className="flex items-center justify-between font-mono text-[10px] text-[var(--steel)]">
            <span>FRAME BUDGET</span>
            <div className="inline-flex rounded-full border border-[var(--line)] bg-[var(--paper)] p-0.5">
              {([60, 120] as const).map((val) => (
                  <button
                  key={val}
                  type="button"
                  aria-pressed={hz === val}
                  onClick={(e) => {
                    e.preventDefault();
                    setHz(val);
                  }}
                  className={`pressable cursor-pointer rounded-full px-2 py-0.5 transition-colors ${
                    hz === val
                      ? "bg-[var(--ink)] text-[var(--paper)]"
                      : "text-[var(--steel)] hover:text-[var(--ink)]"
                  }`}
                >
                  {val}Hz
                </button>
              ))}
            </div>
          </div>

          <div className="my-auto space-y-2.5 py-3">
            <div className="flex items-baseline justify-between">
              <span className="font-display text-2xl font-semibold tabular-nums">
                {hz === 120 ? "8.3 ms" : "16.6 ms"}
              </span>
              <span className="font-mono text-[10px] text-[var(--accent-deep)]">6 LOD buckets</span>
            </div>
            <div className="grid grid-cols-6 gap-1">
              {[1, 2, 3, 4, 5, 6].map((tier) => (
                <div
                  key={tier}
                  className={`rounded-[4px] border p-1.5 text-center font-mono text-[9px] transition-[opacity,border-color,background-color] duration-200 ${
                    tier <= (hz === 120 ? 6 : 4)
                      ? "border-[var(--ink)] bg-[var(--paper)]"
                      : "border-[var(--line)] opacity-50"
                  }`}
                >
                  T{tier}
                </div>
              ))}
            </div>
          </div>

          <div className="font-mono text-[10px] text-[var(--steel)]">
            ~20% faster render · p95 9.3ms cached
          </div>
        </>
      )}

      {slug === "n-plus-1-pricing-query" && (
        <>
          <div className="flex items-center justify-between font-mono text-[10px] text-[var(--steel)]">
            <span>POSTGRES WATERFALL</span>
              <button
              type="button"
              aria-pressed={batched}
              onClick={(e) => {
                e.preventDefault();
                setBatched((v) => !v);
              }}
              className="pressable cursor-pointer rounded-full border border-[var(--line)] bg-[var(--paper)] px-2.5 py-0.5 text-[var(--ink)] hover:border-[var(--ink)]/45"
            >
              {batched ? "Batched (1)" : "N+1 (24)"}
            </button>
          </div>

          <div className="my-auto space-y-1.5 py-3">
            {batched ? (
              <div className="rounded-[6px] border border-[var(--accent)] bg-[var(--paper)] p-2.5 font-mono text-[10px]">
                <div className="text-[var(--accent-deep)]">1 QUERY / PAGE</div>
                <div className="mt-1 h-2 w-full rounded bg-[var(--accent)]" />
              </div>
            ) : (
              <div className="space-y-1 rounded-[6px] border border-[var(--line)] bg-[var(--paper)] p-2">
                {Array.from({ length: 6 }, (_, i) => (
                  <div
                    key={i}
                    style={{ marginLeft: `${i * 8}%`, width: "42%" }}
                    className="h-1.5 rounded bg-[var(--ink)]/65"
                  />
                ))}
              </div>
            )}
          </div>

          <div className="font-mono text-[10px] text-[var(--steel)]">
            Brand × Location × Channel × TZ
          </div>
        </>
      )}

      {slug === "timeline-not-a-spinner" && (
        <>
          <div className="flex items-center justify-between font-mono text-[10px] text-[var(--steel)]">
            <span>AGENT PROGRESS UX</span>
              <button
              type="button"
              aria-pressed={timelineMode === "timeline"}
              onClick={(e) => {
                e.preventDefault();
                setTimelineMode((m) => (m === "timeline" ? "spinner" : "timeline"));
              }}
              className="pressable cursor-pointer rounded-full border border-[var(--line)] bg-[var(--paper)] px-2.5 py-0.5 text-[var(--ink)] hover:border-[var(--ink)]/45"
            >
              {timelineMode === "timeline" ? "SSE Timeline" : "Blank Spinner"}
            </button>
          </div>

          <div className="my-auto py-3">
            {timelineMode === "timeline" ? (
              <div className="space-y-1.5 font-mono text-[10px]">
                {["01 Architect · schema", "02 UI · TodoList.tsx", "03 Bash · next build"].map(
                  (row, i) => (
                    <div
                      key={row}
                      className="flex items-center justify-between rounded border border-[var(--line)] bg-[var(--paper)] px-2 py-1"
                    >
                      <span>{row}</span>
                      <span className="inline-flex items-center text-[var(--accent-deep)]">
                        {i < 2 ? <CheckIcon size={11} /> : "LIVE"}
                      </span>
                    </div>
                  )
                )}
              </div>
            ) : (
              <div className="flex h-[74px] items-center justify-center gap-2 rounded border border-[var(--line)] bg-[var(--paper)] font-mono text-[11px] text-[var(--steel)]">
                <span
                  aria-hidden="true"
                  className="size-3.5 animate-spin motion-reduce:animate-none rounded-full border-2 border-[var(--line)] border-t-[var(--accent)]"
                />
                <span>Loading… (opaque wait)</span>
              </div>
            )}
          </div>

          <div className="font-mono text-[10px] text-[var(--steel)]">
            Ordered agent blocks + live stage
          </div>
        </>
      )}
    </div>
  );
}
