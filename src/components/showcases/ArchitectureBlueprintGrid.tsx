"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import type { CaseStudySlug } from "@/data/case-studies";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { KineticHeading } from "@/components/motion/KineticHeading";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

interface BlueprintItem {
  id: string;
  index: string;
  title: string;
  caption: string;
  renderSvg: () => React.ReactNode;
}

const BLUEPRINTS_BY_SLUG: Partial<Record<CaseStudySlug, BlueprintItem[]>> = {
  "app-builder": [
    {
      id: "gpu-promoted-dom",
      index: "01",
      title: "High-Density Canvas + Zoom-Aware LOD",
      caption:
        "Workflows running on a GPU-powered canvas (10k heavy nodes at 120fps) pair ambient cards with promoted DOM editing and 1/z toolbars.",
      renderSvg: () => (
        <>
          <line className="sk-guide" x1="16" y1="75" x2="224" y2="75" data-a="draw" data-t="0" data-d="0.22" data-out="0.72" data-out-o="0.16" />
          <line className="sk-guide" x1="120" y1="16" x2="120" y2="134" data-a="draw" data-t="0.06" data-d="0.22" data-out="0.72" data-out-o="0.16" />
          {/* Ambient GPU layer (stack of 3 cards) */}
          <rect className="sk-line sk-thin" x="22" y="34" width="54" height="36" rx="5" data-a="draw" data-t="0.18" data-d="0.2" />
          <rect className="sk-line sk-thin" x="28" y="42" width="54" height="36" rx="5" data-a="draw" data-t="0.24" data-d="0.2" />
          <rect className="sk-line" x="34" y="50" width="54" height="36" rx="5" data-a="draw" data-t="0.3" data-d="0.22" />
          {/* Transfer arrow */}
          <path className="sk-line sk-thin" d="M 92 68 C 110 68, 114 68, 134 68" data-a="draw" data-t="0.46" data-d="0.18" />
          {/* Promoted DOM card with 1/z toolbar */}
          <rect className="sk-line" x="150" y="28" width="56" height="12" rx="6" data-a="draw" data-t="0.54" data-d="0.16" />
          <rect className="sk-line" x="138" y="48" width="80" height="58" rx="7" data-a="draw" data-t="0.58" data-d="0.24" />
          <line className="sk-line sk-thin" x1="148" y1="68" x2="208" y2="68" data-a="draw" data-t="0.7" data-d="0.14" />
          <line className="sk-line sk-thin" x1="148" y1="84" x2="192" y2="84" data-a="draw" data-t="0.74" data-d="0.14" />
          <circle className="sk-dot" cx="178" cy="34" r="2.8" data-a="pop" data-t="0.78" />
          <circle className="sk-dot" cx="138" cy="77" r="3.4" data-a="pop" data-t="0.82" />
        </>
      ),
    },
    {
      id: "group-slot-planner",
      index: "02",
      title: "Group-Connection Slot Planner",
      caption:
        "Dragging a multi-node batch onto a target validates handle types, skips mismatches, and auto-expands multi-instance slots.",
      renderSvg: () => (
        <>
          <line className="sk-guide" x1="18" y1="75" x2="222" y2="75" data-a="draw" data-t="0" data-d="0.22" data-out="0.74" data-out-o="0.16" />
          {/* Batch Section container */}
          <rect className="sk-line sk-thin" x="20" y="22" width="66" height="106" rx="7" strokeDasharray="3 3" data-a="draw" data-t="0.12" data-d="0.24" />
          <rect className="sk-line" x="30" y="32" width="46" height="22" rx="4" data-a="draw" data-t="0.22" data-d="0.16" />
          <rect className="sk-line" x="30" y="64" width="46" height="22" rx="4" data-a="draw" data-t="0.28" data-d="0.16" />
          <rect className="sk-line" x="30" y="96" width="46" height="22" rx="4" data-a="draw" data-t="0.34" data-d="0.16" />
          {/* Target Node with 3 auto-expanded slots */}
          <rect className="sk-line" x="150" y="34" width="68" height="82" rx="8" data-a="draw" data-t="0.4" data-d="0.24" />
          {/* 3 fan-in Bezier curves */}
          <path className="sk-line sk-thin" d="M 76 43 C 112 43, 114 54, 150 54" data-a="draw" data-t="0.54" data-d="0.18" />
          <path className="sk-line sk-thin" d="M 76 75 C 112 75, 114 75, 150 75" data-a="draw" data-t="0.6" data-d="0.18" />
          <path className="sk-line sk-thin" d="M 76 107 C 112 107, 114 96, 150 96" data-a="draw" data-t="0.66" data-d="0.18" />
          {/* Expanded handle dots */}
          <circle className="sk-dot" cx="150" cy="54" r="3.4" data-a="pop" data-t="0.74" />
          <circle className="sk-dot" cx="150" cy="75" r="3.4" data-a="pop" data-t="0.78" />
          <circle className="sk-dot" cx="150" cy="96" r="3.4" data-a="pop" data-t="0.82" />
        </>
      ),
    },
    {
      id: "zoom-lod-pyramid",
      index: "03",
      title: "Zoom-Aware 3-Tier / 6-Res LOD",
      caption:
        "Nodes re-render only on zoom bucket crossings (Minimal < 0.4, Simple 0.4–0.75, Full ≥ 0.75) while toolbars counter-scale 1/z.",
      renderSvg: () => (
        <>
          <line className="sk-guide" x1="20" y1="118" x2="220" y2="118" data-a="draw" data-t="0" data-d="0.22" data-out="0.74" data-out-o="0.16" />
          {/* Minimal tier */}
          <rect className="sk-line sk-thin" x="26" y="88" width="34" height="30" rx="4" data-a="draw" data-t="0.16" data-d="0.18" />
          {/* Simple tier */}
          <rect className="sk-line sk-thin" x="80" y="64" width="48" height="54" rx="5" data-a="draw" data-t="0.3" data-d="0.2" />
          <line className="sk-line sk-thin" x1="88" y1="80" x2="120" y2="80" data-a="draw" data-t="0.44" data-d="0.12" />
          {/* Full tier */}
          <rect className="sk-line" x="148" y="34" width="66" height="84" rx="7" data-a="draw" data-t="0.46" data-d="0.24" />
          <rect className="sk-line sk-thin" x="158" y="48" width="46" height="32" rx="4" data-a="draw" data-t="0.62" data-d="0.16" />
          <line className="sk-line sk-thin" x1="158" y1="92" x2="204" y2="92" data-a="draw" data-t="0.7" data-d="0.12" />
          <line className="sk-line sk-thin" x1="158" y1="104" x2="188" y2="104" data-a="draw" data-t="0.74" data-d="0.12" />
          {/* Ascending zoom ramp */}
          <path className="sk-accent-line" d="M 32 72 L 104 48 L 180 22" data-a="draw" data-t="0.68" data-d="0.2" />
          <circle className="sk-dot" cx="180" cy="22" r="3.5" data-a="pop" data-t="0.86" />
        </>
      ),
    },
    {
      id: "selection-graph-planner",
      index: "04",
      title: "Selection Graph Planner + Wireless Deps",
      caption:
        "Walks wired edges and wireless bindings across any canvas selection to infer entry inputs and terminal outputs before publishing.",
      renderSvg: () => (
        <>
          <line className="sk-guide" x1="18" y1="75" x2="222" y2="75" data-a="draw" data-t="0" data-d="0.22" data-out="0.74" data-out-o="0.16" />
          {/* Entry input nodes */}
          <rect className="sk-line" x="22" y="30" width="44" height="30" rx="5" data-a="draw" data-t="0.16" data-d="0.18" />
          <rect className="sk-line" x="22" y="90" width="44" height="30" rx="5" data-a="draw" data-t="0.22" data-d="0.18" />
          {/* Internal step */}
          <rect className="sk-line sk-thin" x="98" y="58" width="44" height="34" rx="5" data-a="draw" data-t="0.34" data-d="0.18" />
          {/* Terminal output */}
          <rect className="sk-line" x="174" y="54" width="46" height="42" rx="6" data-a="draw" data-t="0.46" data-d="0.2" />
          {/* Wired + wireless paths */}
          <path className="sk-line sk-thin" d="M 66 45 C 82 45, 82 68, 98 68" data-a="draw" data-t="0.54" data-d="0.16" />
          <path className="sk-line sk-thin" d="M 66 105 C 82 105, 82 82, 98 82" strokeDasharray="3 3" data-a="draw" data-t="0.6" data-d="0.16" />
          <path className="sk-line sk-thin" d="M 142 75 L 174 75" data-a="draw" data-t="0.68" data-d="0.14" />
          {/* Input / Output focal dots */}
          <circle className="sk-dot" cx="44" cy="45" r="3.4" data-a="pop" data-t="0.76" />
          <circle className="sk-dot" cx="44" cy="105" r="3.4" data-a="pop" data-t="0.8" />
          <circle className="sk-dot" cx="197" cy="75" r="4.5" data-a="pop" data-t="0.84" />
        </>
      ),
    },
  ],
  "generative-fill": [
    {
      id: "optimistic-mask-loop",
      index: "01",
      title: "Optimistic Mask-to-Preview Loop",
      caption:
        "Brush strokes commit locally at 0ms while generation runs asynchronously, preserving reusable masks across iterations.",
      renderSvg: () => (
        <>
          <line className="sk-guide" x1="20" y1="75" x2="220" y2="75" data-a="draw" data-t="0" data-d="0.22" data-out="0.72" data-out-o="0.16" />
          <rect className="sk-line" x="26" y="28" width="76" height="94" rx="7" data-a="draw" data-t="0.16" data-d="0.22" />
          <path className="sk-accent-line" d="M 44 58 C 56 44, 76 48, 84 62 C 88 74, 70 84, 54 78 Z" data-a="draw" data-t="0.38" data-d="0.22" />
          <path className="sk-line sk-thin" d="M 106 75 L 134 75" data-a="draw" data-t="0.54" data-d="0.14" />
          <rect className="sk-line" x="138" y="28" width="76" height="94" rx="7" data-a="draw" data-t="0.6" data-d="0.22" />
          <circle className="sk-dot" cx="176" cy="68" r="14" data-a="pop" data-t="0.78" />
        </>
      ),
    },
    {
      id: "compositor-layer-stack",
      index: "02",
      title: "Konva Multi-Layer Artboard",
      caption:
        "Stacked image, extracted text, and shape layers with smart center-snap guides, blend modes, and full undo/redo.",
      renderSvg: () => (
        <>
          <line className="sk-guide" x1="120" y1="16" x2="120" y2="134" data-a="draw" data-t="0" data-d="0.22" data-out="0.72" data-out-o="0.18" />
          <rect className="sk-line sk-thin" x="48" y="34" width="144" height="82" rx="6" data-a="draw" data-t="0.16" data-d="0.22" />
          <rect className="sk-line" x="68" y="46" width="104" height="58" rx="5" data-a="draw" data-t="0.34" data-d="0.22" />
          <rect className="sk-line" x="90" y="58" width="60" height="34" rx="4" data-a="draw" data-t="0.52" data-d="0.2" />
          <circle className="sk-dot" cx="120" cy="75" r="3.6" data-a="pop" data-t="0.76" />
        </>
      ),
    },
    {
      id: "dual-track-timeline",
      index: "03",
      title: "Dual-Track A/V Tracker Timeline",
      caption:
        "Synchronized Video and Audio lanes with scrubbable playhead, clip offset, per-track mute, and rasterized GPU strip.",
      renderSvg: () => (
        <>
          <line className="sk-guide" x1="20" y1="34" x2="220" y2="34" data-a="draw" data-t="0" data-d="0.2" data-out="0.74" data-out-o="0.2" />
          <rect className="sk-line" x="26" y="46" width="164" height="28" rx="5" data-a="draw" data-t="0.2" data-d="0.22" />
          <rect className="sk-line sk-thin" x="58" y="84" width="144" height="28" rx="5" data-a="draw" data-t="0.38" data-d="0.22" />
          <line className="sk-accent-line" x1="112" y1="26" x2="112" y2="124" data-a="draw" data-t="0.58" data-d="0.2" />
          <circle className="sk-dot" cx="112" cy="26" r="4" data-a="pop" data-t="0.78" />
        </>
      ),
    },
    {
      id: "brainsuite-ace-pipeline",
      index: "04",
      title: "Brainsuite ACE & Band Pipeline",
      caption:
        "Computes job-level ACE score, 3-band KPI meters, 5-band prediction scale, and paginated PDF / XLSX / CSV reports.",
      renderSvg: () => (
        <>
          <line className="sk-guide" x1="18" y1="75" x2="222" y2="75" data-a="draw" data-t="0" data-d="0.2" data-out="0.72" data-out-o="0.16" />
          <circle className="sk-line sk-thin" cx="68" cy="75" r="30" data-a="draw" data-t="0.18" data-d="0.24" />
          <path className="sk-accent-line" d="M 68 45 A 30 30 0 1 1 42 90" data-a="draw" data-t="0.4" data-d="0.24" />
          <rect className="sk-line" x="122" y="48" width="90" height="12" rx="6" data-a="draw" data-t="0.54" data-d="0.18" />
          <rect className="sk-line" x="122" y="70" width="90" height="12" rx="6" data-a="draw" data-t="0.62" data-d="0.18" />
          <rect className="sk-line" x="122" y="92" width="90" height="12" rx="6" data-a="draw" data-t="0.7" data-d="0.18" />
          <circle className="sk-dot" cx="192" cy="54" r="3.4" data-a="pop" data-t="0.82" />
        </>
      ),
    },
  ],
  cocoding: [
    {
      id: "multi-channel-ws-ide",
      index: "01",
      title: "Multi-Channel WebSocket Workspace",
      caption:
        "Multiplexes agent chat, file-tree mutations, Monaco patches, and xterm.js stdout over isolated typed channels.",
      renderSvg: () => (
        <>
          <line className="sk-guide" x1="18" y1="75" x2="222" y2="75" data-a="draw" data-t="0" data-d="0.2" data-out="0.74" data-out-o="0.16" />
          <rect className="sk-line" x="22" y="26" width="52" height="98" rx="6" data-a="draw" data-t="0.16" data-d="0.22" />
          <rect className="sk-line" x="84" y="26" width="76" height="62" rx="6" data-a="draw" data-t="0.28" data-d="0.22" />
          <rect className="sk-line sk-thin" x="84" y="96" width="76" height="28" rx="5" data-a="draw" data-t="0.4" data-d="0.18" />
          <rect className="sk-line" x="170" y="26" width="48" height="98" rx="6" data-a="draw" data-t="0.5" data-d="0.22" />
          <path className="sk-accent-line" d="M 74 56 L 84 56 M 160 56 L 170 56" data-a="draw" data-t="0.66" data-d="0.16" />
          <circle className="sk-dot" cx="79" cy="56" r="3" data-a="pop" data-t="0.8" />
          <circle className="sk-dot" cx="165" cy="56" r="3" data-a="pop" data-t="0.84" />
        </>
      ),
    },
    {
      id: "elk-schema-studio",
      index: "02",
      title: "ELK.js Auto-Laid-Out ER Schema",
      caption:
        "Introspects live PostgreSQL foreign keys and computes orthogonal table routing with React Flow + ELK.js.",
      renderSvg: () => (
        <>
          <line className="sk-guide" x1="120" y1="16" x2="120" y2="134" data-a="draw" data-t="0" data-d="0.2" data-out="0.74" data-out-o="0.16" />
          <rect className="sk-line" x="24" y="34" width="66" height="36" rx="5" data-a="draw" data-t="0.18" data-d="0.2" />
          <rect className="sk-line" x="24" y="84" width="66" height="36" rx="5" data-a="draw" data-t="0.28" data-d="0.2" />
          <rect className="sk-line" x="150" y="56" width="66" height="44" rx="6" data-a="draw" data-t="0.4" data-d="0.22" />
          <path className="sk-accent-line" d="M 90 52 H 120 V 72 H 150" data-a="draw" data-t="0.58" data-d="0.2" />
          <path className="sk-line sk-thin" d="M 90 102 H 120 V 84 H 150" data-a="draw" data-t="0.66" data-d="0.2" />
          <circle className="sk-dot" cx="150" cy="72" r="3.4" data-a="pop" data-t="0.82" />
        </>
      ),
    },
  ],
  hashmato: [
    {
      id: "db-per-tenant-router",
      index: "01",
      title: "Database-Per-Tenant Connection Pool",
      caption:
        "Resolves tenant context at request ingress, binding isolated TypeORM pools and BullMQ retry queues without cross-tenant leaks.",
      renderSvg: () => (
        <>
          <line className="sk-guide" x1="18" y1="75" x2="222" y2="75" data-a="draw" data-t="0" data-d="0.2" data-out="0.74" data-out-o="0.16" />
          <rect className="sk-line" x="22" y="54" width="52" height="42" rx="6" data-a="draw" data-t="0.18" data-d="0.2" />
          <rect className="sk-line" x="166" y="24" width="52" height="28" rx="5" data-a="draw" data-t="0.34" data-d="0.18" />
          <rect className="sk-line" x="166" y="61" width="52" height="28" rx="5" data-a="draw" data-t="0.4" data-d="0.18" />
          <rect className="sk-line" x="166" y="98" width="52" height="28" rx="5" data-a="draw" data-t="0.46" data-d="0.18" />
          <path className="sk-line sk-thin" d="M 74 75 C 118 75, 118 38, 166 38" data-a="draw" data-t="0.56" data-d="0.18" />
          <path className="sk-accent-line" d="M 74 75 L 166 75" data-a="draw" data-t="0.62" data-d="0.18" />
          <path className="sk-line sk-thin" d="M 74 75 C 118 75, 118 112, 166 112" data-a="draw" data-t="0.68" data-d="0.18" />
          <circle className="sk-dot" cx="166" cy="75" r="3.6" data-a="pop" data-t="0.82" />
        </>
      ),
    },
    {
      id: "hmac-webhook-idempotency",
      index: "02",
      title: "HMAC Webhook + Redis Lua Idempotency",
      caption:
        "Verifies payment and delivery webhook signatures before atomic Redis Lua deduplication and BullMQ dead-letter recovery.",
      renderSvg: () => (
        <>
          <line className="sk-guide" x1="18" y1="75" x2="222" y2="75" data-a="draw" data-t="0" data-d="0.2" data-out="0.74" data-out-o="0.16" />
          <rect className="sk-line" x="24" y="48" width="50" height="54" rx="6" data-a="draw" data-t="0.18" data-d="0.2" />
          <circle className="sk-line" cx="120" cy="75" r="24" data-a="draw" data-t="0.34" data-d="0.22" />
          <rect className="sk-line" x="168" y="48" width="50" height="54" rx="6" data-a="draw" data-t="0.48" data-d="0.2" />
          <path className="sk-accent-line" d="M 74 75 L 96 75 M 144 75 L 168 75" data-a="draw" data-t="0.64" data-d="0.18" />
          <circle className="sk-dot" cx="120" cy="75" r="4" data-a="pop" data-t="0.82" />
        </>
      ),
    },
  ],
  igot: [
    {
      id: "dag-topological-engine",
      index: "01",
      title: "Cycle-Guarded DAG Execution Engine",
      caption:
        "Validates every edge mutation against cycle detection and recomputes parallel topological layers deterministically.",
      renderSvg: () => (
        <>
          <line className="sk-guide" x1="18" y1="75" x2="222" y2="75" data-a="draw" data-t="0" data-d="0.2" data-out="0.74" data-out-o="0.16" />
          <rect className="sk-line" x="20" y="58" width="42" height="34" rx="5" data-a="draw" data-t="0.16" data-d="0.18" />
          <rect className="sk-line" x="98" y="28" width="44" height="32" rx="5" data-a="draw" data-t="0.28" data-d="0.18" />
          <rect className="sk-line" x="98" y="90" width="44" height="32" rx="5" data-a="draw" data-t="0.34" data-d="0.18" />
          <rect className="sk-line" x="178" y="58" width="42" height="34" rx="5" data-a="draw" data-t="0.44" data-d="0.18" />
          <path className="sk-accent-line" d="M 62 75 C 80 75, 80 44, 98 44 M 142 44 C 160 44, 160 75, 178 75" data-a="draw" data-t="0.58" data-d="0.2" />
          <path className="sk-line sk-thin" d="M 62 75 C 80 75, 80 106, 98 106 M 142 106 C 160 106, 160 75, 178 75" data-a="draw" data-t="0.66" data-d="0.2" />
          <circle className="sk-dot" cx="178" cy="75" r="3.6" data-a="pop" data-t="0.82" />
        </>
      ),
    },
    {
      id: "rag-sse-timeline",
      index: "02",
      title: "6-Stage Multi-Agent RAG Stream",
      caption:
        "Streams retrieval, ranking, synthesis, and citation checkpoints over SSE with optimistic node reconciliation.",
      renderSvg: () => (
        <>
          <line className="sk-guide" x1="20" y1="75" x2="220" y2="75" data-a="draw" data-t="0" data-d="0.2" data-out="0.74" data-out-o="0.16" />
          {[32, 66, 100, 134, 168, 202].map((cx, i) => (
            <React.Fragment key={cx}>
              <circle className="sk-line" cx={cx} cy="75" r="10" data-a="draw" data-t={(0.14 + i * 0.08).toFixed(2)} data-d="0.16" />
              {i < 5 && (
                <line className="sk-accent-line" x1={cx + 10} y1="75" x2={cx + 24} y2="75" data-a="draw" data-t={(0.22 + i * 0.08).toFixed(2)} data-d="0.1" />
              )}
            </React.Fragment>
          ))}
          <circle className="sk-dot" cx="202" cy="75" r="4" data-a="pop" data-t="0.82" />
        </>
      ),
    },
  ],
};

function BlueprintSheet({ item }: { item: BlueprintItem }) {
  const { prefersReducedMotion } = usePortfolio();
  const sheetRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    const sheet = sheetRef.current;
    if (!svg || !sheet) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        svg.querySelectorAll<SVGElement>("[data-out]").forEach((el) => {
          const outO = el.dataset.outO !== undefined ? Number(el.dataset.outO) : 0;
          gsap.set(el, { opacity: outO });
        });
        return;
      }

      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: sheet,
          start: "top 84%",
          once: true,
        },
      });

      svg.querySelectorAll<SVGElement>("[data-a]").forEach((el) => {
        const mode = el.dataset.a;
        const t = Number(el.dataset.t ?? 0);
        const d = el.dataset.d !== undefined ? Number(el.dataset.d) : undefined;

        if (mode === "draw") {
          gsap.set(el, { drawSVG: "0% 0%" });
          tl.to(el, { drawSVG: "0% 100%", duration: d ?? 0.24, ease: "power2.inOut" }, t);
        } else if (mode === "pop") {
          gsap.set(el, { scale: 0, transformOrigin: "50% 50%" });
          tl.to(el, { scale: 1, duration: d ?? 0.1, ease: "back.out(2.6)" }, t);
        }

        if (el.dataset.out !== undefined) {
          const outT = Number(el.dataset.out);
          const outO = el.dataset.outO !== undefined ? Number(el.dataset.outO) : 0;
          tl.to(el, { opacity: outO, duration: 0.14 }, outT);
        }
      });
    }, sheet);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <div ref={sheetRef} className="flex flex-col gap-3">
      <div className="service-sheet relative aspect-[16/10] w-full overflow-hidden rounded-[var(--radius-media)] border border-[var(--line)]">
        <span className="pointer-events-none absolute top-3 left-7 font-mono text-[10px] tracking-[0.06em] text-[var(--steel)]">
          Blueprint {item.index}
        </span>
        <span className="pointer-events-none absolute right-7 bottom-3 font-mono text-[10px] tracking-[0.06em] text-[var(--steel)]">
          1 : 1
        </span>

        <svg
          ref={svgRef}
          viewBox="0 0 240 150"
          fill="none"
          aria-hidden="true"
          className="sketch h-full w-full p-5"
        >
          {item.renderSvg()}
        </svg>
      </div>

      <div className="space-y-1 px-0.5">
        <h3 className="font-display text-lg font-semibold tracking-[-0.015em] text-[var(--ink)]">
          {item.title}
        </h3>
        <p className="text-sm leading-relaxed text-[var(--ink-2)]">{item.caption}</p>
      </div>
    </div>
  );
}

export function ArchitectureBlueprintGrid({ slug }: { slug: CaseStudySlug }) {
  const items = BLUEPRINTS_BY_SLUG[slug];
  if (!items || items.length === 0) return null;

  return (
    <div className="space-y-6">
      <div>
        <div className="mb-2 font-mono text-xs uppercase tracking-[0.12em] text-[var(--steel)]">
          System schematics
        </div>
        <KineticHeading
          as="h2"
          text="Architecture blueprints"
          className="display-2 text-[var(--ink)]"
        />
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        {items.map((item) => (
          <BlueprintSheet key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}
