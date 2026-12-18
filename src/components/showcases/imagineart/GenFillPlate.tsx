"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { playSound } from "@/lib/sound";
import { KindredTeeArt } from "./KindredArtwork";

type Mode = "inpaint" | "outpaint";
type Tool = "brush" | "eraser";
type Pt = { x: number; y: number };
type Stroke = { tool: Tool; size: number; pts: Pt[] };
type Pad = { t: number; r: number; b: number; l: number };
type HandleEdge = "t" | "r" | "b" | "l" | "tl" | "tr" | "bl" | "br";

const CANVAS_W = 400;
const CANVAS_H = 320;
const DOT_BG: React.CSSProperties = {
  backgroundColor: "#0d0d10",
  backgroundImage: "radial-gradient(rgba(255,255,255,0.08) 1px, transparent 1px)",
  backgroundSize: "20px 20px",
};
const EASE = "ease-[cubic-bezier(0.23,1,0.32,1)]";

function ToolbarSvg({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function GenFillPlate({ compact = false }: { compact?: boolean }) {
  const [mode, setMode] = useState<Mode>("inpaint");
  const [tool, setTool] = useState<Tool>("brush");
  const [brushSize, setBrushSize] = useState<number>(30);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [redoStack, setRedoStack] = useState<Stroke[]>([]);
  const [draft, setDraft] = useState<Stroke | null>(null);
  const [cursor, setCursor] = useState<Pt | null>(null);
  const [pad, setPad] = useState<Pad>({ t: 0, r: 0, b: 0, l: 0 });
  const [prompt, setPrompt] = useState("");
  const [processing, setProcessing] = useState(false);
  const [inpainted, setInpainted] = useState(false);
  const [comparingOriginal, setComparingOriginal] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const dragAbortRef = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      dragAbortRef.current?.abort();
    },
    []
  );

  const toLocal = useCallback((clientX: number, clientY: number): Pt | null => {
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect || rect.width <= 0 || rect.height <= 0) return null;
    return {
      x: ((clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((clientY - rect.top) / rect.height) * CANVAS_H,
    };
  }, []);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (mode !== "inpaint" || processing) return;
      const pt = toLocal(e.clientX, e.clientY);
      if (!pt) return;
      e.currentTarget.setPointerCapture(e.pointerId);
      setCursor(pt);
      setDraft({ tool, size: brushSize, pts: [pt] });
    },
    [mode, processing, toLocal, tool, brushSize]
  );

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const pt = toLocal(e.clientX, e.clientY);
      if (pt) setCursor(pt);
      if (!draft || !pt) return;
      setDraft((prev) => (prev ? { ...prev, pts: [...prev.pts, pt] } : null));
    },
    [draft, toLocal]
  );

  const handlePointerUp = useCallback(() => {
    if (!draft) return;
    setStrokes((prev) => [...prev, draft]);
    setRedoStack([]);
    setDraft(null);
  }, [draft]);

  const handleUndo = useCallback(() => {
    if (strokes.length === 0) return;
    playSound("tick");
    const last = strokes[strokes.length - 1];
    setStrokes((prev) => prev.slice(0, -1));
    setRedoStack((prev) => [...prev, last]);
  }, [strokes]);

  const handleRedo = useCallback(() => {
    if (redoStack.length === 0) return;
    playSound("tick");
    const next = redoStack[redoStack.length - 1];
    setRedoStack((prev) => prev.slice(0, -1));
    setStrokes((prev) => [...prev, next]);
  }, [redoStack]);

  const startOutpaintDrag = useCallback(
    (e: React.PointerEvent, edge: HandleEdge) => {
      e.stopPropagation();
      e.preventDefault();
      dragAbortRef.current?.abort();
      const ac = new AbortController();
      dragAbortRef.current = ac;

      const startX = e.clientX;
      const startY = e.clientY;
      const orig = { ...pad };

      const onMove = (ev: PointerEvent) => {
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        const clampX = (v: number) => Math.max(0, Math.min(68, Math.round(v)));
        const clampY = (v: number) => Math.max(0, Math.min(44, Math.round(v)));
        setPad({
          t: edge.includes("t") ? clampY(orig.t - dy) : orig.t,
          b: edge.includes("b") ? clampY(orig.b + dy) : orig.b,
          l: edge.includes("l") ? clampX(orig.l - dx) : orig.l,
          r: edge.includes("r") ? clampX(orig.r + dx) : orig.r,
        });
      };

      const onUp = () => ac.abort();

      window.addEventListener("pointermove", onMove, { signal: ac.signal });
      window.addEventListener("pointerup", onUp, { signal: ac.signal });
      window.addEventListener("pointercancel", onUp, { signal: ac.signal });
    },
    [pad]
  );

  const handleRun = useCallback(() => {
    if (processing) return;
    playSound("found");
    setProcessing(true);
    setComparingOriginal(false);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setProcessing(false);
      setInpainted(true);
      setStrokes([]);
      setRedoStack([]);
      timerRef.current = null;
    }, 520);
  }, [processing]);

  const allStrokes = draft ? [...strokes, draft] : strokes;
  const outW = Math.round(1024 + (pad.l + pad.r) * 6);
  const outH = Math.round(820 + (pad.t + pad.b) * 6);

  return (
    <div
      style={DOT_BG}
      className={`relative flex w-full flex-col items-center justify-between overflow-hidden select-none ${
        compact
          ? "h-[370px] gap-2.5 px-3.5 py-3.5"
          : "min-h-[460px] gap-4 px-4 py-5 sm:min-h-[520px] md:aspect-[16/9] md:px-8 md:py-6"
      }`}
    >
      {/* Floating ImagineArt EditorToolbar */}
      <div className="z-20 flex max-w-full flex-wrap items-center justify-center gap-1 rounded-full border border-white/12 bg-[#1a1a1f]/95 p-1 text-[12px] text-[#e4e4e7] shadow-[0_12px_32px_rgba(0,0,0,0.5)] backdrop-blur-md">
        <div className="flex items-center rounded-full bg-white/[0.06] p-0.5">
          {(["inpaint", "outpaint"] as const).map((m) => {
            const active = mode === m;
            return (
              <button
                key={m}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  playSound("tick");
                  setMode(m);
                }}
                className={`cursor-pointer rounded-full px-3 py-1 text-[11.5px] font-medium capitalize transition-[background-color,color,transform] duration-150 ${EASE} active:scale-[0.96] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${
                  active
                    ? "bg-[#f4f4f5] text-[#111111]"
                    : "text-[#a1a1aa] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[#f4f4f5]"
                }`}
              >
                {m}
              </button>
            );
          })}
        </div>

        <span className="mx-1 hidden h-4 w-px bg-white/12 sm:block" aria-hidden="true" />

        <span className="hidden items-center gap-1.5 px-2 font-mono text-[11px] text-[#a1a1aa] sm:inline-flex">
          <span className="size-1.5 rounded-full bg-[#FCB84A]" />
          Nano Banana Pro
        </span>

        {mode === "inpaint" ? (
          <>
            <span className="mx-0.5 h-4 w-px bg-white/12" aria-hidden="true" />
            <button
              type="button"
              onClick={() => {
                playSound("tick");
                setTool("brush");
              }}
              aria-label="Brush tool"
              aria-pressed={tool === "brush"}
              className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 ${EASE} active:scale-[0.96] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${
                tool === "brush"
                  ? "bg-white text-[#111111]"
                  : "text-[#a1a1aa] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.08] [@media(hover:hover)_and_(pointer:fine)]:hover:text-white"
              }`}
            >
              <ToolbarSvg>
                <path d="M11.5 2.5l2 2-6.5 6.5-2.8.8.8-2.8 6.5-6.5z" />
              </ToolbarSvg>
            </button>
            <button
              type="button"
              onClick={() => {
                playSound("tick");
                setTool("eraser");
              }}
              aria-label="Eraser tool"
              aria-pressed={tool === "eraser"}
              className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-full transition-[background-color,color,transform] duration-150 ${EASE} active:scale-[0.96] motion-reduce:active:scale-100 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${
                tool === "eraser"
                  ? "bg-white text-[#111111]"
                  : "text-[#a1a1aa] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.08] [@media(hover:hover)_and_(pointer:fine)]:hover:text-white"
              }`}
            >
              <ToolbarSvg>
                <path d="M9.5 3.5l4 4-5.5 5.5H4.5l-2-2 7-7.5zM8 13h5.5" />
              </ToolbarSvg>
            </button>
            <button
              type="button"
              onClick={() => {
                playSound("tick");
                setBrushSize((s) => (s === 20 ? 30 : s === 30 ? 44 : 20));
              }}
              aria-label={`Brush size ${brushSize} pixels`}
              className={`cursor-pointer rounded-full px-2 py-1 font-mono text-[11px] tabular-nums text-[#a1a1aa] transition-[background-color,color,transform] duration-150 ${EASE} [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.08] [@media(hover:hover)_and_(pointer:fine)]:hover:text-white active:scale-[0.96] motion-reduce:active:scale-100`}
            >
              {brushSize}px
            </button>
            <button
              type="button"
              disabled={strokes.length === 0}
              onClick={handleUndo}
              aria-label="Undo mask stroke"
              className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-[#a1a1aa] transition-[background-color,color,transform] duration-150 ${EASE} enabled:[@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.08] enabled:[@media(hover:hover)_and_(pointer:fine)]:hover:text-white enabled:active:scale-[0.96] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-35`}
            >
              <ToolbarSvg>
                <path d="M3.5 6.5h6a3.5 3.5 0 1 1 0 7H8M6 4L3.5 6.5 6 9" />
              </ToolbarSvg>
            </button>
            <button
              type="button"
              disabled={redoStack.length === 0}
              onClick={handleRedo}
              aria-label="Redo mask stroke"
              className={`inline-flex size-7 cursor-pointer items-center justify-center rounded-full text-[#a1a1aa] transition-[background-color,color,transform] duration-150 ${EASE} enabled:[@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.08] enabled:[@media(hover:hover)_and_(pointer:fine)]:hover:text-white enabled:active:scale-[0.96] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-35`}
            >
              <ToolbarSvg>
                <path d="M12.5 6.5h-6a3.5 3.5 0 1 0 0 7H8M10 4l2.5 2.5L10 9" />
              </ToolbarSvg>
            </button>
          </>
        ) : (
          <>
            <span className="mx-0.5 h-4 w-px bg-white/12" aria-hidden="true" />
            {(
              [
                { label: "1:1", p: { t: 0, r: 0, b: 0, l: 0 } },
                { label: "16:9", p: { t: 0, r: 54, b: 0, l: 54 } },
                { label: "4:5", p: { t: 30, r: 0, b: 30, l: 0 } },
              ] as const
            ).map((preset) => (
              <button
                key={preset.label}
                type="button"
                aria-pressed={
                  pad.t === preset.p.t &&
                  pad.r === preset.p.r &&
                  pad.b === preset.p.b &&
                  pad.l === preset.p.l
                }
                onClick={() => {
                  playSound("tick");
                  setPad({ ...preset.p });
                }}
                className={`cursor-pointer rounded-full px-2.5 py-1 font-mono text-[11px] text-[#d4d4d8] transition-[background-color,color,transform] duration-150 ${EASE} [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.1] [@media(hover:hover)_and_(pointer:fine)]:hover:text-white active:scale-[0.96] motion-reduce:active:scale-100`}
              >
                {preset.label}
              </button>
            ))}
            <span className="hidden px-1.5 font-mono text-[10.5px] tabular-nums text-[#71717a] sm:inline">
              {outW}×{outH}
            </span>
          </>
        )}
      </div>

      {/* Center Artboard Stage */}
      <div className="relative flex min-h-0 flex-1 items-center justify-center">
        <div
          className="relative flex items-center justify-center rounded-[10px] border border-dashed bg-[#8b5cf6]/[0.07] transition-[padding,border-color] duration-150 motion-reduce:transition-none"
          style={{
            paddingTop: mode === "outpaint" ? pad.t : 0,
            paddingRight: mode === "outpaint" ? pad.r : 0,
            paddingBottom: mode === "outpaint" ? pad.b : 0,
            paddingLeft: mode === "outpaint" ? pad.l : 0,
            borderColor:
              mode === "outpaint" ? "rgba(139, 92, 246, 0.72)" : "transparent",
          }}
        >
          {/* 8 Outpaint Drag Handles (4 edges + 4 corners) */}
          {mode === "outpaint" && (
            <>
              <span onPointerDown={(e) => startOutpaintDrag(e, "l")} className="absolute top-1/2 -left-1.5 h-8 w-3 -translate-y-1/2 cursor-ew-resize touch-none rounded-full border border-[#8b5cf6] bg-white shadow" />
              <span onPointerDown={(e) => startOutpaintDrag(e, "r")} className="absolute top-1/2 -right-1.5 h-8 w-3 -translate-y-1/2 cursor-ew-resize touch-none rounded-full border border-[#8b5cf6] bg-white shadow" />
              <span onPointerDown={(e) => startOutpaintDrag(e, "t")} className="absolute -top-1.5 left-1/2 h-3 w-8 -translate-x-1/2 cursor-ns-resize touch-none rounded-full border border-[#8b5cf6] bg-white shadow" />
              <span onPointerDown={(e) => startOutpaintDrag(e, "b")} className="absolute -bottom-1.5 left-1/2 h-3 w-8 -translate-x-1/2 cursor-ns-resize touch-none rounded-full border border-[#8b5cf6] bg-white shadow" />
              <span onPointerDown={(e) => startOutpaintDrag(e, "tl")} className="absolute -top-1.5 -left-1.5 size-3 cursor-nwse-resize touch-none rounded-full border border-[#8b5cf6] bg-white shadow" />
              <span onPointerDown={(e) => startOutpaintDrag(e, "tr")} className="absolute -top-1.5 -right-1.5 size-3 cursor-nesw-resize touch-none rounded-full border border-[#8b5cf6] bg-white shadow" />
              <span onPointerDown={(e) => startOutpaintDrag(e, "bl")} className="absolute -bottom-1.5 -left-1.5 size-3 cursor-nesw-resize touch-none rounded-full border border-[#8b5cf6] bg-white shadow" />
              <span onPointerDown={(e) => startOutpaintDrag(e, "br")} className="absolute -right-1.5 -bottom-1.5 size-3 cursor-nwse-resize touch-none rounded-full border border-[#8b5cf6] bg-white shadow" />
            </>
          )}

          {/* Paintable Kindred T-Shirt Canvas */}
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={() => setCursor(null)}
            className={`relative aspect-[5/4] overflow-hidden rounded-[8px] shadow-[0_24px_60px_rgba(0,0,0,0.55)] ${
              compact ? "w-[228px]" : "w-[268px] sm:w-[348px]"
            } ${
              mode === "inpaint" ? "cursor-none touch-none" : ""
            }`}
          >
            <KindredTeeArt
              inpainted={inpainted && !comparingOriginal}
              className={`h-full w-full transition-[filter] duration-300 motion-reduce:transition-none ${
                processing ? "blur-[2px] brightness-110" : ""
              }`}
            />

            {/* SVG Mask & Live Brush Cursor Overlay */}
            <svg
              viewBox={`0 0 ${CANVAS_W} ${CANVAS_H}`}
              className="pointer-events-none absolute inset-0 h-full w-full"
            >
              {allStrokes.map((st, idx) => {
                if (st.pts.length === 0) return null;
                const d =
                  st.pts.length === 1
                    ? `M ${st.pts[0].x} ${st.pts[0].y} L ${st.pts[0].x + 0.1} ${st.pts[0].y}`
                    : st.pts
                        .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x} ${p.y}`)
                        .join(" ");
                return (
                  <path
                    key={idx}
                    d={d}
                    fill="none"
                    stroke={
                      st.tool === "brush"
                        ? "rgba(139, 92, 246, 0.52)"
                        : "rgba(235, 230, 220, 0.85)"
                    }
                    strokeWidth={st.size}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                );
              })}
              {mode === "inpaint" && cursor && (
                <circle
                  cx={cursor.x}
                  cy={cursor.y}
                  r={brushSize / 2}
                  fill="rgba(139, 92, 246, 0.14)"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
              )}
            </svg>

            {/* Status / Compare Pill */}
            {inpainted ? (
              <button
                type="button"
                onPointerDown={(e) => {
                  e.stopPropagation();
                  setComparingOriginal(true);
                }}
                onPointerUp={(e) => {
                  e.stopPropagation();
                  setComparingOriginal(false);
                }}
                onPointerLeave={() => setComparingOriginal(false)}
                onKeyDown={(e) => {
                  if (e.key === " " || e.key === "Enter") {
                    e.preventDefault();
                    setComparingOriginal(true);
                  }
                }}
                onKeyUp={(e) => {
                  if (e.key === " " || e.key === "Enter") {
                    e.preventDefault();
                    setComparingOriginal(false);
                  }
                }}
                onBlur={() => setComparingOriginal(false)}
                className={`absolute top-2.5 right-2.5 inline-flex min-h-[24px] cursor-pointer items-center rounded-full border border-white/15 bg-black/70 px-2.5 py-1 font-mono text-[10px] text-[#f4f4f5] backdrop-blur-sm transition-[background-color,border-color,transform] duration-150 ${EASE} [@media(hover:hover)_and_(pointer:fine)]:hover:border-white/35 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-black/85 active:scale-[0.96] motion-reduce:active:scale-100`}
              >
                {comparingOriginal ? "Original" : "Hold to compare"}
              </button>
            ) : (
              strokes.length === 0 &&
              mode === "inpaint" && (
                <span className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-black/65 px-2.5 py-0.5 font-mono text-[10px] text-[#f4f4f5] backdrop-blur-sm">
                  Paint a mask · hit Generate
                </span>
              )
            )}
          </div>
        </div>
      </div>

      {/* Floating ImagineArt EditorPromptInput */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleRun();
        }}
        className="z-20 flex w-full max-w-[520px] items-center gap-2 rounded-full border border-white/12 bg-[#1a1a1f]/95 py-1.5 pr-1.5 pl-4 shadow-[0_12px_32px_rgba(0,0,0,0.5)] backdrop-blur-md transition-[border-color,box-shadow] duration-150 focus-within:border-white/35 focus-within:ring-2 focus-within:ring-white/15"
      >
        <input
          type="text"
          enterKeyHint="send"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder={
            mode === "inpaint"
              ? "Add woven hem tag and eucalyptus sprig…"
              : "Drag any of the 8 handles or pick 16:9 / 4:5…"
          }
          aria-label="Generative fill prompt"
          className="min-w-0 flex-1 bg-transparent text-base text-[#f4f4f5] placeholder-[#a1a1aa] outline-none focus-visible:outline-none [@media(pointer:fine)]:sm:text-[13px]"
        />
        <button
          type="submit"
          disabled={processing}
          aria-label="Generate fill"
          className={`flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#f4f4f5] text-[#111111] transition-[background-color,transform] duration-150 ${EASE} enabled:[@media(hover:hover)_and_(pointer:fine)]:hover:bg-white enabled:active:scale-[0.96] motion-reduce:active:scale-100 disabled:cursor-not-allowed disabled:opacity-50`}
        >
          {processing ? (
            <span className="size-3 animate-spin motion-reduce:animate-none rounded-full border-2 border-[#111111]/30 border-t-[#111111]" />
          ) : (
            <ToolbarSvg>
              <path d="M8 12.5V3.5M4.5 7L8 3.5 11.5 7" />
            </ToolbarSvg>
          )}
        </button>
      </form>
    </div>
  );
}
