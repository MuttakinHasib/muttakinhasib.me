"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { playSound } from "@/lib/sound";

interface StackLayer {
  id: string;
  index: string;
  name: string;
  stack: string;
  proof: string;
  accent: string;
  baseZ: number;
  expandedZ: number;
}

const LAYERS: StackLayer[] = [
  {
    id: "ui",
    index: "01",
    name: "Canvas and UI",
    stack: "React, Next.js, xyflow, Konva",
    proof: "120 fps pan and zoom, 45 node types",
    accent: "#ff3e3e",
    baseZ: 96,
    expandedZ: 132,
  },
  {
    id: "ai",
    index: "02",
    name: "AI and Real-Time",
    stack: "SSE timelines, WebSockets, RAG",
    proof: "4 real-time channels, 6-stage agent pipelines",
    accent: "#8b6cf6",
    baseZ: 48,
    expandedZ: 68,
  },
  {
    id: "api",
    index: "03",
    name: "Backend Services",
    stack: "Node.js, NestJS, BullMQ, Stripe",
    proof: "4 payment adapters, HMAC webhooks",
    accent: "#e89a3c",
    baseZ: 0,
    expandedZ: 4,
  },
  {
    id: "data",
    index: "04",
    name: "Data and Cloud",
    stack: "PostgreSQL, Redis, Kubernetes",
    proof: "30+ tenant modules, 1 query per page",
    accent: "#3fbf7f",
    baseZ: -48,
    expandedZ: -60,
  },
];

/**
 * Variant 02: Interactive 3D Exploded Full-Stack Glass Layers.
 * Sculptural single-object centerpiece floating in open space.
 */
export function HeroVariantStack3D() {
  const { prefersReducedMotion } = usePortfolio();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const rigRef = useRef<HTMLDivElement | null>(null);
  const [activeLayer, setActiveLayer] = useState<string>("ui");
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (prefersReducedMotion) return;
    const fine = window.matchMedia?.("(hover: hover) and (pointer: fine)")?.matches;
    if (!fine) return;

    const stage = stageRef.current;
    const rig = rigRef.current;
    if (!stage || !rig) return;

    let rafId = 0;
    let rx = 56;
    let rz = -36;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = stage.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      rx = 56 - ny * 14;
      rz = -36 + nx * 18;
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rig.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateZ(${rz.toFixed(1)}deg)`;
          rafId = 0;
        });
      }
    };

    const onLeave = () => {
      rig.style.transform = "rotateX(56deg) rotateZ(-36deg)";
    };

    stage.addEventListener("pointermove", onMove, { passive: true });
    stage.addEventListener("pointerleave", onLeave, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerleave", onLeave);
    };
  }, [prefersReducedMotion]);

  const current = LAYERS.find((l) => l.id === activeLayer) ?? LAYERS[0];

  return (
    <div
      ref={stageRef}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className="relative flex min-h-[380px] w-full flex-col items-center justify-center gap-6 lg:min-h-[480px]"
    >
      {/* 3D Isometric Architectural Stack */}
      <div
        className="relative flex h-[280px] w-full items-center justify-center sm:h-[310px]"
        style={{ perspective: "1100px" }}
      >
        <div
          ref={rigRef}
          className="relative h-[180px] w-[220px] transition-transform duration-300 ease-out sm:h-[200px] sm:w-[250px]"
          style={{
            transformStyle: "preserve-3d",
            transform: "rotateX(56deg) rotateZ(-36deg)",
          }}
        >
          {LAYERS.map((layer) => {
            const isSelected = layer.id === activeLayer;
            const z = hovered || isSelected ? layer.expandedZ : layer.baseZ;
            const isBase = layer.id === "data";

            return (
              <button
                key={layer.id}
                type="button"
                onClick={() => {
                  setActiveLayer(layer.id);
                  playSound("tick");
                }}
                onMouseEnter={() => setActiveLayer(layer.id)}
                aria-label={`${layer.name}: ${layer.stack}`}
                style={{
                  transform: `translateZ(${z}px)`,
                  borderColor: isSelected ? layer.accent : undefined,
                }}
                className={`absolute inset-0 cursor-pointer rounded-[16px] border p-4 text-left transition-[transform,border-color,background-color,box-shadow] duration-300 ease-out ${
                  isBase
                    ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)] shadow-[0_24px_48px_-14px_rgba(18,18,20,0.45)]"
                    : "border-[var(--line)] bg-[var(--paper)]/92 text-[var(--ink)] shadow-[0_14px_30px_-14px_rgba(18,18,20,0.18)] backdrop-blur-md"
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span style={{ color: layer.accent }}>{layer.index}</span>
                  <span className="opacity-60">{layer.name}</span>
                </div>

                {/* Subtle schematic motif on each plane */}
                <div className="mt-4 grid grid-cols-3 gap-1.5 opacity-65">
                  <span
                    className="h-2 rounded-full"
                    style={{ backgroundColor: layer.accent, opacity: isSelected ? 0.9 : 0.4 }}
                  />
                  <span className="col-span-2 h-2 rounded-full bg-current opacity-15" />
                  <span className="col-span-2 h-2 rounded-full bg-current opacity-10" />
                  <span className="h-2 rounded-full bg-current opacity-20" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Crisp Layer Spec Readout below the 3D sculpture */}
      <div className="w-full max-w-[380px] rounded-[12px] border border-[var(--line)] bg-[var(--paper)]/90 px-4 py-3 backdrop-blur-sm">
        <div className="flex items-center justify-between font-mono text-[10px] text-[var(--steel)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: current.accent }}
            />
            LAYER {current.index} · {current.name.toUpperCase()}
          </span>
          <span>Hover or click layer</span>
        </div>
        <div className="mt-1.5 font-display text-base font-semibold text-[var(--ink)]">
          {current.stack}
        </div>
        <div className="mt-0.5 font-mono text-[11px] text-[var(--ink-2)]">{current.proof}</div>
      </div>
    </div>
  );
}
