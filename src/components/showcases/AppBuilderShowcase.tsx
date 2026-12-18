"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ReactFlow,
  ReactFlowProvider,
  Background,
  BackgroundVariant,
  Handle,
  Position,
  BaseEdge,
  NodeToolbar,
  ViewportPortal,
  SelectionMode,
  getBezierPath,
  useReactFlow,
  type Node,
  type Edge,
  type NodeProps,
  type EdgeProps,
  type OnNodesChange,
  type Viewport,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { StudioVaseSvg } from "./StudioVaseSvg";
import { playSound } from "@/lib/sound";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { useModifierWheelZoom } from "@/hooks/useModifierWheelZoom";
import { useCoarsePointer } from "@/hooks/useCoarsePointer";

type PlaygroundMode = "planner" | "group" | "lod" | "presets";
type PortKind = "text" | "image" | "video" | "audio";
type PlanRole = "input" | "output" | "internal" | "excluded" | "idle";
type ZoomTier = "FULL" | "SIMPLE" | "MINIMAL";
type StarterPresetKey = "marketing-ad" | "ecommerce-spin" | "creative-qa";

const PORT_COLOR: Record<PortKind, string> = {
  text: "#60a5fa",
  image: "#f59e0b",
  video: "#34d399",
  audio: "#f472b6",
};

const PLAN_INPUT_COLOR = "#8b5cf6";
const PLAN_OUTPUT_COLOR = "#f59e0b";

interface PortSpec {
  id: string;
  label: string;
  kind: PortKind;
  required?: boolean;
  incompatible?: boolean;
}

type NodeVariant =
  | "prompt"
  | "upload"
  | "brand-kit"
  | "ad-maker"
  | "sfx"
  | "combine-av"
  | "storyboard"
  | "compositor"
  | "gen-fill"
  | "analyzer";

interface RealNodeData extends Record<string, unknown> {
  label: string;
  modelTag?: string;
  variant: NodeVariant;
  subtitle?: string;
  inputs: PortSpec[];
  outputs: PortSpec[];
  selectedForPlan?: boolean;
  planRole?: PlanRole;
  zoomTier?: ZoomTier;
  zoomValue?: number;
  promoted?: boolean;
  dimmed?: boolean;
  inertDimmed?: boolean;
  connectedSlots?: number;
  maxSlots?: number;
  highlightTarget?: boolean;
  onSelect?: (id: string) => void;
}

type ImagineFlowNode = Node<RealNodeData, "realNode">;

function getZoomTier(zoom: number): { tier: ZoomTier; res: string } {
  if (zoom >= 0.75) return { tier: "FULL", res: zoom >= 1.15 ? "4K" : "1024px" };
  if (zoom >= 0.4) return { tier: "SIMPLE", res: "512px" };
  return { tier: "MINIMAL", res: "128px" };
}

/* ── Crisp 1.5px Icons matching @repo/icons ───────────────────────────────── */

function NodeIcon({ variant }: { variant: NodeVariant }) {
  const p = {
    width: 13,
    height: 13,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true,
    className: "shrink-0 text-[#a1a1aa]",
  };

  switch (variant) {
    case "prompt":
    case "brand-kit":
      return (
        <svg {...p}>
          <path d="M3 3.75h10M8 3.75v8.5M5.5 12.25h5" />
        </svg>
      );
    case "upload":
    case "gen-fill":
      return (
        <svg {...p}>
          <rect x="2" y="2.5" width="12" height="11" rx="2" />
          <circle cx="5.75" cy="6" r="1.1" />
          <path d="M3 11.5l3.2-3.2 2.2 2 1.8-1.6L13 11.5" />
        </svg>
      );
    case "storyboard":
      return (
        <svg {...p}>
          <rect x="2" y="2" width="4.8" height="4.8" rx="1" />
          <rect x="9.2" y="2" width="4.8" height="4.8" rx="1" />
          <rect x="2" y="9.2" width="4.8" height="4.8" rx="1" />
          <rect x="9.2" y="9.2" width="4.8" height="4.8" rx="1" />
        </svg>
      );
    case "compositor":
      return (
        <svg {...p}>
          <path d="M8 2.25L13.5 5.5 8 8.75 2.5 5.5 8 2.25Z" />
          <path d="M2.5 8.5L8 11.75 13.5 8.5" />
          <path d="M2.5 11.25L8 14.25 13.5 11.25" />
        </svg>
      );
    case "sfx":
      return (
        <svg {...p}>
          <path d="M2.5 6.5v3M5.5 4v8M8.5 2.5v11M11.5 5v6M14 7v2" />
        </svg>
      );
    case "ad-maker":
    case "combine-av":
      return (
        <svg {...p}>
          <rect x="2" y="3" width="12" height="10" rx="2" />
          <path d="M6.75 6L10.75 8 6.75 10V6Z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "analyzer":
      return (
        <svg {...p}>
          <circle cx="8" cy="8" r="5.5" />
          <path d="M8 8l3-2.5" />
        </svg>
      );
  }
}

/* ── Cubic Bezier Edge (Wired + Dashed Wireless) ──────────────────────────── */

function ImagineEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}: EdgeProps) {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
  });

  const kind = (data?.kind as PortKind | undefined) ?? "image";
  const wireless = Boolean(data?.wireless);
  const active = data?.active !== false;

  return (
    <BaseEdge
      id={id}
      path={edgePath}
      style={{
        stroke: PORT_COLOR[kind],
        strokeWidth: active ? 1.8 : 1.2,
        strokeDasharray: wireless ? "4 4" : undefined,
        opacity: active ? (wireless ? 0.72 : 0.86) : 0.16,
        transition: "opacity 160ms ease-out",
      }}
    />
  );
}

/* ── Real Interactive Node Interiors (matching imagine-one-web JSX) ───────── */

function NodeRunPill({ label = "Run" }: { label?: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#f4f4f5] px-2.5 py-1 text-[10.5px] font-medium text-[#0b0b0d]">
      <span>{label}</span>
      <ArrowRightIcon size={10} />
    </span>
  );
}

function RealNodeInterior({
  data,
  zoomedOut = false,
}: {
  data: RealNodeData;
  zoomedOut?: boolean;
}) {
  // Interactive in-node micro-states so every node responds to real clicks
  const [adMode, setAdMode] = useState<"UGC" | "Hook" | "Scene">("UGC");
  const [sfxPlaying, setSfxPlaying] = useState(false);
  const [gridSize, setGridSize] = useState<"3×3" | "2×2">("3×3");
  const [muteV, setMuteV] = useState(false);
  const [muteA, setMuteA] = useState(false);
  const [layersOverlay, setLayersOverlay] = useState(false);

  switch (data.variant) {
    case "prompt":
      return (
        <div className="space-y-2">
          <div className="rounded-[12px] border border-white/[0.06] bg-[#111114] p-2.5 text-[11px] leading-[1.45] text-[#e4e4e7]">
            Warm studio daylight on matte ceramic bottle, slow push-in, soft rim reflections.
          </div>
          <div className="flex items-center justify-between px-0.5 text-[10px] text-[#a1a1aa]">
            <span>Prompt box</span>
            <span className="tabular-nums">78 chars</span>
          </div>
        </div>
      );

    case "upload":
      return (
        <div className="space-y-2">
          <div className="relative flex h-[108px] items-center justify-center overflow-hidden rounded-[12px] bg-[radial-gradient(circle_at_50%_40%,#242429_0%,#111114_78%)] outline outline-1 -outline-offset-1 outline-white/10">
            <StudioVaseSvg variant="source" className="h-[92px] w-[92px]" />
            <span className="absolute right-2 bottom-2 rounded-md bg-black/65 px-1.5 py-0.5 font-mono text-[9px] tabular-nums text-[#d4d4d8]">
              1080×1080
            </span>
          </div>
          <div className="flex items-center justify-between px-0.5 text-[10px] text-[#8e8e93]">
            <span className="truncate">{data.subtitle ?? "ceramic-bottle.png"}</span>
            <span className="shrink-0">PNG</span>
          </div>
        </div>
      );

    case "brand-kit":
      return (
        <div className="space-y-2">
          <div className="rounded-[12px] border border-dashed border-white/[0.12] bg-[#111114] p-2.5">
            <div className="mb-2 flex items-center gap-1.5">
              <span className="h-4 w-4 rounded-full bg-[#e5dfd3] ring-1 ring-white/15" />
              <span className="h-4 w-4 rounded-full bg-[#18181b] ring-1 ring-white/15" />
              <span className="h-4 w-4 rounded-full bg-[#ef4444] ring-1 ring-white/15" />
              <span className="ml-auto font-mono text-[9px] text-[#a1a1aa]">Wireless</span>
            </div>
            <p className="text-[10.5px] leading-[1.4] text-[#a1a1aa]">
              Bound wirelessly as a style dependency in the selection planner.
            </p>
          </div>
        </div>
      );

    case "ad-maker": {
      const modePrompt: Record<typeof adMode, string> = {
        UGC: "unboxing hook in sunlit studio…",
        Hook: "3-second scroll-stopper close-up…",
        Scene: "cinematic tabletop dolly reveal…",
      };
      return (
        <div className="space-y-2.5">
          <div className="relative flex h-[104px] items-center justify-center overflow-hidden rounded-[12px] bg-[linear-gradient(160deg,#1e1e24_0%,#101013_100%)] outline outline-1 -outline-offset-1 outline-white/10">
            <StudioVaseSvg variant="generated" className="h-[88px] w-[88px]" />
            <span className="absolute top-2 left-2 rounded-md bg-black/65 px-1.5 py-0.5 font-mono text-[9px] text-[#d4d4d8]">
              {adMode} · 16:9
            </span>
            <span className="absolute right-2 bottom-2 rounded-md bg-black/70 px-1.5 py-0.5 font-mono text-[9px] tabular-nums text-[#f4f4f5]">
              0:08
            </span>
          </div>

          {/* AdMakerPresetTiles: Product & + Avatar */}
          <div className="flex items-center gap-2">
            <div className="relative flex h-[50px] w-[54px] shrink-0 flex-col items-center justify-center overflow-hidden rounded-[10px] border border-white/12 bg-[#111114]">
              <StudioVaseSvg variant="source" className="h-9 w-9 opacity-90" />
              <span className="absolute inset-x-0 bottom-0 bg-black/70 py-[1px] text-center text-[8.5px] font-medium text-[#f4f4f5]">
                Product
              </span>
            </div>
            <div className="flex h-[50px] w-[54px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[10px] border border-dashed border-white/15 bg-[#111114] text-[#8e8e93]">
              <span className="text-xs leading-none">+</span>
              <span className="text-[8.5px]">Avatar</span>
            </div>
            <div className="min-w-0 flex-1 rounded-[10px] border border-white/[0.08] bg-[#111114] px-2 py-1.5 text-[10px] leading-[1.35] text-[#a1a1aa]">
              <span className="rounded bg-[#60a5fa]/15 px-1 text-[#93c5fd]">@product</span>{" "}
              {modePrompt[adMode]}
            </div>
          </div>

          {/* Interactive AdMakerToolbarChips + NodeRunButton */}
          <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] pt-2">
            <div className="nodrag flex items-center gap-1 text-[10px]">
              {(["UGC", "Hook", "Scene"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  disabled={zoomedOut}
                  aria-pressed={adMode === m}
                  onClick={(e) => {
                    e.stopPropagation();
                    setAdMode(m);
                    playSound("tick");
                  }}
                  className={`pressable cursor-pointer rounded-md border px-1.5 py-0.5 ${
                    adMode === m
                      ? "border-white/20 bg-white/[0.12] font-medium text-[#f4f4f5]"
                      : "border-white/[0.08] text-[#8e8e93] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#f4f4f5]"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <NodeRunPill />
          </div>
        </div>
      );
    }

    case "sfx": {
      const bars = [22, 46, 74, 92, 60, 38, 84, 54, 30, 68, 42, 24, 58, 78, 36, 20];
      return (
        <div className="space-y-2.5">
          <div className="space-y-1.5 rounded-[12px] border border-white/[0.06] bg-[#111114] p-2.5">
            <div className="flex h-9 items-end gap-[3px]" aria-hidden="true">
              {bars.map((h, i) => (
                <span
                  key={i}
                  style={{ height: `${h}%` }}
                  className={`flex-1 rounded-full transition-colors ${
                    sfxPlaying && i < 9 ? "bg-[#f472b6]" : "bg-[#f472b6]/45"
                  }`}
                />
              ))}
            </div>
            <div className="nodrag flex items-center justify-between font-mono text-[9.5px] tabular-nums text-[#a1a1aa]">
              <button
                type="button"
                disabled={zoomedOut}
                aria-pressed={sfxPlaying}
                onClick={(e) => {
                  e.stopPropagation();
                  setSfxPlaying((v) => !v);
                  playSound("tick");
                }}
                className="pressable cursor-pointer rounded bg-white/[0.07] px-1.5 py-0.5 text-[#f4f4f5] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.14]"
              >
                {sfxPlaying ? "Pause 0:02.8" : "Play 0:05.5"}
              </button>
              <span>MP3 · 44.1kHz</span>
            </div>
          </div>

          <div className="rounded-[10px] border border-white/[0.07] bg-[#111114] px-2.5 py-1.5 text-[10.5px] leading-[1.4] text-[#a1a1aa]">
            Soft ceramic clink with warm room tone…
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.06] pt-2 text-[10px] text-[#8e8e93]">
            <span>Influence 0.3 · Loop</span>
            <NodeRunPill />
          </div>
        </div>
      );
    }

    case "combine-av":
      return (
        <div className="space-y-2">
          <div className="relative flex h-[76px] items-center justify-center overflow-hidden rounded-[12px] bg-[#0e0e11] outline outline-1 -outline-offset-1 outline-white/10">
            <StudioVaseSvg variant="generated" className="h-[64px] w-[64px]" />
            <span className="absolute right-2 bottom-1.5 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[9px] tabular-nums text-[#d4d4d8]">
              00:09.4 / 00:30
            </span>
          </div>

          {/* Embedded dual-track timeline with interactive V/A mute */}
          <div className="nodrag relative space-y-1.5 rounded-[10px] border border-white/[0.06] bg-[#101013] p-2">
            <div className="flex justify-between font-mono text-[8px] tabular-nums text-[#a1a1aa]">
              <span>0:00</span>
              <span>0:10</span>
              <span>0:20</span>
              <span>0:30</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className={`h-3.5 flex-1 rounded-[4px] border px-1.5 font-mono text-[8px] leading-[13px] transition-opacity ${
                  muteV
                    ? "border-white/10 bg-white/5 text-[#a1a1aa]"
                    : "border-[#34d399]/35 bg-[#34d399]/18 text-[#a7f3d0]"
                }`}
              >
                Video track
              </div>
              <button
                type="button"
                disabled={zoomedOut}
                aria-pressed={muteV}
                aria-label={muteV ? "Unmute video track" : "Mute video track"}
                onClick={(e) => {
                  e.stopPropagation();
                  setMuteV((v) => !v);
                  playSound("tick");
                }}
                className={`pressable inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded font-mono text-[8px] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.08] ${
                  muteV ? "text-[#a1a1aa] line-through" : "text-[#d4d4d8]"
                }`}
              >
                V
              </button>
            </div>
            <div className="flex items-center gap-1.5">
              <div
                className={`ml-3 h-3.5 flex-1 rounded-[4px] border px-1.5 font-mono text-[8px] leading-[13px] transition-opacity ${
                  muteA
                    ? "border-white/10 bg-white/5 text-[#a1a1aa]"
                    : "border-[#f472b6]/35 bg-[#f472b6]/18 text-[#fbcfe8]"
                }`}
              >
                Audio track
              </div>
              <button
                type="button"
                disabled={zoomedOut}
                aria-pressed={muteA}
                aria-label={muteA ? "Unmute audio track" : "Mute audio track"}
                onClick={(e) => {
                  e.stopPropagation();
                  setMuteA((v) => !v);
                  playSound("tick");
                }}
                className={`pressable inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded font-mono text-[8px] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.08] ${
                  muteA ? "text-[#a1a1aa] line-through" : "text-[#d4d4d8]"
                }`}
              >
                A
              </button>
            </div>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-1.5 bottom-1.5 left-[34%] w-[1.5px] bg-[#f4f4f5]"
            />
          </div>

          <div className="flex items-center justify-between border-t border-white/[0.06] pt-2 text-[10px] text-[#8e8e93]">
            <span>2 tracks synced</span>
            <NodeRunPill />
          </div>
        </div>
      );

    case "storyboard": {
      const cells = gridSize === "3×3" ? [1, 2, 3, 4, 5, 6, 7, 8, 9] : [1, 2, 3, 4];
      return (
        <div className="space-y-2.5">
          <div
            className={`grid gap-1 rounded-[12px] bg-[#101013] p-1.5 outline outline-1 -outline-offset-1 outline-white/[0.08] ${
              gridSize === "3×3" ? "grid-cols-3" : "grid-cols-2"
            }`}
          >
            {cells.map((n) => (
              <div
                key={n}
                className={`relative flex items-center justify-center rounded-[5px] bg-[linear-gradient(155deg,#222228_0%,#151519_100%)] ${
                  gridSize === "3×3" ? "h-8" : "h-12"
                }`}
              >
                <span className="font-mono text-[8.5px] tabular-nums text-[#a1a1aa]">
                  0{n}
                </span>
              </div>
            ))}
          </div>
          <div className="rounded-[10px] border border-white/[0.07] bg-[#111114] px-2.5 py-1.5 text-[10px] leading-[1.35] text-[#a1a1aa]">
            Establishing shot → macro rim light → tabletop pour…
          </div>
          <div className="nodrag flex items-center justify-between border-t border-white/[0.06] pt-2 text-[10px] text-[#8e8e93]">
            <button
              type="button"
              aria-pressed={gridSize === "2×2"}
              onClick={(e) => {
                e.stopPropagation();
                setGridSize((g) => (g === "3×3" ? "2×2" : "3×3"));
                playSound("tick");
              }}
              className="pressable cursor-pointer rounded-md border border-white/12 bg-white/[0.05] px-1.5 py-0.5 text-[#f4f4f5] [@media(hover:hover)_and_(pointer:fine)]:hover:border-white/25"
            >
              {gridSize} · 4K
            </button>
            <NodeRunPill />
          </div>
        </div>
      );
    }

    case "compositor":
      return (
        <div className="space-y-2.5">
          <div
            className="nodrag relative flex h-[112px] items-center justify-center overflow-hidden rounded-[12px] outline outline-1 -outline-offset-1 outline-white/10"
            style={{
              backgroundImage:
                "linear-gradient(45deg, #1b1b20 25%, transparent 25%), linear-gradient(-45deg, #1b1b20 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #1b1b20 75%), linear-gradient(-45deg, transparent 75%, #1b1b20 75%)",
              backgroundSize: "12px 12px",
              backgroundPosition: "0 0, 0 6px, 6px -6px, -6px 0px",
              backgroundColor: "#131317",
            }}
          >
            <StudioVaseSvg variant="generated" className="h-[88px] w-[88px]" />
            {layersOverlay && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded border border-dashed border-[#60a5fa] bg-[#60a5fa]/10"
              >
                <span className="absolute -top-3.5 left-0 font-mono text-[8px] text-[#93c5fd]">
                  Layer 1 · Smart snap
                </span>
              </div>
            )}
            <button
              type="button"
              aria-pressed={layersOverlay}
              onClick={(e) => {
                e.stopPropagation();
                setLayersOverlay((v) => !v);
                playSound("tick");
              }}
              className="pressable absolute right-2.5 bottom-2.5 inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#f4f4f5] px-2.5 py-1 text-[10px] font-medium text-[#111113] shadow-sm [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-90"
            >
              {layersOverlay ? "Done" : "Edit Layers"}
            </button>
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.06] pt-2 text-[10px] text-[#8e8e93]">
            <span>1080×1080 Artboard</span>
            <span className="font-mono tabular-nums text-[#d4d4d8]">
              {data.connectedSlots ?? 1}/{data.maxSlots ?? 4} slots
            </span>
          </div>
        </div>
      );

    case "gen-fill":
      return (
        <div className="space-y-2.5">
          <div className="relative flex h-[108px] items-center justify-center overflow-hidden rounded-[12px] bg-[#101013] outline outline-1 -outline-offset-1 outline-white/10">
            <StudioVaseSvg variant="generated" className="h-[92px] w-[92px]" />
            <svg
              aria-hidden="true"
              viewBox="0 0 120 80"
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              <path
                d="M 42 26 C 56 18, 74 22, 80 34"
                fill="none"
                stroke="#a78bfa"
                strokeWidth="9"
                strokeLinecap="round"
                opacity="0.48"
              />
            </svg>
            <span className="absolute top-2 left-2 rounded-md bg-black/70 px-1.5 py-0.5 font-mono text-[9px] text-[#c4b5fd]">
              Inpaint mask
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.06] pt-2 text-[10px] text-[#8e8e93]">
            <span>{data.subtitle ?? "Outpaint tabletop"}</span>
            <NodeRunPill />
          </div>
        </div>
      );

    case "analyzer":
      return (
        <div className="space-y-2.5">
          <div className="space-y-2 rounded-[12px] border border-white/[0.06] bg-[#111114] p-2.5">
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="text-[#a1a1aa]">Social Media Video</span>
              <span className="font-mono font-semibold tabular-nums text-[#91D292]">
                ACE 78
              </span>
            </div>
            <div className="relative flex h-1.5 w-full overflow-hidden rounded-full">
              <span className="w-[33%] bg-[#FDAEB7]" />
              <span className="w-[33%] bg-[#FDDE37]" />
              <span className="w-[34%] bg-[#91D292]" />
            </div>
            <div className="flex justify-between font-mono text-[8.5px] text-[#a1a1aa]">
              <span>Attention 84</span>
              <span>Branding 71</span>
              <span>Clarity 62</span>
            </div>
          </div>
          <div className="flex items-center justify-between border-t border-white/[0.06] pt-2 text-[10px] text-[#8e8e93]">
            <span>Brainsuite</span>
            <NodeRunPill label="Start Analysis" />
          </div>
        </div>
      );
  }
}

/* ── Real ImagineArt BaseNode Component ───────────────────────────────────── */

function RealImagineNode({ id, data, selected }: NodeProps<Node<RealNodeData, "realNode">>) {
  const role = data.planRole ?? "idle";
  const tier = data.zoomTier ?? "FULL";
  const zoom = data.zoomValue ?? 1;
  const promoted = Boolean(data.promoted);
  const isSelected = selected || data.selectedForPlan !== false;

  const borderColor =
    role === "input"
      ? PLAN_INPUT_COLOR
      : role === "output"
      ? PLAN_OUTPUT_COLOR
      : selected
      ? "rgba(244,244,245,0.58)"
      : promoted
      ? "rgba(255,255,255,0.45)"
      : "rgba(255,255,255,0.09)";

  const opacity =
    data.inertDimmed || data.dimmed || role === "excluded"
      ? 0.28
      : role === "internal"
      ? 0.42
      : 1;

  const inverseScale = Math.min(2.35, Math.max(0.8, 1 / Math.max(zoom, 0.25)));
  const cardWidth =
    data.variant === "ad-maker" || data.variant === "combine-av"
      ? "w-[264px]"
      : "w-[232px]";

  return (
    <div
      inert={zoom < 0.78}
      style={{
        opacity,
        filter: data.inertDimmed ? "blur(2px)" : undefined,
      }}
      className={`relative flex ${cardWidth} flex-col gap-1.5 transition-[opacity,filter] duration-150`}
    >
      {/* Floating NodeActionsToolbar (counter-scaled 1/z when promoted) */}
      {promoted && (
        <div
          style={{
            transform: `translateX(-50%) scale(${inverseScale.toFixed(3)})`,
            transformOrigin: "bottom center",
          }}
          className="pointer-events-none absolute -top-11 left-1/2 z-30 flex items-center gap-2 whitespace-nowrap rounded-full border border-white/12 bg-[#1c1c21]/95 px-3 py-1.5 text-[10.5px] font-medium text-[#e4e4e7] shadow-[0_8px_24px_rgba(0,0,0,0.55)]"
        >
          <span>Inpaint</span>
          <span className="h-3 w-px bg-white/12" />
          <span>Outpaint</span>
          <span className="h-3 w-px bg-white/12" />
          <span>Upscale</span>
          <span className="h-3 w-px bg-white/12" />
          <span className="font-mono text-[9.5px] text-[#a1a1aa]">1/z</span>
        </div>
      )}

      {/* BaseNodeInfo ABOVE the card */}
      <div className="flex items-center justify-between gap-2 px-1">
        <button
          type="button"
          disabled={zoom < 0.78}
          onClick={() => data.onSelect?.(id)}
          aria-pressed={isSelected}
          className="flex min-w-0 cursor-pointer items-center gap-1.5 rounded text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f4f4f5]"
        >
          <NodeIcon variant={data.variant} />
          <span className="truncate text-[11.5px] font-medium text-[#d4d4d8]">
            {data.label}
          </span>
        </button>
        {role === "input" || role === "output" ? (
          <span
            style={{
              color: role === "input" ? "#ddd6fe" : "#fde68a",
              borderColor:
                role === "input" ? "rgba(139,92,246,0.5)" : "rgba(245,158,11,0.5)",
              backgroundColor:
                role === "input" ? "rgba(139,92,246,0.18)" : "rgba(245,158,11,0.18)",
            }}
            className="shrink-0 rounded-full border px-1.5 py-[1px] font-mono text-[9px] font-medium uppercase tracking-[0.04em]"
          >
            {role === "input" ? "Input" : "Output"}
          </span>
        ) : data.modelTag ? (
          <span className="shrink-0 text-[10px] text-[#a1a1aa]">{data.modelTag}</span>
        ) : null}
      </div>

      {/* BaseNodeContent card */}
      <div
        onClick={() => data.onSelect?.(id)}
        style={{
          borderColor,
          boxShadow: promoted
            ? "0 0 0 1px rgba(255,255,255,0.14), 0 14px 36px rgba(0,0,0,0.6)"
            : "0 6px 22px rgba(0,0,0,0.42)",
        }}
        className="relative w-full cursor-pointer rounded-[18px] border-2 bg-[#17171a] p-2.5 text-left transition-[border-color,box-shadow] duration-150"
      >
        {/* Outside-left Input Handles + Port Labels */}
        {data.inputs.map((inp, idx) => {
          const topPct =
            data.inputs.length === 1
              ? 46
              : 24 + (idx / Math.max(1, data.inputs.length - 1)) * 46;
          return (
            <React.Fragment key={inp.id}>
              <Handle
                id={inp.id}
                type="target"
                position={Position.Left}
                style={{
                  top: `${topPct}%`,
                  left: -7,
                  width: 11,
                  height: 11,
                  transform:
                    data.highlightTarget && !inp.incompatible
                      ? "translate(-50%, -50%) scale(1.27)"
                      : "translate(-50%, -50%) scale(1)",
                  background: data.highlightTarget && !inp.incompatible ? "#fcb84a" : "#0b0b0d",
                  border: `2px solid ${PORT_COLOR[inp.kind]}`,
                  boxShadow:
                    data.highlightTarget && !inp.incompatible
                      ? "0 0 0 6px rgba(252,184,74,0.32)"
                      : "none",
                  opacity: inp.incompatible ? 0.25 : 1,
                  transition:
                    "transform 150ms cubic-bezier(0.23, 1, 0.32, 1), box-shadow 150ms ease",
                }}
              />
              {tier === "FULL" && (
                <span
                  aria-hidden="true"
                  style={{
                    top: `${topPct}%`,
                    opacity: inp.incompatible ? 0.25 : 0.85,
                  }}
                  className="pointer-events-none absolute right-[calc(100%+12px)] -translate-y-1/2 whitespace-nowrap text-[10px] font-medium text-[#a1a1aa]"
                >
                  {inp.label}
                  {inp.required ? "*" : ""}
                </span>
              )}
            </React.Fragment>
          );
        })}

        {/* Outside-right Output Handles + Port Labels */}
        {data.outputs.map((out, idx) => {
          const topPct =
            data.outputs.length === 1
              ? 46
              : 30 + (idx / Math.max(1, data.outputs.length - 1)) * 38;
          return (
            <React.Fragment key={out.id}>
              <Handle
                id={out.id}
                type="source"
                position={Position.Right}
                style={{
                  top: `${topPct}%`,
                  right: -7,
                  width: 11,
                  height: 11,
                  background: "#0b0b0d",
                  border: `2px solid ${PORT_COLOR[out.kind]}`,
                }}
              />
              {tier === "FULL" && (
                <span
                  aria-hidden="true"
                  style={{ top: `${topPct}%` }}
                  className="pointer-events-none absolute left-[calc(100%+12px)] -translate-y-1/2 whitespace-nowrap text-[10px] font-medium text-[#a1a1aa]"
                >
                  {out.label}
                </span>
              )}
            </React.Fragment>
          );
        })}

        {/* Zoom-aware LOD rendering */}
        {tier === "MINIMAL" ? (
          <div className="flex h-[76px] flex-col justify-between rounded-[12px] bg-[#111114] p-3">
            <div className="h-2.5 w-20 rounded-full bg-white/12" />
            <div className="flex items-center justify-between font-mono text-[9.5px] text-[#a1a1aa]">
              <span>Minimal LOD</span>
              <span>128px</span>
            </div>
          </div>
        ) : tier === "SIMPLE" ? (
          <div className="flex h-[96px] flex-col justify-between rounded-[12px] bg-[#111114] p-3">
            <div className="text-[11.5px] font-medium text-[#d4d4d8]">{data.label}</div>
            <div className="flex items-center justify-between font-mono text-[9.5px] text-[#a1a1aa]">
              <span>Simple LOD</span>
              <span>512px</span>
            </div>
          </div>
        ) : (
          <RealNodeInterior data={data} zoomedOut={zoom < 0.78} />
        )}
      </div>
    </div>
  );
}

const NODE_TYPES = { realNode: RealImagineNode };
const EDGE_TYPES = { imagineEdge: ImagineEdge };

/* ── Workflow Graph Specs (generous spacing so outside labels never collide) */

interface GraphNodeDef {
  id: string;
  label: string;
  modelTag?: string;
  variant: NodeVariant;
  subtitle?: string;
  pos: { x: number; y: number };
  inputs: PortSpec[];
  outputs: PortSpec[];
}

interface GraphEdgeDef {
  id: string;
  source: string;
  target: string;
  sourceHandle: string;
  targetHandle: string;
  kind: PortKind;
  wireless?: boolean;
}

const PLANNER_NODES: GraphNodeDef[] = [
  {
    id: "prompt",
    label: "Prompt 1",
    variant: "prompt",
    pos: { x: 20, y: 14 },
    inputs: [],
    outputs: [{ id: "o-txt", label: "Prompt", kind: "text" }],
  },
  {
    id: "product",
    label: "Upload 1",
    variant: "upload",
    subtitle: "ceramic-bottle.png",
    pos: { x: 20, y: 174 },
    inputs: [],
    outputs: [{ id: "o-img", label: "Image", kind: "image" }],
  },
  {
    id: "brand-kit",
    label: "Brand Kit",
    variant: "brand-kit",
    pos: { x: 20, y: 374 },
    inputs: [],
    outputs: [{ id: "o-wire", label: "Style", kind: "text" }],
  },
  {
    id: "ad-maker",
    label: "Ad Maker 1",
    variant: "ad-maker",
    pos: { x: 376, y: 28 },
    inputs: [
      { id: "i-p", label: "Prompt", kind: "text", required: true },
      { id: "i-img", label: "Product", kind: "image", required: true },
    ],
    outputs: [{ id: "o-vid", label: "Video", kind: "video" }],
  },
  {
    id: "sfx",
    label: "Sound Effects 1",
    modelTag: "ElevenLabs sfx",
    variant: "sfx",
    pos: { x: 392, y: 318 },
    inputs: [{ id: "i-sfx", label: "Prompt", kind: "text", required: true }],
    outputs: [{ id: "o-aud", label: "Audio", kind: "audio" }],
  },
  {
    id: "combine",
    label: "Combine Audio Video 1",
    variant: "combine-av",
    pos: { x: 768, y: 150 },
    inputs: [
      { id: "i-v", label: "Video", kind: "video" },
      { id: "i-a", label: "Audio", kind: "audio" },
    ],
    outputs: [{ id: "o-out", label: "Video", kind: "video" }],
  },
];

const PLANNER_EDGES: GraphEdgeDef[] = [
  { id: "e1", source: "prompt", target: "ad-maker", sourceHandle: "o-txt", targetHandle: "i-p", kind: "text" },
  { id: "e2", source: "product", target: "ad-maker", sourceHandle: "o-img", targetHandle: "i-img", kind: "image" },
  { id: "e3", source: "brand-kit", target: "ad-maker", sourceHandle: "o-wire", targetHandle: "i-p", kind: "text", wireless: true },
  { id: "e4", source: "ad-maker", target: "combine", sourceHandle: "o-vid", targetHandle: "i-v", kind: "video" },
  { id: "e5", source: "sfx", target: "combine", sourceHandle: "o-aud", targetHandle: "i-a", kind: "audio" },
];

const STARTER_PRESETS: Record<
  StarterPresetKey,
  { label: string; nodes: GraphNodeDef[]; edges: GraphEdgeDef[] }
> = {
  "marketing-ad": {
    label: "Marketing Ad",
    nodes: [
      {
        id: "m1",
        label: "Prompt 1",
        variant: "prompt",
        pos: { x: 20, y: 80 },
        inputs: [],
        outputs: [{ id: "o1", label: "Prompt", kind: "text" }],
      },
      {
        id: "m2",
        label: "Storyboard 1",
        variant: "storyboard",
        pos: { x: 374, y: 24 },
        inputs: [{ id: "i1", label: "Prompt", kind: "text", required: true }],
        outputs: [{ id: "o1", label: "Image", kind: "image" }],
      },
      {
        id: "m3",
        label: "Ad Maker 1",
        variant: "ad-maker",
        pos: { x: 734, y: 18 },
        inputs: [{ id: "i1", label: "Product", kind: "image", required: true }],
        outputs: [{ id: "o1", label: "Video", kind: "video" }],
      },
    ],
    edges: [
      { id: "me1", source: "m1", target: "m2", sourceHandle: "o1", targetHandle: "i1", kind: "text" },
      { id: "me2", source: "m2", target: "m3", sourceHandle: "o1", targetHandle: "i1", kind: "image" },
    ],
  },
  "ecommerce-spin": {
    label: "E-commerce Packshot",
    nodes: [
      {
        id: "e1",
        label: "Upload 1",
        variant: "upload",
        subtitle: "packshot-raw.png",
        pos: { x: 20, y: 40 },
        inputs: [],
        outputs: [{ id: "o1", label: "Image", kind: "image" }],
      },
      {
        id: "e2",
        label: "Generative Fill 1",
        variant: "gen-fill",
        subtitle: "Outpaint tabletop",
        pos: { x: 374, y: 40 },
        inputs: [{ id: "i1", label: "Image", kind: "image" }],
        outputs: [{ id: "o1", label: "Image", kind: "image" }],
      },
      {
        id: "e3",
        label: "Compositor 1",
        variant: "compositor",
        pos: { x: 734, y: 40 },
        inputs: [{ id: "i1", label: "Layer 1", kind: "image" }],
        outputs: [{ id: "o1", label: "Image", kind: "image" }],
      },
    ],
    edges: [
      { id: "ee1", source: "e1", target: "e2", sourceHandle: "o1", targetHandle: "i1", kind: "image" },
      { id: "ee2", source: "e2", target: "e3", sourceHandle: "o1", targetHandle: "i1", kind: "image" },
    ],
  },
  "creative-qa": {
    label: "Creative Analyzer QA",
    nodes: [
      {
        id: "q1",
        label: "Combine Audio Video 1",
        variant: "combine-av",
        pos: { x: 30, y: 30 },
        inputs: [],
        outputs: [{ id: "o1", label: "Video", kind: "video" }],
      },
      {
        id: "q2",
        label: "Creative Analyser 1",
        modelTag: "Brainsuite",
        variant: "analyzer",
        pos: { x: 430, y: 54 },
        inputs: [{ id: "i1", label: "Video", kind: "video" }],
        outputs: [{ id: "o1", label: "Report", kind: "text" }],
      },
    ],
    edges: [
      { id: "qe1", source: "q1", target: "q2", sourceHandle: "o1", targetHandle: "i1", kind: "video" },
    ],
  },
};

/* ── Single Standalone Canvas Panel (reused for each dedicated section) ────── */

function StandaloneWorkflowCanvas({
  fixedMode,
  heightClass,
}: {
  fixedMode: PlaygroundMode;
  heightClass: string;
}) {
  const rf = useReactFlow();

  const [selectedIds, setSelectedIds] = useState<string[]>([
    "prompt",
    "product",
    "brand-kit",
    "ad-maker",
    "sfx",
    "combine",
  ]);
  const [hoverBuild, setHoverBuild] = useState(false);
  const [builderOpen, setBuilderOpen] = useState(false);
  const [hasClickedBuild, setHasClickedBuild] = useState(false);
  const [nudgeInView, setNudgeInView] = useState(false);
  const [testRunState, setTestRunState] = useState<"idle" | "running" | "done">("idle");
  const [published, setPublished] = useState(false);

  const [groupSelectedIds, setGroupSelectedIds] = useState<string[]>([]);
  const [wiredGroupSources, setWiredGroupSources] = useState<string[]>([]);
  const [groupDrag, setGroupDrag] = useState<{
    sources: { id: string; x: number; y: number }[];
    cursorFlowX: number;
    cursorFlowY: number;
    snappedToCompositor: boolean;
    hoveringSfx: boolean;
  } | null>(null);
  const [groupFeedback, setGroupFeedback] = useState<string | null>(null);
  const groupDragCleanupRef = useRef<(() => void) | null>(null);
  const [liveZoom, setLiveZoom] = useState(0.85);
  const [promotedNodeId, setPromotedNodeId] = useState<string>("lod-2");
  const [activePreset, setActivePreset] = useState<StarterPresetKey>("marketing-ad");

  useEffect(() => {
    return () => {
      groupDragCleanupRef.current?.();
    };
  }, []);

  // Group Connections node positions (flow space) — generous gap so Stage 2 guide & port labels never collide
  const GROUP_IMAGE_IDS = useMemo(() => new Set(["g1", "g2", "g3"]), []);
  const GROUP_NODE_POS: Record<string, { x: number; y: number }> = useMemo(
    () => ({
      g1: { x: 34, y: 52 },
      g2: { x: 34, y: 244 },
      g3: { x: 34, y: 436 },
      "g-comp": { x: 564, y: 96 },
      "g-sfx": { x: 564, y: 374 },
    }),
    []
  );
  // Compositor's first Image input handle anchor in flow space (card x=564, y=96)
  const COMPOSITOR_IMAGE_HANDLE = useMemo(() => ({ x: 564, y: 216 }), []);

  const handleGroupNodesChange: OnNodesChange<ImagineFlowNode> = useCallback(
    (changes) => {
      if (fixedMode !== "group") return;
      const selectChanges = changes
        .toArray()
        .filter((c) => c.type === "select");
      if (selectChanges.length === 0) return;
      setGroupSelectedIds((prev) => {
        const next = new Set(prev);
        for (const ch of selectChanges) {
          if (ch.selected) next.add(ch.id);
          else next.delete(ch.id);
        }
        return Array.from(next);
      });
    },
    [fixedMode]
  );

  // Eligibility matches imagine-one-web's useGroupDragEligibility:
  // 2+ selected nodes with homogeneous output variant -> eligible; mixed -> disabled tooltip
  const groupEligibility = useMemo(() => {
    if (fixedMode !== "group" || groupSelectedIds.length < 2) {
      return { hasContext: false, eligible: false, imageIds: [] as string[], mixed: false };
    }
    const imageIds = groupSelectedIds.filter((id) => GROUP_IMAGE_IDS.has(id));
    const hasNonImage = groupSelectedIds.some((id) => !GROUP_IMAGE_IDS.has(id));
    return {
      hasContext: true,
      eligible: !hasNonImage && imageIds.length >= 2,
      imageIds,
      mixed: hasNonImage,
    };
  }, [fixedMode, groupSelectedIds, GROUP_IMAGE_IDS]);

  const startGroupHandleDrag = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      // Exact imagine-one-web pattern: stop propagation so React Flow's pane
      // does not clear the multi-selection mid-grab.
      e.stopPropagation();
      e.preventDefault();
      if (!groupEligibility.eligible) return;

      groupDragCleanupRef.current?.();

      // Sort source nodes top-to-bottom so wires land cleanly in Layer 1, 2, 3 order
      const ordered = [...groupEligibility.imageIds].sort(
        (a, b) => (GROUP_NODE_POS[a]?.y ?? 0) - (GROUP_NODE_POS[b]?.y ?? 0)
      );
      const sources = ordered.map((id) => ({
        id,
        x: (GROUP_NODE_POS[id]?.x ?? 34) + 232,
        y: (GROUP_NODE_POS[id]?.y ?? 20) + 98,
      }));

      const initialFlow = rf.screenToFlowPosition({ x: e.clientX, y: e.clientY });
      setGroupDrag({
        sources,
        cursorFlowX: initialFlow.x,
        cursorFlowY: initialFlow.y,
        snappedToCompositor: false,
        hoveringSfx: false,
      });
      setGroupFeedback(
        `Dragging ${sources.length} Image outputs — unsupported Sound Effects 1 & Text handle dimmed`
      );
      playSound("tick");

      const controller = new AbortController();
      let rafId: number | null = null;
      let latestClient = { x: e.clientX, y: e.clientY };

      const evaluatePoint = (clientX: number, clientY: number) => {
        const pt = rf.screenToFlowPosition({ x: clientX, y: clientY });
        const dx = pt.x - COMPOSITOR_IMAGE_HANDLE.x;
        const dy = pt.y - COMPOSITOR_IMAGE_HANDLE.y;
        const distToHandle = Math.hypot(dx, dy);
        const insideCompositorCard =
          pt.x >= GROUP_NODE_POS["g-comp"].x - 24 &&
          pt.x <= GROUP_NODE_POS["g-comp"].x + 244 &&
          pt.y >= GROUP_NODE_POS["g-comp"].y - 16 &&
          pt.y <= GROUP_NODE_POS["g-comp"].y + 220;
        const snappedToCompositor = distToHandle < 72 || insideCompositorCard;

        const hoveringSfx =
          pt.x >= GROUP_NODE_POS["g-sfx"].x - 16 &&
          pt.x <= GROUP_NODE_POS["g-sfx"].x + 244 &&
          pt.y >= GROUP_NODE_POS["g-sfx"].y - 16 &&
          pt.y <= GROUP_NODE_POS["g-sfx"].y + 220;

        return { pt, snappedToCompositor, hoveringSfx };
      };

      const onMove = (ev: PointerEvent) => {
        latestClient = { x: ev.clientX, y: ev.clientY };
        if (rafId !== null) return;
        rafId = window.requestAnimationFrame(() => {
          rafId = null;
          const { pt, snappedToCompositor, hoveringSfx } = evaluatePoint(
            latestClient.x,
            latestClient.y
          );
          setGroupDrag((prev) =>
            prev
              ? {
                  ...prev,
                  cursorFlowX: snappedToCompositor ? COMPOSITOR_IMAGE_HANDLE.x : pt.x,
                  cursorFlowY: snappedToCompositor ? COMPOSITOR_IMAGE_HANDLE.y : pt.y,
                  snappedToCompositor,
                  hoveringSfx,
                }
              : null
          );
        });
      };

      const cleanup = () => {
        controller.abort();
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        groupDragCleanupRef.current = null;
      };

      const onUp = (ev: PointerEvent) => {
        const { snappedToCompositor, hoveringSfx } = evaluatePoint(ev.clientX, ev.clientY);
        cleanup();
        setGroupDrag(null);

        if (snappedToCompositor) {
          setWiredGroupSources(ordered);
          setGroupSelectedIds([]);
          setGroupFeedback(
            `Wired ${ordered.length} Image nodes -> auto-spawned empty Image ${ordered.length + 1} slot`
          );
          playSound("found");
        } else if (hoveringSfx) {
          setGroupFeedback("Rejected: Sound Effects 1 only accepts Prompt (Text), not Image");
          playSound("tick");
        } else {
          setGroupFeedback(null);
        }
      };

      const onKeyDown = (ev: KeyboardEvent) => {
        if (ev.key === "Escape") {
          cleanup();
          setGroupDrag(null);
          setGroupFeedback(null);
        }
      };

      window.addEventListener("pointermove", onMove, { signal: controller.signal });
      window.addEventListener("pointerup", onUp, { signal: controller.signal });
      window.addEventListener("keydown", onKeyDown, { signal: controller.signal });
      groupDragCleanupRef.current = cleanup;
    },
    [groupEligibility, GROUP_NODE_POS, COMPOSITOR_IMAGE_HANDLE, rf]
  );

  const plan = useMemo(() => {
    const sel = new Set(selectedIds);
    const activeEdges = PLANNER_EDGES.filter((e) => sel.has(e.source) && sel.has(e.target));
    const inc = new Map<string, number>();
    const out = new Map<string, number>();
    selectedIds.forEach((id) => {
      inc.set(id, 0);
      out.set(id, 0);
    });
    activeEdges.forEach((e) => {
      out.set(e.source, (out.get(e.source) ?? 0) + 1);
      inc.set(e.target, (inc.get(e.target) ?? 0) + 1);
    });
    const inputs = selectedIds.filter((id) => (inc.get(id) ?? 0) === 0);
    const outputs = selectedIds.filter((id) => (out.get(id) ?? 0) === 0);
    const internal = selectedIds.filter((id) => !inputs.includes(id) && !outputs.includes(id));
    return { inputs, outputs, internal };
  }, [selectedIds]);

  const handleTogglePlanNode = useCallback((id: string) => {
    setPublished(false);
    setSelectedIds((prev) =>
      prev.includes(id)
        ? prev.length > 1
          ? prev.filter((x) => x !== id)
          : prev
        : [...prev, id]
    );
    playSound("tick");
  }, []);

  const handlePromoteNode = useCallback((id: string) => {
    setPromotedNodeId(id);
    playSound("tick");
  }, []);

  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  useModifierWheelZoom({ containerRef: canvasWrapRef, minZoom: 0.18, maxZoom: 1.4 });
  const isCoarsePointer = useCoarsePointer();

  const fitOptions = useMemo(
    () =>
      fixedMode === "group"
        ? {
            padding: { top: "12%", bottom: "12%", left: "10%", right: "12%" } as const,
            maxZoom: 0.64,
          }
        : fixedMode === "lod"
        ? {
            padding: { top: "14%", bottom: "12%", left: "9%", right: "12%" } as const,
            maxZoom: 0.68,
          }
        : {
            padding: { top: "12%", bottom: "12%", left: "9%", right: "12%" } as const,
            maxZoom: 0.64,
          },
    [fixedMode]
  );

  useEffect(() => {
    const id = window.setTimeout(() => {
      rf.fitView({ ...fitOptions, duration: 200 });
    }, 45);
    const wrap = canvasWrapRef.current;
    if (!wrap) return () => window.clearTimeout(id);
    const ro = new ResizeObserver(() => {
      rf.fitView({ ...fitOptions, duration: 0 });
    });
    ro.observe(wrap);
    return () => {
      window.clearTimeout(id);
      ro.disconnect();
    };
  }, [fixedMode, activePreset, rf, fitOptions]);

  useEffect(() => {
    if (fixedMode !== "planner") return;
    const wrap = canvasWrapRef.current;
    if (!wrap) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNudgeInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.3 }
    );
    io.observe(wrap);
    return () => io.disconnect();
  }, [fixedMode]);

  const lodInfo = getZoomTier(liveZoom);

  const { nodes, edges } = useMemo<{ nodes: ImagineFlowNode[]; edges: Edge[] }>(() => {
    if (fixedMode === "planner") {
      const showPlan = hoverBuild || builderOpen;
      const selSet = new Set(selectedIds);
      return {
        nodes: PLANNER_NODES.map((n) => {
          const isSel = selSet.has(n.id);
          let planRole: PlanRole = "idle";
          if (!isSel) planRole = "excluded";
          else if (showPlan) {
            if (plan.inputs.includes(n.id)) planRole = "input";
            else if (plan.outputs.includes(n.id)) planRole = "output";
            else planRole = "internal";
          }
          return {
            id: n.id,
            type: "realNode",
            position: n.pos,
            data: {
              label: n.label,
              modelTag: n.modelTag,
              variant: n.variant,
              subtitle: n.subtitle,
              inputs: n.inputs,
              outputs: n.outputs,
              selectedForPlan: isSel,
              planRole,
              zoomTier: "FULL",
              zoomValue: 1,
              onSelect: handleTogglePlanNode,
            },
          };
        }),
        edges: PLANNER_EDGES.map((e) => ({
          id: e.id,
          source: e.source,
          target: e.target,
          sourceHandle: e.sourceHandle,
          targetHandle: e.targetHandle,
          type: "imagineEdge",
          data: {
            kind: e.kind,
            wireless: e.wireless,
            active: selSet.has(e.source) && selSet.has(e.target),
          },
        })),
      };
    }

    if (fixedMode === "group") {
      const dragging = groupDrag !== null;
      const selSet = new Set(groupSelectedIds);
      const wiredCount = wiredGroupSources.length;

      // Real ImagineArt Compositor slots: Text (incompatible during Image drag) + Image 1..N + auto-spawned next empty Image slot
      const imageSlotCount = Math.min(4, Math.max(1, wiredCount + (wiredCount > 0 ? 1 : 0)));
      const compositorSlots: PortSpec[] = [
        { id: "in-text", label: "Text", kind: "text", incompatible: dragging },
        ...Array.from({ length: imageSlotCount }, (_, idx) => ({
          id: `in-img-${idx + 1}`,
          label: `Image ${idx + 1}`,
          kind: "image" as const,
        })),
      ];

      return {
        nodes: [
          {
            id: "g1",
            type: "realNode",
            position: GROUP_NODE_POS.g1,
            selected: selSet.has("g1"),
            data: {
              label: "Image 1",
              variant: "upload",
              subtitle: "angle-01-hero.png",
              inputs: [],
              outputs: [{ id: "o1", label: "Image", kind: "image" }],
            },
          },
          {
            id: "g2",
            type: "realNode",
            position: GROUP_NODE_POS.g2,
            selected: selSet.has("g2"),
            data: {
              label: "Image 2",
              variant: "upload",
              subtitle: "angle-02-detail.png",
              inputs: [],
              outputs: [{ id: "o1", label: "Image", kind: "image" }],
            },
          },
          {
            id: "g3",
            type: "realNode",
            position: GROUP_NODE_POS.g3,
            selected: selSet.has("g3"),
            data: {
              label: "Image 3",
              variant: "upload",
              subtitle: "angle-03-studio.png",
              inputs: [],
              outputs: [{ id: "o1", label: "Image", kind: "image" }],
            },
          },
          {
            id: "g-comp",
            type: "realNode",
            position: GROUP_NODE_POS["g-comp"],
            selected: selSet.has("g-comp"),
            data: {
              label: "Compositor 1",
              variant: "compositor",
              inputs: compositorSlots,
              outputs: [{ id: "o-out", label: "Image", kind: "image" }],
              connectedSlots: wiredCount,
              maxSlots: 4,
              promoted: wiredCount > 0 || Boolean(groupDrag?.snappedToCompositor),
              highlightTarget: dragging,
            },
          },
          {
            id: "g-sfx",
            type: "realNode",
            position: GROUP_NODE_POS["g-sfx"],
            selected: selSet.has("g-sfx"),
            data: {
              label: "Sound Effects 1",
              modelTag: dragging ? "Unsupported" : "ElevenLabs sfx",
              variant: "sfx",
              inputs: [
                {
                  id: "in-prompt",
                  label: "Prompt",
                  kind: "text",
                  required: true,
                  incompatible: dragging,
                },
              ],
              outputs: [{ id: "o1", label: "Audio", kind: "audio" }],
              inertDimmed: dragging,
            },
          },
        ],
        edges: wiredGroupSources.map((srcId, idx) => ({
          id: `ge-${srcId}`,
          source: srcId,
          target: "g-comp",
          sourceHandle: "o1",
          targetHandle: `in-img-${idx + 1}`,
          type: "imagineEdge",
          data: { kind: "image", active: true },
        })),
      };
    }

    if (fixedMode === "lod") {
      const lodNodes: GraphNodeDef[] = [
        {
          id: "lod-1",
          label: "Generative Fill 1",
          variant: "gen-fill",
          subtitle: `${lodInfo.res} variation`,
          pos: { x: 20, y: 64 },
          inputs: [],
          outputs: [{ id: "o1", label: "Image", kind: "image" }],
        },
        {
          id: "lod-2",
          label: "Combine Audio Video 1",
          variant: "combine-av",
          pos: { x: 374, y: 52 },
          inputs: [{ id: "i1", label: "Video", kind: "video" }],
          outputs: [{ id: "o1", label: "Video", kind: "video" }],
        },
        {
          id: "lod-3",
          label: "Creative Analyser 1",
          modelTag: "Brainsuite",
          variant: "analyzer",
          pos: { x: 756, y: 74 },
          inputs: [{ id: "i1", label: "Video", kind: "video" }],
          outputs: [{ id: "o1", label: "Report", kind: "text" }],
        },
      ];

      return {
        nodes: lodNodes.map((n) => ({
          id: n.id,
          type: "realNode",
          position: n.pos,
          data: {
            label: n.label,
            modelTag: n.modelTag,
            variant: n.variant,
            subtitle: n.subtitle,
            inputs: n.inputs,
            outputs: n.outputs,
            zoomTier: lodInfo.tier,
            zoomValue: liveZoom,
            promoted: promotedNodeId === n.id,
            onSelect: handlePromoteNode,
          },
        })),
        edges: [
          { id: "le1", source: "lod-1", target: "lod-2", sourceHandle: "o1", targetHandle: "i1", type: "imagineEdge", data: { kind: "image", active: true } },
          { id: "le2", source: "lod-2", target: "lod-3", sourceHandle: "o1", targetHandle: "i1", type: "imagineEdge", data: { kind: "video", active: true } },
        ],
      };
    }

    const preset = STARTER_PRESETS[activePreset];
    return {
      nodes: preset.nodes.map((n) => ({
        id: n.id,
        type: "realNode",
        position: n.pos,
        data: {
          label: n.label,
          modelTag: n.modelTag,
          variant: n.variant,
          subtitle: n.subtitle,
          inputs: n.inputs,
          outputs: n.outputs,
          zoomTier: "FULL",
          zoomValue: 1,
        },
      })),
      edges: preset.edges.map((e) => ({
        id: e.id,
        source: e.source,
        target: e.target,
        sourceHandle: e.sourceHandle,
        targetHandle: e.targetHandle,
        type: "imagineEdge",
        data: { kind: e.kind, active: true },
      })),
    };
  }, [
    fixedMode,
    hoverBuild,
    builderOpen,
    selectedIds,
    plan,
    handleTogglePlanNode,
    groupSelectedIds,
    wiredGroupSources,
    groupDrag,
    GROUP_NODE_POS,
    lodInfo,
    liveZoom,
    promotedNodeId,
    handlePromoteNode,
    activePreset,
  ]);

  const testRunTimerRef = useRef(0);

  useEffect(() => {
    return () => {
      if (testRunTimerRef.current) window.clearTimeout(testRunTimerRef.current);
    };
  }, []);

  const handleSetZoom = (z: number) => {
    setLiveZoom(z);
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    rf.setCenter(504, 178, { zoom: z, duration: reduced ? 0 : 220 });
    playSound("tick");
  };

  const handleTestRun = () => {
    if (testRunState === "running") return;
    setTestRunState("running");
    playSound("burst");
    if (testRunTimerRef.current) window.clearTimeout(testRunTimerRef.current);
    testRunTimerRef.current = window.setTimeout(() => {
      testRunTimerRef.current = 0;
      setTestRunState("done");
      playSound("found");
    }, 450);
  };

  return (
    <div
      data-no-lens="true"
      className="flex w-full min-w-0 flex-col overflow-hidden rounded-[16px] border border-white/[0.08] bg-[#0b0b0d] text-[#f4f4f5]"
    >
      {/* Top Action Bar */}
      <div className="relative z-20 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] bg-[#101012] px-3.5 py-2.5">
        <div className="text-[11.5px] font-medium text-[#a1a1aa]">
          {fixedMode === "planner" && "Click nodes to toggle selection · Hover Build App to preview"}
          {fixedMode === "group" &&
            "Drag a marquee box over 2+ Image nodes → drag the right-edge Image handle onto Compositor 1"}
          {fixedMode === "lod" && "Zoom presets switch LOD tiers · Click any node for 1/z toolbar"}
          {fixedMode === "presets" && "Starter workflow presets · Click inside nodes to interact"}
        </div>

        {fixedMode === "planner" && (
          <div className="relative inline-flex items-center">
            <button
              type="button"
              aria-pressed={builderOpen}
              onPointerEnter={(e) => {
                if (e.pointerType !== "mouse") return;
                setHoverBuild(true);
                playSound("tick");
              }}
              onPointerLeave={(e) => {
                if (e.pointerType !== "mouse") return;
                setHoverBuild(false);
              }}
              onClick={() => {
                setBuilderOpen((v) => !v);
                setHasClickedBuild(true);
                setPublished(false);
                playSound("click");
              }}
              className={`cursor-pointer rounded-full border px-3 py-1 text-[11px] font-medium transition-[color,background-color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:active:scale-100 ${
                builderOpen || hoverBuild
                  ? "border-[#8b5cf6] bg-[#2a1f47] text-[#e9d5ff]"
                  : "border-[#6d4aff]/40 bg-[#1a1528] text-[#c4b5fd] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[#8b5cf6]"
              }`}
            >
              {builderOpen ? "Close App Builder" : "Build App"}
            </button>

            {/* Handwritten hover/click nudge anchored below Build App in open canvas space */}
            <div
              aria-hidden="true"
              className={`b-click pointer-events-none absolute top-[calc(100%+10px)] right-3 z-30 flex items-end gap-1.5 transition-[opacity,transform,filter] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transform-none motion-reduce:filter-none ${
                nudgeInView ? "is-on" : ""
              } ${
                hoverBuild || builderOpen || hasClickedBuild
                  ? "translate-y-[-4px] scale-[0.96] opacity-0 blur-[2px]"
                  : "translate-y-0 scale-100 opacity-100 blur-0"
              }`}
            >
              <span
                className="b-click-text whitespace-nowrap !text-[19px] sm:!text-[21px]"
                style={{ transform: "rotate(-4deg)" }}
              >
                Hover or click me
              </span>
              <svg
                width="38"
                height="32"
                viewBox="0 0 38 32"
                className="mb-1 shrink-0 overflow-visible"
              >
                <path className="b-click-line" d="M 3 27 Q 24 25 29 5" />
                <path className="b-click-head" d="M 23 11 L 29 4 L 34 11" />
              </svg>
            </div>
          </div>
        )}

        {fixedMode === "group" && wiredGroupSources.length > 0 && (
          <button
            type="button"
            onClick={() => {
              setWiredGroupSources([]);
              setGroupSelectedIds([]);
              setGroupFeedback(null);
              playSound("tick");
            }}
            className="cursor-pointer rounded-full border border-white/15 bg-[#161619] px-3 py-1 text-[11px] font-medium text-[#d4d4d8] transition-[color,border-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-white/30 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#f4f4f5] active:scale-[0.96] motion-reduce:active:scale-100"
          >
            Reset slots
          </button>
        )}

        {fixedMode === "lod" && (
          <div className="inline-flex items-center gap-1 rounded-full border border-white/[0.08] bg-[#161619] p-0.5 font-mono text-[10.5px] tabular-nums">
            {[
              { label: "25%", z: 0.25 },
              { label: "55%", z: 0.55 },
              { label: "100%", z: 1.0 },
            ].map((p) => {
              const active = Math.abs(liveZoom - p.z) < 0.08;
              return (
              <button
                key={p.label}
                type="button"
                aria-pressed={active}
                onClick={() => handleSetZoom(p.z)}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:active:scale-100 ${
                  active
                    ? "bg-[#f4f4f5] text-[#0b0b0d]"
                    : "text-[#a1a1aa] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#f4f4f5]"
                }`}
              >
                {p.label}
              </button>
              );
            })}
          </div>
        )}

        {fixedMode === "presets" && (
          <div className="inline-flex flex-wrap items-center gap-1 rounded-full border border-white/[0.08] bg-[#161619] p-0.5 text-[10.5px]">
            {(Object.keys(STARTER_PRESETS) as StarterPresetKey[]).map((key) => (
              <button
                key={key}
                type="button"
                aria-pressed={activePreset === key}
                onClick={() => {
                  setActivePreset(key);
                  playSound("tick");
                }}
                className={`cursor-pointer rounded-full px-2.5 py-0.5 transition-[color,background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:active:scale-100 ${
                  activePreset === key
                    ? "bg-[#f4f4f5] font-medium text-[#0b0b0d]"
                    : "text-[#a1a1aa] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#f4f4f5]"
                }`}
              >
                {STARTER_PRESETS[key].label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Canvas + Optional App Builder Drawer */}
      <div className="relative flex min-w-0 flex-1 flex-col md:flex-row">
        <div ref={canvasWrapRef} className={`relative w-full min-w-0 shrink-0 md:flex-1 ${heightClass}`}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={NODE_TYPES}
            edgeTypes={EDGE_TYPES}
            fitView
            fitViewOptions={fitOptions}
            minZoom={0.18}
            maxZoom={1.4}
            selectionOnDrag={fixedMode === "group" && !isCoarsePointer}
            selectionMode={SelectionMode.Partial}
            panOnDrag={false}
            panOnScroll={false}
            onNodesChange={fixedMode === "group" ? handleGroupNodesChange : undefined}
            zoomOnScroll={false}
            zoomOnPinch={!isCoarsePointer}
            zoomOnDoubleClick={false}
            nodesDraggable={!isCoarsePointer}
            nodesConnectable={!isCoarsePointer}
            preventScrolling={false}
            proOptions={{ hideAttribution: true }}
            onMove={(_evt, viewport: Viewport) => {
              if (fixedMode === "lod") setLiveZoom(viewport.zoom);
            }}
            className="bg-[#0b0b0d]"
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={20}
              size={1}
              color="rgba(255,255,255,0.12)"
            />

            {/* Real ImagineArt GroupSelectionHandle (NodeToolbar anchored to selection right edge) */}
            {fixedMode === "group" && groupEligibility.hasContext && (
              <NodeToolbar
                nodeId={groupSelectedIds}
                isVisible
                position={Position.Right}
                offset={10}
              >
                {groupEligibility.eligible ? (
                  <div className="relative flex items-center">
                    <div
                      role="button"
                      tabIndex={0}
                      aria-label={`Drag ${groupEligibility.imageIds.length} selected Image outputs to connect`}
                      onPointerDown={startGroupHandleDrag}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          const ordered = [...groupEligibility.imageIds].sort(
                            (a, b) => (GROUP_NODE_POS[a]?.y ?? 0) - (GROUP_NODE_POS[b]?.y ?? 0)
                          );
                          setWiredGroupSources(ordered);
                          setGroupSelectedIds([]);
                          setGroupFeedback(
                            `Wired ${ordered.length} Image nodes → auto-spawned empty Image ${ordered.length + 1} slot`
                          );
                          playSound("found");
                        }
                      }}
                      className="nodrag nopan pointer-events-auto relative flex size-12 touch-none cursor-crosshair items-center justify-center focus-visible:outline-2 focus-visible:outline-[#fcb84a]"
                    >
                      <span
                        style={{
                          boxShadow: !groupDrag
                            ? "0 0 0 5px rgba(255,59,48,0.28)"
                            : "0 0 0 6px rgba(252,184,74,0.3)",
                        }}
                        className="flex size-[22px] items-center justify-center rounded-full border-2 border-[#0b0b0d] bg-[#fcb84a] text-[#0b0b0d] transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:scale-110"
                      >
                        <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                          <circle cx="8" cy="8" r="4.4" fill="currentColor" />
                        </svg>
                      </span>
                      <span className="pointer-events-none absolute left-11 whitespace-nowrap text-[11px] font-medium text-[#e4e4e7]">
                        Image
                      </span>
                    </div>

                    {/* Stage 2 Signal Red editorial drafting guide */}
                    {!groupDrag && wiredGroupSources.length === 0 && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute top-1/2 left-10 -translate-y-1/2"
                      >
                        <svg width="90" height="44" viewBox="0 0 90 44" fill="none" className="overflow-visible">
                          <path
                            d="M 8 22 C 30 22, 54 22, 82 22"
                            stroke="#ff3b30"
                            strokeWidth="1.25"
                            strokeDasharray="4 4"
                          />
                          <path
                            d="M 76 18 L 83 22 L 76 26"
                            stroke="#ff3b30"
                            strokeWidth="1.25"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                        <div className="absolute -top-7 left-0 whitespace-nowrap rounded-full border border-[#ff3b30]/70 bg-[#141417]/95 px-2.5 py-0.5 font-mono text-[9.5px] font-medium text-[#ff3b30] shadow-md">
                          02 · Drag handle → Compositor
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-full border border-white/15 bg-[#161619]/95 px-2.5 py-1 text-[10px] text-[#a1a1aa] shadow-md">
                    <span className="h-3 w-3 rounded-full bg-white/30" />
                    <span>Select nodes with the same output type</span>
                  </div>
                )}
              </NodeToolbar>
            )}

            {/* Flow-space ViewportPortal: Stage 1 Red Marquee Guide + Live Converging Multi-Curve Fan */}
            {fixedMode === "group" && (
              <ViewportPortal>
                {/* Stage 1 Signal Red Marquee Drafting Guide (pill anchored at mid-right in open space — never clips top/bottom) */}
                {!groupEligibility.hasContext && wiredGroupSources.length === 0 && !groupDrag && (
                  <div
                    aria-hidden="true"
                    style={{ left: 16, top: 44, width: 268, height: 396 }}
                    className="pointer-events-none absolute rounded-[22px] border border-dashed border-[#ff3b30]/80 bg-[#ff3b30]/[0.03]"
                  >
                    <div className="absolute top-1/2 left-[calc(100%+4px)] flex -translate-y-1/2 items-center gap-1.5">
                      <span className="h-px w-5 bg-[#ff3b30]/80" />
                      <div className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-[#ff3b30]/70 bg-[#141417]/95 px-2.5 py-0.5 font-mono text-[9.5px] font-medium tracking-[0.03em] text-[#ff3b30] shadow-md">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#ff3b30]" />
                        <span>01 · Drag box to select 2+ Image nodes</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Live GroupDragPreview: N separate amber Bezier curves converging at cursor/snap */}
                {groupDrag && (
                  <svg
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 left-0 z-50 overflow-visible"
                  >
                    {groupDrag.sources.map((pt) => {
                      const [path] = getBezierPath({
                        sourceX: pt.x,
                        sourceY: pt.y,
                        targetX: groupDrag.cursorFlowX,
                        targetY: groupDrag.cursorFlowY,
                        sourcePosition: Position.Right,
                        targetPosition: Position.Left,
                      });
                      return (
                        <path
                          key={pt.id}
                          d={path}
                          fill="none"
                          stroke="#fcb84a"
                          strokeWidth={2}
                          strokeLinecap="round"
                        />
                      );
                    })}
                    <circle
                      cx={groupDrag.cursorFlowX}
                      cy={groupDrag.cursorFlowY}
                      r={groupDrag.snappedToCompositor ? 6 : 4}
                      fill="#fcb84a"
                    />
                  </svg>
                )}
              </ViewportPortal>
            )}
          </ReactFlow>
        </div>

        {fixedMode === "planner" && builderOpen && (
          <div className="flex w-full shrink-0 flex-col justify-between gap-4 border-t border-white/[0.08] bg-[#121215] p-4 md:w-[236px] md:border-t-0 md:border-l">
            <div className="space-y-4">
              <div className="flex items-center justify-between text-[11px] font-medium text-[#a1a1aa]">
                <span>App Builder</span>
                <span className="font-mono text-[10px] text-[#c4b5fd]">Pre-marked</span>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] text-[#a1a1aa]">Inferred inputs</div>
                <div className="flex flex-wrap gap-1.5">
                  {plan.inputs.map((id) => (
                    <span
                      key={id}
                      className="rounded-md border border-[#8b5cf6]/35 bg-[#8b5cf6]/12 px-2 py-0.5 font-mono text-[10px] text-[#ddd6fe]"
                    >
                      {id}
                    </span>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] text-[#a1a1aa]">Inferred outputs</div>
                <div className="flex flex-wrap gap-1.5">
                  {plan.outputs.map((id) => (
                    <span
                      key={id}
                      className="rounded-md border border-[#f59e0b]/35 bg-[#f59e0b]/12 px-2 py-0.5 font-mono text-[10px] text-[#fde68a]"
                    >
                      {id}
                    </span>
                  ))}
                </div>
              </div>

              <p className="text-[11.5px] leading-[1.5] text-[#8e8e93]">
                Wired edges and wireless bindings are traversed by the same planner used on hover.
              </p>
            </div>

            <div className="space-y-2">
              <button
                type="button"
                disabled={testRunState === "running"}
                aria-busy={testRunState === "running"}
                onClick={handleTestRun}
                className="pressable w-full cursor-pointer rounded-full border border-white/12 bg-[#1c1c20] py-2 text-[11.5px] font-medium text-[#f4f4f5] enabled:[@media(hover:hover)_and_(pointer:fine)]:hover:border-white/25 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {testRunState === "running"
                  ? "Running test…"
                  : testRunState === "done"
                  ? "Test run passed"
                  : "Run test in editor"}
              </button>
              <button
                type="button"
                aria-pressed={published}
                onClick={() => {
                  setPublished(true);
                  playSound("found");
                }}
                className="pressable w-full cursor-pointer rounded-full bg-[#f4f4f5] py-2 text-[11.5px] font-medium text-[#0b0b0d] [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-90"
              >
                {published ? "Published to Apps" : "Publish app"}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Clean bottom status bar outside canvas (zero node overlap) */}
      <div
        role="status"
        aria-live="polite"
        className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.07] bg-[#101012] px-3.5 py-2 text-[11px] text-[#a1a1aa]"
      >
        {fixedMode === "planner" && (
          <>
            <div className="flex items-center gap-2">
              <span className="tabular-nums text-[#c4b5fd]">
                {plan.inputs.length} {plan.inputs.length === 1 ? "input" : "inputs"}
              </span>
              <span className="text-white/20">·</span>
              <span className="tabular-nums text-[#fcd34d]">
                {plan.outputs.length} {plan.outputs.length === 1 ? "output" : "outputs"}
              </span>
            </div>
            <span className="text-[#a1a1aa]">Wireless bindings included in dependency walk</span>
          </>
        )}
        {fixedMode === "group" && (
          <>
            <span
              className={
                wiredGroupSources.length > 0 ? "text-[#fcd34d]" : "text-[#d4d4d8]"
              }
            >
              {groupFeedback ??
                (groupEligibility.eligible
                  ? `${groupEligibility.imageIds.length} Image nodes selected — drag the right-edge Image handle to Compositor 1`
                  : "Drag a selection box over Image 1–3 to reveal the group connection handle")}
            </span>
            <span className="text-[#a1a1aa]">
              {groupDrag
                ? "Unsupported Sound Effects 1 & Text handle dimmed"
                : "Shift+click or marquee drag supported"}
            </span>
          </>
        )}
        {fixedMode === "lod" && (
          <>
            <span className="font-mono tabular-nums text-[#f4f4f5]">
              Zoom {Math.round(liveZoom * 100)}% · Tier {lodInfo.tier} ({lodInfo.res})
            </span>
            <span className="text-[#a1a1aa]">Toolbar counter-scaled at 1/z</span>
          </>
        )}
        {fixedMode === "presets" && (
          <>
            <span className="text-[#f4f4f5]">{STARTER_PRESETS[activePreset].label}</span>
            <span className="text-[#a1a1aa]">Starter graph hydrated + fitted to viewport</span>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Exported Showcase: Compact on Home, 4 Dedicated Sections on Case Study ─ */

const EXPANDED_SECTIONS: {
  index: string;
  mode: PlaygroundMode;
  title: string;
  summary: string;
  height: string;
}[] = [
  {
    index: "01",
    mode: "planner",
    title: "Intelligently Build App & Selection Graph Planner",
    summary:
      "Select any subset of nodes and hover Build App. The planner walks wired edges and wireless bindings to infer entry inputs and terminal outputs before opening the pre-marked App Builder.",
    height: "h-[460px] md:h-[500px]",
  },
  {
    index: "02",
    mode: "group",
    title: "Group Connections & Auto-Slot Expansion",
    summary:
      "Wire an entire section or multi-selected batch onto a target node in one gesture. Compatible handles expand up to the node's slot cap while mismatched port types are filtered out.",
    height: "h-[460px] md:h-[500px]",
  },
  {
    index: "03",
    mode: "lod",
    title: "Zoom-Aware LOD & High-Density Canvas (10k nodes · 120fps)",
    summary:
      "Image and video nodes switch resolution tiers only when crossing zoom thresholds (Minimal, Simple, Full), while floating node toolbars counter-scale at 1/z to stay crisp at any zoom.",
    height: "h-[380px] md:h-[420px]",
  },
  {
    index: "04",
    mode: "presets",
    title: "Starter Presets & Interactive Media Nodes",
    summary:
      "Categorized workflow presets hydrate onto the canvas and fit to view. Click controls directly inside Storyboard, Ad Maker, Compositor, Sound Effects, and Combine A/V nodes.",
    height: "h-[400px] md:h-[440px]",
  },
];

export function AppBuilderShowcase({
  mode = "compact",
}: {
  mode?: "compact" | "expanded";
}) {
  if (mode === "compact") {
    return (
      <ReactFlowProvider>
        <StandaloneWorkflowCanvas fixedMode="planner" heightClass="h-[360px]" />
      </ReactFlowProvider>
    );
  }

  return (
    <ReactFlowProvider>
      <StandaloneWorkflowCanvas fixedMode="planner" heightClass={EXPANDED_SECTIONS[0].height} />
    </ReactFlowProvider>
  );
}

/** Sections 02–04: rendered lower on the case-study page, beside the narrative. */
export function AppBuilderDeepDives() {
  return <AppBuilderSections sections={EXPANDED_SECTIONS.slice(1)} />;
}

function AppBuilderSections({ sections }: { sections: typeof EXPANDED_SECTIONS }) {
  return (
    <div className="space-y-12">
      {sections.map((sec) => (
        <div key={sec.mode} className="space-y-5 [&:not(:first-child)]:border-t [&:not(:first-child)]:border-[var(--line)] [&:not(:first-child)]:pt-12">
          <div className="max-w-[68ch] space-y-2">
            <span className="measure block tabular-nums text-[var(--accent-deep)]">{sec.index}</span>
            <h3 className="font-display text-xl font-medium leading-[1.2] tracking-[-0.015em] text-[var(--ink)] md:text-2xl">
              {sec.title}
            </h3>
            <p className="text-[0.95rem] leading-relaxed text-[var(--ink-2)]">{sec.summary}</p>
          </div>
          <ReactFlowProvider>
            <StandaloneWorkflowCanvas fixedMode={sec.mode} heightClass={sec.height} />
          </ReactFlowProvider>
        </div>
      ))}
    </div>
  );
}
