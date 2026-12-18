"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { playSound } from "@/lib/sound";
import { CheckIcon } from "@/components/ui/Icons";
import { KindredCapArt, KindredMark } from "./KindredArtwork";

interface LayerItem {
  id: string;
  name: string;
  kind: "image" | "text" | "mark";
  x: number;
  y: number;
  w: number;
  h: number;
  opacity: number;
  blend: "normal" | "multiply" | "screen" | "overlay";
  visible: boolean;
}

const INITIAL_LAYERS: LayerItem[] = [
  {
    id: "cap",
    name: "Image 1 · Cap",
    kind: "image",
    x: 10,
    y: 12,
    w: 80,
    h: 64,
    opacity: 100,
    blend: "normal",
    visible: true,
  },
  {
    id: "mark",
    name: "Brand Emblem",
    kind: "mark",
    x: 74,
    y: 10,
    w: 16,
    h: 16,
    opacity: 90,
    blend: "normal",
    visible: true,
  },
  {
    id: "title",
    name: "Headline",
    kind: "text",
    x: 12,
    y: 80,
    w: 76,
    h: 12,
    opacity: 100,
    blend: "normal",
    visible: true,
  },
];

const CHECKER_BG: React.CSSProperties = {
  backgroundColor: "#e4e4e7",
  backgroundImage:
    "linear-gradient(45deg, #d4d4d8 25%, transparent 25%), linear-gradient(-45deg, #d4d4d8 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #d4d4d8 75%), linear-gradient(-45deg, transparent 75%, #d4d4d8 75%)",
  backgroundSize: "14px 14px",
  backgroundPosition: "0 0, 0 7px, 7px -7px, -7px 0",
};

const DOT_BG: React.CSSProperties = {
  backgroundColor: "#0d0d10",
  backgroundImage: "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
  backgroundSize: "18px 18px",
};

function AlignIcon({
  axis,
}: {
  axis: "left" | "cx" | "right" | "top" | "cy" | "bottom";
}) {
  const p = {
    width: 13,
    height: 13,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  switch (axis) {
    case "left":
      return (
        <svg {...p}>
          <path d="M2.5 2v12" />
          <rect x="5" y="4" width="8" height="3" rx="0.8" />
          <rect x="5" y="9" width="5" height="3" rx="0.8" />
        </svg>
      );
    case "cx":
      return (
        <svg {...p}>
          <path d="M8 2v12" />
          <rect x="3.5" y="4" width="9" height="3" rx="0.8" />
          <rect x="5" y="9" width="6" height="3" rx="0.8" />
        </svg>
      );
    case "right":
      return (
        <svg {...p}>
          <path d="M13.5 2v12" />
          <rect x="3" y="4" width="8" height="3" rx="0.8" />
          <rect x="6" y="9" width="5" height="3" rx="0.8" />
        </svg>
      );
    case "top":
      return (
        <svg {...p}>
          <path d="M2 2.5h12" />
          <rect x="4" y="5" width="3" height="8" rx="0.8" />
          <rect x="9" y="5" width="3" height="5" rx="0.8" />
        </svg>
      );
    case "cy":
      return (
        <svg {...p}>
          <path d="M2 8h12" />
          <rect x="4" y="3.5" width="3" height="9" rx="0.8" />
          <rect x="9" y="5" width="3" height="6" rx="0.8" />
        </svg>
      );
    case "bottom":
      return (
        <svg {...p}>
          <path d="M2 13.5h12" />
          <rect x="4" y="3" width="3" height="8" rx="0.8" />
          <rect x="9" y="6" width="3" height="5" rx="0.8" />
        </svg>
      );
  }
}

export function CompositorPlate({ compact = false }: { compact?: boolean }) {
  const [layers, setLayers] = useState<LayerItem[]>(INITIAL_LAYERS);
  const [history, setHistory] = useState<LayerItem[][]>([]);
  const [selectedId, setSelectedId] = useState<string>("cap");
  const [transparentBg, setTransparentBg] = useState<boolean>(false);
  const [snapV, setSnapV] = useState(false);
  const [snapH, setSnapH] = useState(false);

  const boardRef = useRef<HTMLDivElement | null>(null);
  const dragAbortRef = useRef<AbortController | null>(null);
  const selected = layers.find((l) => l.id === selectedId) ?? layers[0];

  useEffect(
    () => () => {
      dragAbortRef.current?.abort();
    },
    []
  );

  const pushHistory = useCallback((snapshot: LayerItem[]) => {
    setHistory((prev) => [...prev.slice(-19), snapshot]);
  }, []);

  const updateLayer = useCallback(
    (id: string, patch: Partial<LayerItem>) => {
      setLayers((prev) =>
        prev.map((l) => (l.id === id ? { ...l, ...patch } : l))
      );
    },
    []
  );

  const startDrag = useCallback(
    (e: React.PointerEvent, layer: LayerItem) => {
      e.stopPropagation();
      e.preventDefault();
      setSelectedId(layer.id);
      const rect = boardRef.current?.getBoundingClientRect();
      if (!rect || rect.width <= 0 || rect.height <= 0) return;

      pushHistory(layers);
      dragAbortRef.current?.abort();
      const ac = new AbortController();
      dragAbortRef.current = ac;

      const startX = e.clientX;
      const startY = e.clientY;
      const origX = layer.x;
      const origY = layer.y;

      const onMove = (ev: PointerEvent) => {
        const dxPct = ((ev.clientX - startX) / rect.width) * 100;
        const dyPct = ((ev.clientY - startY) / rect.height) * 100;
        let nx = Math.max(0, Math.min(100 - layer.w, origX + dxPct));
        let ny = Math.max(0, Math.min(100 - layer.h, origY + dyPct));

        const cx = nx + layer.w / 2;
        const cy = ny + layer.h / 2;
        const hitV = Math.abs(cx - 50) < 2.5;
        const hitH = Math.abs(cy - 50) < 2.5;
        if (hitV) nx = 50 - layer.w / 2;
        if (hitH) ny = 50 - layer.h / 2;
        setSnapV(hitV);
        setSnapH(hitH);

        updateLayer(layer.id, {
          x: Math.round(nx * 10) / 10,
          y: Math.round(ny * 10) / 10,
        });
      };

      const onUp = () => {
        setSnapV(false);
        setSnapH(false);
        ac.abort();
      };

      window.addEventListener("pointermove", onMove, { signal: ac.signal });
      window.addEventListener("pointerup", onUp, { signal: ac.signal });
      window.addEventListener("pointercancel", onUp, { signal: ac.signal });
    },
    [layers, pushHistory, updateLayer]
  );

  const alignSelected = (
    axis: "left" | "cx" | "right" | "top" | "cy" | "bottom"
  ) => {
    playSound("tick");
    if (!selected) return;
    pushHistory(layers);
    if (axis === "left") updateLayer(selected.id, { x: 4 });
    if (axis === "cx") updateLayer(selected.id, { x: (100 - selected.w) / 2 });
    if (axis === "right") updateLayer(selected.id, { x: 96 - selected.w });
    if (axis === "top") updateLayer(selected.id, { y: 4 });
    if (axis === "cy") updateLayer(selected.id, { y: (100 - selected.h) / 2 });
    if (axis === "bottom") updateLayer(selected.id, { y: 96 - selected.h });
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    playSound("tick");
    setLayers(history[history.length - 1]);
    setHistory((prev) => prev.slice(0, -1));
  };

  return (
    <div
      className={`grid w-full grid-cols-1 overflow-hidden bg-[#121215] text-[#f4f4f5] select-none ${
        compact
          ? "h-[370px] md:grid-cols-[152px_1fr_176px]"
          : "min-h-[480px] md:aspect-[16/9] md:grid-cols-[204px_1fr_232px]"
      }`}
    >
      {/* Mobile Compact Layer Strip (<md) */}
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] bg-[#151518] px-3 py-2 md:hidden">
        <div className="flex flex-wrap items-center gap-1">
          {layers.map((l) => (
            <button
              key={l.id}
              type="button"
              aria-pressed={l.id === selectedId}
              onClick={() => {
                playSound("tick");
                setSelectedId(l.id);
              }}
              className={`pressable cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-medium ${
                l.id === selectedId
                  ? "bg-white text-[#111111]"
                  : "bg-white/[0.06] text-[#a1a1aa] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.12] [@media(hover:hover)_and_(pointer:fine)]:hover:text-white"
              }`}
            >
              {l.name}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-pressed={transparentBg}
          onClick={() => {
            playSound("found");
            setTransparentBg((v) => !v);
          }}
          className="pressable shrink-0 cursor-pointer rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-1 font-mono text-[10px] text-[#e4e4e7] [@media(hover:hover)_and_(pointer:fine)]:hover:border-white/30 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.12]"
        >
          {transparentBg ? "Show BG" : "Cutout"}
        </button>
      </div>

      {/* Left: Layers Panel (md+) */}
      <aside
        className={`hidden flex-col border-r border-white/[0.08] bg-[#151518] md:flex ${
          compact ? "p-2.5" : "p-3"
        }`}
      >
        <div className={compact ? "mb-2 flex items-center justify-between" : "mb-3 flex items-center justify-between"}>
          <span className="text-[12px] font-semibold tracking-[-0.01em]">
            Layers
          </span>
          <span className="font-mono text-[9.5px] tabular-nums text-[#a1a1aa]">
            2048×2048
          </span>
        </div>

        <div className="mb-1.5 flex items-center gap-1.5 rounded-[7px] px-2 py-1 text-[11px] text-[#a1a1aa]">
          <span aria-hidden="true" className="font-mono text-[10px] text-[#a1a1aa]">#</span>
          <span>Artboard</span>
        </div>

        <div className="space-y-1 pl-1.5">
          {[...layers].reverse().map((layer) => {
            const active = layer.id === selectedId;
            return (
              <div
                key={layer.id}
                className={`flex items-center justify-between gap-1 rounded-[7px] px-1.5 py-1 text-[11px] transition-colors ${
                  active
                    ? "bg-white/[0.11] text-[#f4f4f5]"
                    : "text-[#a1a1aa] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.05] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#e4e4e7]"
                }`}
              >
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    playSound("tick");
                    setSelectedId(layer.id);
                  }}
                  className="pressable min-w-0 flex-1 cursor-pointer truncate px-0.5 py-0.5 text-left font-medium"
                >
                  {layer.name}
                </button>
                <button
                  type="button"
                  aria-pressed={layer.visible}
                  aria-label={`Toggle ${layer.name} visibility`}
                  onClick={() => {
                    playSound("tick");
                    updateLayer(layer.id, { visible: !layer.visible });
                  }}
                  className="pressable inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded text-[#a1a1aa] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.08] [@media(hover:hover)_and_(pointer:fine)]:hover:text-white"
                >
                  {layer.visible ? (
                    <Eye size={14} strokeWidth={1.6} absoluteStrokeWidth aria-hidden="true" />
                  ) : (
                    <EyeOff size={14} strokeWidth={1.6} absoluteStrokeWidth aria-hidden="true" />
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-auto border-t border-white/[0.07] pt-2 font-mono text-[9.5px] text-[#a1a1aa]">
          5px snap guides
        </div>
      </aside>

      {/* Center: Dotted Stage + Interactive Artboard */}
      <div
        style={DOT_BG}
        className={`relative flex items-center justify-center ${
          compact ? "min-h-0 px-4 pt-3 pb-11" : "min-h-[340px] p-5 sm:p-8"
        }`}
      >
        <div
          ref={boardRef}
          style={
            transparentBg
              ? CHECKER_BG
              : {
                  background:
                    "linear-gradient(155deg, #ebe6dc 0%, #dcd3c4 100%)",
                }
          }
          className={`relative aspect-square w-full overflow-hidden rounded-[4px] shadow-[0_24px_60px_rgba(0,0,0,0.65)] ${
            compact ? "max-w-[208px]" : "max-w-[340px] sm:max-w-[380px]"
          }`}
        >
          {/* 5px Smart Center Alignment Guides */}
          {snapV && (
            <div className="pointer-events-none absolute inset-y-0 left-1/2 z-30 w-px bg-[#ff3b30]" />
          )}
          {snapH && (
            <div className="pointer-events-none absolute inset-x-0 top-1/2 z-30 h-px bg-[#ff3b30]" />
          )}

          {layers.map((layer) => {
            if (!layer.visible) return null;
            const isSel = layer.id === selectedId;
            return (
              <div
                key={layer.id}
                onPointerDown={(e) => startDrag(e, layer)}
                style={{
                  left: `${layer.x}%`,
                  top: `${layer.y}%`,
                  width: `${layer.w}%`,
                  height: `${layer.h}%`,
                  opacity: layer.opacity / 100,
                  mixBlendMode: layer.blend,
                }}
                className={`absolute cursor-grab touch-none active:cursor-grabbing ${
                  isSel
                    ? "ring-[1.5px] ring-[#3b82f6]"
                    : "[@media(hover:hover)_and_(pointer:fine)]:hover:ring-1 [@media(hover:hover)_and_(pointer:fine)]:hover:ring-[#3b82f6]/50"
                }`}
              >
                {layer.kind === "image" && (
                  <KindredCapArt className="h-full w-full" />
                )}
                {layer.kind === "mark" && (
                  <div className="flex h-full w-full items-center justify-center">
                    <KindredMark size={40} />
                  </div>
                )}
                {layer.kind === "text" && (
                  <div className="flex h-full w-full items-center justify-center font-mono text-[13px] font-bold tracking-[0.18em] text-[#1c1917] sm:text-[15px]">
                    STUDIO EDITION
                  </div>
                )}

                {isSel && (
                  <>
                    <span className="pointer-events-none absolute -top-1 -left-1 size-2 rounded-[2px] border border-[#3b82f6] bg-white" />
                    <span className="pointer-events-none absolute -top-1 -right-1 size-2 rounded-[2px] border border-[#3b82f6] bg-white" />
                    <span className="pointer-events-none absolute -bottom-1 -left-1 size-2 rounded-[2px] border border-[#3b82f6] bg-white" />
                    <span className="pointer-events-none absolute -right-1 -bottom-1 size-2 rounded-[2px] border border-[#3b82f6] bg-white" />
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Bottom Floating Canvas Pill */}
        <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-[#1a1a1f]/95 px-3 py-1 font-mono text-[11px] tabular-nums text-[#d4d4d8] shadow-lg backdrop-blur-md">
          <button
            type="button"
            disabled={history.length === 0}
            onClick={handleUndo}
            className="pressable inline-flex min-h-[24px] cursor-pointer items-center px-1 text-[#a1a1aa] enabled:[@media(hover:hover)_and_(pointer:fine)]:hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
          >
            Undo
          </button>
          <span aria-hidden="true" className="text-white/20">·</span>
          <span>62%</span>
          <span aria-hidden="true" className="text-white/20">·</span>
          <button
            type="button"
            onClick={() => {
              playSound("tick");
              setLayers(INITIAL_LAYERS);
              setHistory([]);
              setTransparentBg(false);
            }}
            className="pressable inline-flex min-h-[24px] cursor-pointer items-center px-1 text-[#a1a1aa] [@media(hover:hover)_and_(pointer:fine)]:hover:text-white"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Right: Properties Panel (md+, zero scrollbars) */}
      <aside
        className={`hidden flex-col justify-between border-l border-white/[0.08] bg-[#151518] text-[11px] md:flex ${
          compact ? "p-2.5" : "p-3 text-[11.5px]"
        }`}
      >
        <div className={compact ? "space-y-2" : "space-y-3"}>
          <div className={`flex items-center justify-between border-b border-white/[0.08] ${compact ? "pb-1.5" : "pb-2"}`}>
            <span className="truncate font-semibold text-[#f4f4f5]">
              {selected.name}
            </span>
            <span className="font-mono text-[9.5px] text-[#a1a1aa]">Layer</span>
          </div>

          {/* Crisp SVG Alignment Row */}
          <div>
            <p className="mb-1 text-[10px] text-[#a1a1aa]">Alignment</p>
            <div className="grid grid-cols-6 gap-1">
              {(
                [
                  ["left", "Align left"],
                  ["cx", "Align horizontal center"],
                  ["right", "Align right"],
                  ["top", "Align top"],
                  ["cy", "Align vertical center"],
                  ["bottom", "Align bottom"],
                ] as const
              ).map(([axis, label]) => (
                  <button
                    key={axis}
                    type="button"
                    onClick={() => alignSelected(axis)}
                    aria-label={label}
                    className={`pressable flex cursor-pointer items-center justify-center rounded-[5px] border border-white/[0.08] bg-white/[0.04] text-[#d4d4d8] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.12] [@media(hover:hover)_and_(pointer:fine)]:hover:text-white ${
                      compact ? "h-6" : "h-7"
                    }`}
                  >
                    <AlignIcon axis={axis} />
                  </button>
                )
              )}
            </div>
          </div>

          {/* Position & Dimension */}
          <div className={`grid grid-cols-2 gap-1 font-mono tabular-nums ${compact ? "text-[10px]" : "gap-1.5 text-[11px]"}`}>
            <div className={`flex items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#101013] ${compact ? "px-2 py-1" : "px-2.5 py-1.5"}`}>
              <span className="text-[#a1a1aa]">X</span>
              <span>{Math.round(selected.x * 20.48)}</span>
            </div>
            <div className={`flex items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#101013] ${compact ? "px-2 py-1" : "px-2.5 py-1.5"}`}>
              <span className="text-[#a1a1aa]">Y</span>
              <span>{Math.round(selected.y * 20.48)}</span>
            </div>
            <div className={`flex items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#101013] ${compact ? "px-2 py-1" : "px-2.5 py-1.5"}`}>
              <span className="text-[#a1a1aa]">W</span>
              <span>{Math.round(selected.w * 20.48)}</span>
            </div>
            <div className={`flex items-center justify-between rounded-[6px] border border-white/[0.08] bg-[#101013] ${compact ? "px-2 py-1" : "px-2.5 py-1.5"}`}>
              <span className="text-[#a1a1aa]">H</span>
              <span>{Math.round(selected.h * 20.48)}</span>
            </div>
          </div>

          {/* Opacity */}
          <div>
            <div className="mb-0.5 flex items-center justify-between text-[10px]">
              <span className="text-[#a1a1aa]">Opacity</span>
              <span className="font-mono tabular-nums text-[#e4e4e7]">
                {selected.opacity}%
              </span>
            </div>
            <input
              type="range"
              min={15}
              max={100}
              value={selected.opacity}
              aria-label="Layer opacity"
              onChange={(e) =>
                updateLayer(selected.id, { opacity: Number(e.target.value) })
              }
              className="h-3.5 w-full accent-white"
            />
          </div>

          {/* Blend Modes */}
          <div>
            <p className="mb-1 text-[10px] text-[#a1a1aa]">Blend Mode</p>
            <div className="grid grid-cols-2 gap-1">
              {(["normal", "multiply", "screen", "overlay"] as const).map(
                (b) => (
                  <button
                    key={b}
                    type="button"
                    aria-pressed={selected.blend === b}
                    onClick={() => {
                      playSound("tick");
                      updateLayer(selected.id, { blend: b });
                    }}
                    className={`pressable cursor-pointer rounded-[5px] border px-1.5 text-[10px] capitalize ${
                      compact ? "py-0.5" : "py-1 text-[10.5px]"
                    } ${
                      selected.blend === b
                        ? "border-white/30 bg-white/[0.14] text-white"
                        : "border-white/[0.07] bg-white/[0.03] text-[#a1a1aa] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.08] [@media(hover:hover)_and_(pointer:fine)]:hover:text-white"
                    }`}
                  >
                    {b}
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        {/* AI Tools */}
        <div className={`border-t border-white/[0.08] ${compact ? "space-y-1 pt-2" : "space-y-1.5 pt-2.5"}`}>
          <p className="text-[10px] text-[#a1a1aa]">Tools</p>
          <button
            type="button"
            aria-pressed={transparentBg}
            onClick={() => {
              playSound("found");
              setTransparentBg((v) => !v);
            }}
            className={`pressable inline-flex w-full cursor-pointer items-center gap-1.5 rounded-[7px] border px-2 text-left font-medium ${
              compact ? "py-1 text-[10.5px]" : "py-1.5 text-[11px]"
            } ${
              transparentBg
                ? "border-[#94CC7A]/50 bg-[#94CC7A]/15 text-[#d9f99d]"
                : "border-white/10 bg-white/[0.05] text-[#e4e4e7] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.1]"
            }`}
          >
            {transparentBg ? (
              <>
                <CheckIcon size={11} />
                <span>Background Removed</span>
              </>
            ) : (
              "Remove Background"
            )}
          </button>
        </div>
      </aside>
    </div>
  );
}
