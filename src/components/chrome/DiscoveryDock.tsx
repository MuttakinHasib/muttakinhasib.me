"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { Magnetic } from "@/components/motion/Magnetic";
import { CheckIcon, CloseIcon } from "@/components/ui/Icons";
import { discoveries } from "@/data/discoveries";

export function DiscoveryDock() {
  const { foundIds, lastDiscovery } = usePortfolio();
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const closeAndRestore = () => {
    setOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!open) return;
    closeBtnRef.current?.focus();
    const onPointerDown = (e: PointerEvent) => {
      if (wrapRef.current && e.target instanceof Node && !wrapRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setOpen(false);
        triggerRef.current?.focus();
      }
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
    <div
      ref={wrapRef}
      className="menu-chrome-fade pointer-events-none fixed end-[max(1rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-[98] flex flex-col items-end gap-2"
    >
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
        id="discovery-popover"
        role="region"
        aria-label="Site discoveries checklist"
        aria-hidden={!open}
        inert={!open}
        style={{ transformOrigin: "bottom right" }}
        className={`w-[min(92vw,340px)] rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper)] p-4 text-[var(--ink)] transition-[opacity,transform,visibility] ease-[var(--ease-lens)] motion-reduce:transition-opacity ${
          open
            ? "pointer-events-auto visible scale-100 opacity-100 duration-200"
            : "pointer-events-none invisible scale-95 opacity-0 duration-150"
        }`}
      >
        <div className="mb-3 flex items-center justify-between border-b border-[var(--line)] pb-2.5">
          <div>
            <div className="font-mono text-xs font-medium text-[var(--ink)]">
              {foundIds.length}/{discoveries.length} found
            </div>
            <div className="font-mono text-[10px] text-[var(--steel)]">
              Explore interactions across chapters
            </div>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={closeAndRestore}
            aria-label="Close discoveries checklist"
            className="pressable inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--line)] font-mono text-xs [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/40 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--paper-2)]"
          >
            <CloseIcon size={12} />
          </button>
        </div>

        <ul className="max-h-[min(300px,45dvh)] space-y-2 overflow-y-auto overscroll-contain pe-1">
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
                  className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                    done
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--line)] text-transparent"
                  }`}
                >
                  <CheckIcon size={10} />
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
      <Magnetic strength={0.18} className="pointer-events-auto">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="discovery-popover"
          data-x="Discoveries"
          className="hud-pill pressable inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[var(--line)] bg-[var(--paper)]/92 px-3.5 py-2 font-mono text-[12px] text-[var(--ink)] backdrop-blur-md"
        >
          <span
            aria-hidden="true"
            className={`h-2.5 w-2.5 shrink-0 rounded-full border-2 border-[var(--accent)] ${
              foundIds.length === discoveries.length ? "bg-[var(--accent)]" : ""
            }`}
          />
          <span>
            {foundIds.length}/{discoveries.length} found
          </span>
        </button>
      </Magnetic>
    </div>
  );
}
