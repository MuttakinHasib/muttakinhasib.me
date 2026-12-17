"use client";

import React, { useState } from "react";
import { profile } from "@/data/profile";

export function AboutCraftVisual() {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const team = profile.teams[selectedIdx];

  return (
    <div
      data-no-lens="true"
      className="relative rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper-2)]/70 p-6"
    >
      {/* Extending red 3:4 registration crop marks */}
      <span aria-hidden="true" className="pointer-events-none absolute -top-2 left-0 h-2 w-[1px] bg-[var(--accent)]" />
      <span aria-hidden="true" className="pointer-events-none absolute top-0 -left-2 h-[1px] w-2 bg-[var(--accent)]" />
      <span aria-hidden="true" className="pointer-events-none absolute right-0 -bottom-2 h-2 w-[1px] bg-[var(--accent)]" />
      <span aria-hidden="true" className="pointer-events-none absolute -right-2 bottom-0 h-[1px] w-2 bg-[var(--accent)]" />

      <div className="mb-4 flex items-center justify-between font-mono text-[11px] text-[var(--steel)]">
        <span>REMOTE ENGINEERING FOOTPRINT</span>
        <span className="text-[var(--accent)]">DHAKA GMT+6</span>
      </div>

      <div className="grid gap-3 sm:grid-cols-4">
        {profile.teams.map((entry, idx) => (
          <button
            key={entry.place}
            type="button"
            onClick={() => setSelectedIdx(idx)}
            className={`pressable rounded-[8px] border p-3.5 text-left ${
              idx === selectedIdx
                ? "border-[var(--accent)] bg-[var(--paper)]"
                : "border-[var(--line)] bg-[var(--paper)]/50 hover:border-[var(--ink)]/35"
            }`}
          >
            <div className="font-mono text-[10px] text-[var(--accent)]">0{idx + 1}</div>
            <div className="mt-1 font-display text-base font-semibold text-[var(--ink)]">
              {entry.place}
            </div>
            <div className="mt-1 font-mono text-[11px] text-[var(--steel)]">{entry.companies}</div>
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-3 font-mono text-xs text-[var(--steel)]">
        <span>
          Active focus: <strong className="text-[var(--ink)]">{team.place}</strong> ({team.companies})
        </span>
        <span>7+ years · 2018 – present</span>
      </div>
    </div>
  );
}
