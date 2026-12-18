"use client";

import React, { useEffect, useRef, useState } from "react";
import type { NoteSlug } from "@/data/notes";
import { CheckIcon } from "@/components/ui/Icons";
import { playSound } from "@/lib/sound";

const SNIPPETS: Record<NoteSlug, { filename: string; code: string }> = {
  "8-3ms-frame-budget": {
    filename: "lodBucket.ts",
    code: `// Re-render media nodes only when zoom crosses a discrete tier
export function getMediaTier(zoom: number): 1 | 2 | 3 | 4 | 5 | 6 {
  if (zoom < 0.35) return 1;
  if (zoom < 0.55) return 2;
  if (zoom < 0.85) return 3;
  if (zoom < 1.2) return 4;
  if (zoom < 1.6) return 5;
  return 6;
}`,
  },
  "n-plus-1-pricing-query": {
    filename: "batchPricing.sql",
    code: `-- Single set-based lookup per page instead of N+1 per item
SELECT item_id, channel, override_price, starts_at, ends_at
FROM price_overrides
WHERE item_id = ANY($1::uuid[])
  AND location_id = $2
  AND (starts_at IS NULL OR now() AT TIME ZONE $3 BETWEEN starts_at AND ends_at);`,
  },
  "timeline-not-a-spinner": {
    filename: "agentTimelineReducer.ts",
    code: `export type StreamEvent =
  | { type: "agent.start"; agent: string; instruction: string }
  | { type: "file.group"; files: string[] }
  | { type: "bash.exec"; command: string; status: "running" | "done" };`,
  },
};

export function CodeSnippetBlock({ slug }: { slug: NoteSlug }) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  const { filename, code } = SNIPPETS[slug];

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      playSound("found");
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        setCopied(false);
        timerRef.current = null;
      }, 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="overflow-hidden rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper-2)] text-[var(--ink)]">
      <div className="flex items-center justify-between border-b border-[var(--line)] px-4 py-2.5 font-mono text-xs">
        <span className="text-[var(--accent-deep)]">{filename}</span>
        <button
          type="button"
          onClick={copyCode}
          className="pressable inline-grid min-h-[32px] cursor-pointer place-items-center rounded-full border border-[var(--line)] bg-[var(--paper)] px-3 py-1 text-[11px] text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent-deep)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent-deep)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-deep)]"
        >
          <span
            aria-hidden={copied}
            className={`col-start-1 row-start-1 transition-opacity duration-150 ease-[var(--ease-lens)] ${
              copied ? "opacity-0" : "opacity-100"
            }`}
          >
            Copy
          </span>
          <span
            aria-hidden={!copied}
            className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-1 transition-opacity duration-150 ease-[var(--ease-lens)] ${
              copied ? "opacity-100" : "opacity-0"
            }`}
          >
            <span>Copied</span>
            <CheckIcon size={11} />
          </span>
        </button>
        <span className="sr-only" role="status" aria-live="polite">
          {copied ? `${filename} copied to clipboard` : ""}
        </span>
      </div>
      <pre
        tabIndex={0}
        className="overflow-x-auto overscroll-contain p-5 font-mono text-xs leading-relaxed text-[var(--ink)] focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[var(--accent-deep)]"
      >
        <code>{code}</code>
      </pre>
    </div>
  );
}
