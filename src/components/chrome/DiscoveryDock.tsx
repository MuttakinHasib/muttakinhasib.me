"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { discoveries } from "@/data/discoveries";

export function DiscoveryDock() {
  const { foundIds, lastDiscovery } = usePortfolio();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && e.target instanceof Node && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const recentMeta = lastDiscovery ? discoveries.find((d) => d.id === lastDiscovery) : null;

  return (
    <div ref={wrapRef} className="menu-chrome-fade pointer-events-none fixed right-4 bottom-4 z-[98] flex flex-col items-end gap-2">
      {/* Stable polite live region for newly-found discoveries */}
      <div role="status" aria-live="polite" aria-atomic="true">
        {recentMeta && !open && (
          <div className="rounded-full border border-[var(--accent)] bg-[var(--ink)] px-3 py-1 font-mono text-[11px] text-[var(--paper)]">
            Found: {recentMeta.title}
          </div>
        )}
      </div>

      {/* Origin-aware checklist popover */}
      <div
        role="region"
        aria-label="Site discoveries checklist"
        style={{ transformOrigin: "bottom right" }}
        className={`w-[min(92vw,340px)] rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper)] p-4 text-[var(--ink)] transition-[opacity,transform] duration-200 ease-[var(--ease-lens)] ${
          open
            ? "pointer-events-auto scale-100 opacity-100"
            : "pointer-events-none hidden scale-95 opacity-0"
        }`}
      >
        <div className="mb-3 flex items-center justify-between border-b border-[var(--line)] pb-2.5">
          <div>
            <div className="font-mono text-xs font-medium text-[var(--ink)]">
              {foundIds.length}/{discoveries.length} found
            </div>
            <div className="font-mono text-[10px] text-[var(--steel)]">
              Press &amp; hold anywhere or carry the loupe
            </div>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close discoveries checklist"
            className="pressable inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--line)] font-mono text-xs hover:border-[var(--ink)]/40"
          >
            ×
          </button>
        </div>

        <ul className="max-h-[300px] space-y-2 overflow-y-auto overscroll-contain pe-1">
          {discoveries.map((item) => {
            const done = foundIds.includes(item.id);
            return (
              <li
                key={item.id}
                className={`flex items-start gap-2.5 rounded-[6px] px-2 py-1.5 text-xs ${
                  done ? "bg-[var(--paper-2)] text-[var(--ink)]" : "text-[var(--steel)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border font-mono text-[10px] ${
                    done
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--line)] text-transparent"
                  }`}
                >
                  ✓
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 font-medium">
                    <span>{item.title}</span>
                  </div>
                  <p className="text-[11px] leading-snug opacity-80">{item.hint}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      {/* Trigger pill */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="hud-pill pointer-events-auto pressable inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--paper)]/92 px-3.5 py-2 font-mono text-[12px] text-[var(--ink)] backdrop-blur-md"
      >
        <span
          aria-hidden="true"
          className={`h-2.5 w-2.5 rounded-full border-2 border-[var(--accent)] ${
            foundIds.length === discoveries.length ? "bg-[var(--accent)]" : ""
          }`}
        />
        <span>
          {foundIds.length}/{discoveries.length} found
        </span>
      </button>
    </div>
  );
}
