"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { playSound } from "@/lib/sound";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { KindredTeeArt } from "./KindredArtwork";

const TOTAL_SEC = 24;
const TICKS = [0, 4, 8, 12, 16, 20, 24];
const WAVE = [
  0.28, 0.56, 0.82, 0.44, 0.76, 0.94, 0.52, 0.36, 0.8, 0.88, 0.62, 0.42, 0.84,
  0.66, 0.38, 0.58, 0.78, 0.48, 0.72, 0.9, 0.54, 0.4, 0.74, 0.58, 0.46, 0.7,
  0.86, 0.52, 0.34, 0.68, 0.5, 0.3,
];

const DOT_BG: React.CSSProperties = {
  backgroundColor: "#0c0c0f",
  backgroundImage: "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)",
  backgroundSize: "18px 18px",
};

function TransportIcon({ kind }: { kind: "play" | "pause" | "vol" | "mute" }) {
  const p = {
    width: 13,
    height: 13,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.5,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  switch (kind) {
    case "play":
      return (
        <svg {...p}>
          <path d="M5 3.5l7.5 4.5L5 12.5V3.5z" fill="currentColor" stroke="none" />
        </svg>
      );
    case "pause":
      return (
        <svg {...p}>
          <rect x="4" y="3.5" width="2.8" height="9" rx="0.6" fill="currentColor" stroke="none" />
          <rect x="9.2" y="3.5" width="2.8" height="9" rx="0.6" fill="currentColor" stroke="none" />
        </svg>
      );
    case "vol":
      return (
        <svg {...p}>
          <path d="M3 6.2h2.5L9 3.5v9L5.5 9.8H3V6.2z" />
          <path d="M11.5 5.8a3.2 3.2 0 0 1 0 4.4" />
        </svg>
      );
    case "mute":
      return (
        <svg {...p}>
          <path d="M3 6.2h2.5L9 3.5v9L5.5 9.8H3V6.2z" />
          <path d="M11 6l3 4M14 6l-3 4" />
        </svg>
      );
  }
}

export function CombineAvPlate({ compact = false }: { compact?: boolean }) {
  const [videoClip, setVideoClip] = useState({ start: 0.8, dur: 15.6 });
  const [audioClip, setAudioClip] = useState({ start: 2.4, dur: 17.2 });
  const [playhead, setPlayhead] = useState(5.4);
  const [playing, setPlaying] = useState(false);
  const [videoMuted, setVideoMuted] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [isStale, setIsStale] = useState(false);
  const [dragReadout, setDragReadout] = useState<string | null>(null);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const dragAbortRef = useRef<AbortController | null>(null);

  useEffect(
    () => () => {
      dragAbortRef.current?.abort();
    },
    []
  );

  useEffect(() => {
    if (!playing) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = (now - last) / 1000;
      last = now;
      setPlayhead((t) => (t + dt >= TOTAL_SEC ? 0 : t + dt));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [playing]);

  const startClipDrag = useCallback(
    (
      e: React.PointerEvent,
      track: "video" | "audio",
      mode: "move" | "left" | "right"
    ) => {
      e.stopPropagation();
      e.preventDefault();
      const box = trackRef.current?.getBoundingClientRect();
      if (!box || box.width <= 0) return;

      dragAbortRef.current?.abort();
      const ac = new AbortController();
      dragAbortRef.current = ac;

      const startX = e.clientX;
      const orig = track === "video" ? videoClip : audioClip;
      const setter = track === "video" ? setVideoClip : setAudioClip;

      const onMove = (ev: PointerEvent) => {
        const dxSec = ((ev.clientX - startX) / box.width) * TOTAL_SEC;
        const snap = (v: number) => Math.round(v * 10) / 10;

        let next = orig;
        if (mode === "move") {
          const nextStart = Math.max(
            0,
            Math.min(TOTAL_SEC - orig.dur, snap(orig.start + dxSec))
          );
          next = { start: nextStart, dur: orig.dur };
        } else if (mode === "left") {
          const maxStart = orig.start + orig.dur - 2;
          const nextStart = Math.max(
            0,
            Math.min(maxStart, snap(orig.start + dxSec))
          );
          next = {
            start: nextStart,
            dur: snap(orig.start + orig.dur - nextStart),
          };
        } else {
          const maxDur = TOTAL_SEC - orig.start;
          const nextDur = Math.max(2, Math.min(maxDur, snap(orig.dur + dxSec)));
          next = { start: orig.start, dur: nextDur };
        }
        setter(next);
        setDragReadout(
          `${next.start.toFixed(1)}s → ${(next.start + next.dur).toFixed(1)}s`
        );
        setIsStale(true);
      };

      const onUp = () => {
        setDragReadout(null);
        ac.abort();
      };

      window.addEventListener("pointermove", onMove, { signal: ac.signal });
      window.addEventListener("pointerup", onUp, { signal: ac.signal });
      window.addEventListener("pointercancel", onUp, { signal: ac.signal });
    },
    [videoClip, audioClip]
  );

  const scrubRuler = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    dragAbortRef.current?.abort();
    const ac = new AbortController();
    dragAbortRef.current = ac;

    const update = (clientX: number) => {
      const pct = Math.max(0, Math.min(1, (clientX - box.left) / box.width));
      setPlayhead(Math.round(pct * TOTAL_SEC * 10) / 10);
    };
    update(e.clientX);
    const onMove = (ev: PointerEvent) => update(ev.clientX);
    const onUp = () => ac.abort();
    window.addEventListener("pointermove", onMove, { signal: ac.signal });
    window.addEventListener("pointerup", onUp, { signal: ac.signal });
    window.addEventListener("pointercancel", onUp, { signal: ac.signal });
  }, []);

  const inVideo =
    playhead >= videoClip.start && playhead <= videoClip.start + videoClip.dur;
  const inAudio =
    !audioMuted &&
    playhead >= audioClip.start &&
    playhead <= audioClip.start + audioClip.dur;
  const vuLevel = inAudio
    ? WAVE[Math.floor((playhead / TOTAL_SEC) * WAVE.length) % WAVE.length]
    : 0.08;

  return (
    <div
      style={DOT_BG}
      className={`relative flex w-full items-center justify-center overflow-hidden text-[#f4f4f5] select-none ${
        compact ? "h-[370px] p-3.5" : "min-h-[460px] p-5 sm:p-8 md:aspect-[16/9]"
      }`}
    >
      {/* Centered Combine Audio & Video Node */}
      <div className="relative w-full max-w-[560px]">
        <div className="mb-1.5 flex items-center justify-between px-1 text-[12px] text-[#e4e4e7]">
          <span className="font-medium">Combine Audio &amp; Video</span>
          <span className="font-mono text-[10px] tabular-nums text-[#a1a1aa]">
            {dragReadout ?? "0.1s snap grid · synced playhead"}
          </span>
        </div>

        {/* Left Input Handles */}
        <span
          aria-hidden="true"
          className="absolute top-[110px] -left-[9px] z-20 hidden size-[18px] items-center justify-center rounded-full border-2 border-[#0c0c0f] bg-[#94CC7A] sm:flex"
        >
          <span className="size-1.5 rounded-full bg-[#0c0c0f]" />
        </span>
        <span
          aria-hidden="true"
          className="absolute top-[256px] -left-[9px] z-20 hidden size-[18px] items-center justify-center rounded-full border-2 border-[#0c0c0f] bg-[#E9499F] sm:flex"
        >
          <span className="size-1.5 rounded-full bg-[#0c0c0f]" />
        </span>
        {/* Right Output Handle */}
        <span
          aria-hidden="true"
          className="absolute top-[168px] -right-[9px] z-20 hidden size-[18px] items-center justify-center rounded-full border-2 border-[#0c0c0f] bg-[#94CC7A] sm:flex"
        >
          <span className="size-1.5 rounded-full bg-[#0c0c0f]" />
        </span>

        <div className="overflow-hidden rounded-[16px] border border-white/12 bg-[#16161a] shadow-[0_24px_60px_rgba(0,0,0,0.65)]">
          {/* Top Video Preview */}
          <div
            className={`relative flex w-full items-center justify-center bg-[#101013] ${
              compact ? "h-[120px]" : "h-[168px] sm:h-[192px]"
            }`}
          >
            <div
              className={`relative overflow-hidden rounded-[8px] border border-white/10 bg-[#1a1816] ${
                compact ? "h-[104px] w-[184px]" : "h-[144px] w-[256px] sm:h-[164px] sm:w-[292px]"
              }`}
            >
              {inVideo ? (
                <KindredTeeArt inpainted className="h-full w-full" />
              ) : (
                <div className="flex h-full w-full items-center justify-center font-mono text-[10.5px] text-[#a1a1aa]">
                  GAP · NO VIDEO FRAME
                </div>
              )}
              <span className="absolute right-2 bottom-2 rounded bg-black/75 px-1.5 py-0.5 font-mono text-[10px] tabular-nums text-[#f4f4f5]">
                00:{playhead.toFixed(1).padStart(4, "0")} / 00:24.0
              </span>
            </div>

            {/* Live Synced VU Meter (GPU scaleY) */}
            <div
              aria-hidden="true"
              className="absolute right-4 bottom-3 hidden h-10 items-end gap-[3px] sm:flex"
            >
              {[0.65, 1, 0.82].map((mult, idx) => (
                <span
                  key={idx}
                  className="h-full w-1 origin-bottom rounded-full bg-[#E9499F] transition-transform duration-150 motion-reduce:transition-none"
                  style={{
                    transform: `scaleY(${Math.max(0.1, vuLevel * mult)})`,
                  }}
                />
              ))}
            </div>

            {isStale && (
              <div
                role="status"
                className="pointer-events-none absolute inset-x-0 top-0 flex items-center gap-1.5 bg-gradient-to-b from-black/80 to-transparent px-3.5 py-2 text-[11px] text-[#fcd34d]"
              >
                <span className="size-1.5 rounded-full bg-[#fcd34d]" />
                You have made new changes, press run again to get the updated output.
              </div>
            )}

            <button
              type="button"
              aria-pressed={playing}
              onClick={() => {
                playSound("tick");
                setPlaying((p) => !p);
              }}
              aria-label={playing ? "Pause timeline" : "Play timeline"}
              className="absolute bottom-3 left-3.5 flex size-8 cursor-pointer items-center justify-center rounded-full border border-white/15 bg-black/75 text-white backdrop-blur-sm transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-black active:scale-[0.96] motion-reduce:active:scale-100"
            >
              <TransportIcon kind={playing ? "pause" : "play"} />
            </button>
          </div>

          {/* Embedded Timeline */}
          <div className="border-t border-white/[0.08] bg-[#131317] px-3.5 py-3">
            <div className="flex gap-2">
              <div className="relative min-w-0 flex-1">
                <div
                  role="slider"
                  tabIndex={0}
                  aria-label="Timeline playhead position in seconds"
                  aria-valuemin={0}
                  aria-valuemax={TOTAL_SEC}
                  aria-valuenow={Number(playhead.toFixed(1))}
                  onPointerDown={scrubRuler}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight") {
                      e.preventDefault();
                      setPlayhead((p) => Math.min(TOTAL_SEC, +(p + 0.5).toFixed(1)));
                    } else if (e.key === "ArrowLeft") {
                      e.preventDefault();
                      setPlayhead((p) => Math.max(0, +(p - 0.5).toFixed(1)));
                    } else if (e.key === "Home") {
                      e.preventDefault();
                      setPlayhead(0);
                    } else if (e.key === "End") {
                      e.preventDefault();
                      setPlayhead(TOTAL_SEC);
                    }
                  }}
                  className="relative mb-2 flex h-5 cursor-ew-resize touch-none items-end justify-between border-b border-white/[0.08] pb-0.5"
                >
                  {TICKS.map((t) => (
                    <span
                      key={t}
                      className="font-mono text-[9.5px] tabular-nums text-[#a1a1aa]"
                    >
                      {t}s
                    </span>
                  ))}
                </div>

                <div ref={trackRef} className="relative space-y-2">
                  {/* Playhead */}
                  <div
                    className="pointer-events-none absolute top-[-20px] bottom-0 z-20 w-[1.5px] bg-[#ff3b30]"
                    style={{ left: `${(playhead / TOTAL_SEC) * 100}%` }}
                  >
                    <span className="absolute -top-0.5 -left-[4px] size-[9px] rounded-full bg-[#ff3b30]" />
                  </div>

                  {/* Video Track */}
                  <div className="relative h-9 w-full rounded-[7px] bg-white/[0.03]">
                    <div
                      onPointerDown={(e) => startClipDrag(e, "video", "move")}
                      style={{
                        left: `${(videoClip.start / TOTAL_SEC) * 100}%`,
                        width: `${(videoClip.dur / TOTAL_SEC) * 100}%`,
                      }}
                      className={`group absolute top-0.5 bottom-0.5 flex cursor-grab touch-none items-center overflow-hidden rounded-[6px] border border-[#94CC7A]/55 bg-[#94CC7A]/20 px-2.5 active:cursor-grabbing ${
                        videoMuted ? "opacity-40" : ""
                      }`}
                    >
                      <span
                        onPointerDown={(e) => startClipDrag(e, "video", "left")}
                        className="absolute inset-y-0 left-0 w-2 cursor-ew-resize touch-none bg-[#94CC7A]/60 opacity-0 transition-opacity group-hover:opacity-100 [@media(hover:none)]:opacity-70"
                      />
                      <span className="truncate font-mono text-[10.5px] font-medium text-[#d9f99d]">
                        Kindred_Launch_1080p.mp4
                      </span>
                      <span
                        onPointerDown={(e) => startClipDrag(e, "video", "right")}
                        className="absolute inset-y-0 right-0 w-2 cursor-ew-resize touch-none bg-[#94CC7A]/60 opacity-0 transition-opacity group-hover:opacity-100 [@media(hover:none)]:opacity-70"
                      />
                    </div>
                  </div>

                  {/* Audio Track */}
                  <div className="relative h-9 w-full rounded-[7px] bg-white/[0.03]">
                    <div
                      onPointerDown={(e) => startClipDrag(e, "audio", "move")}
                      style={{
                        left: `${(audioClip.start / TOTAL_SEC) * 100}%`,
                        width: `${(audioClip.dur / TOTAL_SEC) * 100}%`,
                      }}
                      className={`group absolute top-0.5 bottom-0.5 flex cursor-grab touch-none items-center overflow-hidden rounded-[6px] border border-[#E9499F]/55 bg-[#E9499F]/18 px-2.5 active:cursor-grabbing ${
                        audioMuted ? "opacity-40" : ""
                      }`}
                    >
                      <span
                        onPointerDown={(e) => startClipDrag(e, "audio", "left")}
                        className="absolute inset-y-0 left-0 w-2 cursor-ew-resize touch-none bg-[#E9499F]/60 opacity-0 transition-opacity group-hover:opacity-100 [@media(hover:none)]:opacity-70"
                      />
                      <div className="pointer-events-none flex h-4 w-full items-center gap-[2px] opacity-80">
                        {WAVE.map((w, i) => (
                          <span
                            key={i}
                            className="h-full flex-1 rounded-full bg-[#f472b6]"
                            style={{ transform: `scaleY(${w})` }}
                          />
                        ))}
                      </div>
                      <span
                        onPointerDown={(e) => startClipDrag(e, "audio", "right")}
                        className="absolute inset-y-0 right-0 w-2 cursor-ew-resize touch-none bg-[#E9499F]/60 opacity-0 transition-opacity group-hover:opacity-100 [@media(hover:none)]:opacity-70"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Right Mute Rail with Crisp SVG Icons */}
              <div className="flex w-8 shrink-0 flex-col justify-end gap-2 pt-6">
                <button
                  type="button"
                  aria-pressed={videoMuted}
                  aria-label={videoMuted ? "Unmute video" : "Mute video"}
                  onClick={() => {
                    playSound("tick");
                    setVideoMuted((m) => !m);
                  }}
                  className={`pressable flex h-9 w-8 cursor-pointer items-center justify-center rounded-[7px] border ${
                    videoMuted
                      ? "border-[#ff3b30]/40 bg-[#ff3b30]/15 text-[#ff3b30]"
                      : "border-white/[0.08] bg-white/[0.04] text-[#a1a1aa] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.08] [@media(hover:hover)_and_(pointer:fine)]:hover:text-white"
                  }`}
                >
                  <TransportIcon kind={videoMuted ? "mute" : "vol"} />
                </button>
                <button
                  type="button"
                  aria-pressed={audioMuted}
                  aria-label={audioMuted ? "Unmute audio" : "Mute audio"}
                  onClick={() => {
                    playSound("tick");
                    setAudioMuted((m) => !m);
                  }}
                  className={`pressable flex h-9 w-8 cursor-pointer items-center justify-center rounded-[7px] border ${
                    audioMuted
                      ? "border-[#ff3b30]/40 bg-[#ff3b30]/15 text-[#ff3b30]"
                      : "border-white/[0.08] bg-white/[0.04] text-[#a1a1aa] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.08] [@media(hover:hover)_and_(pointer:fine)]:hover:text-white"
                  }`}
                >
                  <TransportIcon kind={audioMuted ? "mute" : "vol"} />
                </button>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#16161a] px-3.5 py-2.5">
            <span className="font-mono text-[10.5px] text-[#a1a1aa]">
              Drag clips or edges to trim · click ruler to scrub
            </span>
            <button
              type="button"
              onClick={() => {
                playSound("found");
                setIsStale(false);
              }}
              className={`inline-flex cursor-pointer items-center gap-1 rounded-[9px] px-3 py-1 text-[11.5px] font-medium transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:active:scale-100 ${
                isStale
                  ? "bg-[#94CC7A] text-[#09090b] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[#a6dc8d]"
                  : "bg-[#f4f4f5] text-[#111111] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white"
              }`}
            >
              {isStale ? (
                "Re-render"
              ) : (
                <>
                  <span>Run</span>
                  <ArrowRightIcon size={11} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
