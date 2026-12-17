"use client";

import React, { useState } from "react";

const STACK_LAYERS = [
  {
    index: "01",
    title: "Canvas & Interaction",
    detail: "React Flow, Konva, HTML Canvas, ELK.js, zoom-tiered LOD, and 120fps pointer physics.",
  },
  {
    index: "02",
    title: "AI & Streaming",
    detail: "Multi-agent RAG pipelines, SSE live timelines, CrewAI, Monaco + xterm.js browser IDEs.",
  },
  {
    index: "03",
    title: "Multi-Tenant Backends",
    detail: "NestJS, FastAPI, database-per-tenant PostgreSQL, batched overrides, Redis Lua, BullMQ.",
  },
  {
    index: "04",
    title: "Cloud & Delivery",
    detail: "Multi-stage Docker, Kubernetes, Helm, helmfile, SOPS, Traefik, and GitHub Actions.",
  },
];

export function ArchitectureStackSection() {
  const [activeLayer, setActiveLayer] = useState(0);

  return (
    <section data-chapter="The stack" className="border-t border-[var(--line)] py-20 md:py-28">
      <div className="shell">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="label mb-3 text-[var(--steel)]">The stack</div>
            <h2 className="display-2 max-w-[18ch] text-[var(--ink)]">Four layers, one owner.</h2>
          </div>
          <span className="measure text-[var(--steel)]">Select a layer to inspect</span>
        </div>

        <div className="grid items-center gap-10 lg:grid-cols-12">
          {/* Isometric 4-layer SVG stack */}
          <div className="flex justify-center lg:col-span-6">
            <svg
              viewBox="0 0 520 420"
              className="h-auto w-full max-w-[460px]"
              aria-label="Four-layer engineering architecture stack"
            >
              {[3, 2, 1, 0].map((layerIdx) => {
                const isSelected = activeLayer === layerIdx;
                const yBase = 85 + layerIdx * 72 - (isSelected ? 10 : 0);
                return (
                  <g
                    key={layerIdx}
                    role="button"
                    tabIndex={0}
                    aria-label={`Select layer ${STACK_LAYERS[layerIdx].title}`}
                    onClick={() => setActiveLayer(layerIdx)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveLayer(layerIdx);
                      }
                    }}
                    style={{
                      cursor: "pointer",
                      transition: "transform 280ms var(--ease-lens)",
                    }}
                  >
                    <polygon
                      points={`260,${yBase} 450,${yBase + 62} 260,${yBase + 124} 70,${
                        yBase + 62
                      }`}
                      fill={isSelected ? "var(--ink)" : "var(--paper-2)"}
                      stroke={isSelected ? "var(--accent)" : "var(--line)"}
                      strokeWidth={isSelected ? 2 : 1.5}
                    />
                    <text
                      x="260"
                      y={yBase + 68}
                      textAnchor="middle"
                      fill={isSelected ? "var(--paper)" : "var(--ink)"}
                      fontSize="13"
                      fontWeight="600"
                      fontFamily="var(--font-ibm-plex-mono), monospace"
                    >
                      {STACK_LAYERS[layerIdx].index} · {STACK_LAYERS[layerIdx].title}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Layer specs */}
          <div className="space-y-3 lg:col-span-6">
            {STACK_LAYERS.map((layer, idx) => {
              const selected = idx === activeLayer;
              return (
                <button
                  key={layer.index}
                  type="button"
                  onClick={() => setActiveLayer(idx)}
                  className={`pressable block w-full rounded-[var(--radius-media)] border p-5 text-left transition-colors ${
                    selected
                      ? "border-[var(--accent)] bg-[var(--paper-2)]"
                      : "border-[var(--line)] bg-transparent hover:border-[var(--ink)]/35"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-xl font-medium text-[var(--ink)]">
                      {layer.title}
                    </span>
                    <span className="measure text-[var(--accent)]">{layer.index}</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--ink-2)]">{layer.detail}</p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
