"use client";

import React, { useState } from "react";
import type { NoteSlug } from "@/data/notes";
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
  const { filename, code } = SNIPPETS[slug];

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      playSound("found");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="overflow-hidden rounded-[var(--radius-media)] border border-[var(--line)] bg-[#121214] text-[#f1f1ee]">
      <div className="flex items-center justify-between border-b border-[#f1f1ee]/15 px-4 py-2.5 font-mono text-xs">
        <span className="text-[#ff6b6b]">{filename}</span>
        <button
          type="button"
          onClick={copyCode}
          className="pressable rounded-full border border-[#f1f1ee]/20 px-3 py-1 text-[11px] text-[#f1f1ee] hover:border-[#ff6b6b]"
        >
          {copied ? "Copied ✓" : "Copy"}
        </button>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-xs leading-relaxed text-[#f1f1ee]/90">
        <code>{code}</code>
      </pre>
    </div>
  );
}
