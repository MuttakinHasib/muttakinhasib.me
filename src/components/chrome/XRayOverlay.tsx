"use client";

import React, { useEffect, useRef, useState } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

interface BoxMeasurement {
  id: string;
  label: string;
  dims: string;
  rect: { top: number; left: number; width: number; height: number };
  spec: string;
  hex: string;
  showFont: boolean;
  note?: string;
}

function rgbToHex(rgb: string): string {
  const match = rgb.match(/\d+/g);
  if (!match || match.length < 3) return "";
  const [r, g, b] = match.slice(0, 3).map(Number);
  return (
    "#" +
    [r, g, b]
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("")
      .toLowerCase()
  );
}

function readTypographySpec(el: HTMLElement): { spec: string; hex: string } {
  // If an <h1> wraps a styled display span (e.g. HeroSection), sample the styled child
  const sampleEl =
    el.querySelector<HTMLElement>(".hero-display, .display-1, .display-2, .display-3, .display-4") ??
    el;
  const cs = window.getComputedStyle(sampleEl);
  const fontSize = Math.round(parseFloat(cs.fontSize));
  const rawLineHeight = parseFloat(cs.lineHeight);
  const lineHeight = Number.isFinite(rawLineHeight)
    ? Math.round(rawLineHeight)
    : Math.round(fontSize * 1.15);
  const hex = rgbToHex(cs.color);
  const spec = el.dataset.spec || `${fontSize}/${lineHeight} px`;
  return { spec, hex };
}

export function XRayOverlay() {
  const { xray, menuOpen } = usePortfolio();
  const [boxes, setBoxes] = useState<BoxMeasurement[]>([]);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const [viewport, setViewport] = useState({ w: 0, h: 0, scrollPct: 0 });
  const [dhakaTime, setDhakaTime] = useState("");
  const rafRef = useRef(0);

  // Refs for 60fps zero-re-render hover inspector box in normal mode
  const hoverBoxRef = useRef<HTMLDivElement | null>(null);
  const hoverTagWrapRef = useRef<HTMLDivElement | null>(null);
  const hoverNameRef = useRef<HTMLSpanElement | null>(null);
  const hoverDimsRef = useRef<HTMLSpanElement | null>(null);
  const hoverFontPillRef = useRef<HTMLDivElement | null>(null);
  const hoverFontTextRef = useRef<HTMLSpanElement | null>(null);
  const hoverHexRef = useRef<HTMLSpanElement | null>(null);
  const hoverSwatchRef = useRef<HTMLSpanElement | null>(null);

  // Live hover bounding box + tooltip in normal (non-X-ray) mode on fine pointers
  useEffect(() => {
    const boxEl = hoverBoxRef.current;
    if (xray || menuOpen) {
      if (boxEl) boxEl.style.opacity = "0";
      return;
    }

    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;

    let activeEl: HTMLElement | null = null;
    let trackRaf = 0;

    const hide = () => {
      activeEl = null;
      if (trackRaf) {
        cancelAnimationFrame(trackRaf);
        trackRaf = 0;
      }
      if (hoverBoxRef.current) {
        hoverBoxRef.current.style.opacity = "0";
      }
    };

    const syncBox = () => {
      trackRaf = 0;
      const box = hoverBoxRef.current;
      if (!activeEl || !box || !document.contains(activeEl)) {
        hide();
        return;
      }

      const rect = activeEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        hide();
        return;
      }

      box.style.opacity = "1";
      box.style.transform = `translate3d(${rect.left.toFixed(1)}px, ${rect.top.toFixed(1)}px, 0)`;
      box.style.width = `${rect.width.toFixed(1)}px`;
      box.style.height = `${rect.height.toFixed(1)}px`;

      if (hoverDimsRef.current) {
        hoverDimsRef.current.textContent = `${Math.round(rect.width)}×${Math.round(rect.height)}`;
      }

      // Flip label stack below the box if near the top edge (e.g. header items)
      const showFont = activeEl.dataset.xFont === "true";
      const neededTop = showFont ? 50 : 28;
      if (hoverTagWrapRef.current) {
        if (rect.top < neededTop) {
          hoverTagWrapRef.current.style.top = "calc(100% + 6px)";
          hoverTagWrapRef.current.style.bottom = "auto";
        } else {
          hoverTagWrapRef.current.style.top = "auto";
          hoverTagWrapRef.current.style.bottom = "calc(100% + 6px)";
        }
      }

      // Keep tracking smoothly while hovered (follows Magnetic springs & scroll)
      trackRaf = requestAnimationFrame(syncBox);
    };

    const activate = (el: HTMLElement) => {
      if (el === activeEl) return;
      activeEl = el;

      if (hoverNameRef.current) {
        hoverNameRef.current.textContent = el.dataset.x || "";
      }

      const showFont = el.dataset.xFont === "true";
      if (hoverFontPillRef.current) {
        hoverFontPillRef.current.style.display = showFont ? "inline-flex" : "none";
      }

      if (showFont) {
        const { spec, hex } = readTypographySpec(el);
        if (hoverFontTextRef.current) hoverFontTextRef.current.textContent = spec;
        if (hoverHexRef.current) hoverHexRef.current.textContent = hex;
        if (hoverSwatchRef.current) {
          hoverSwatchRef.current.style.backgroundColor = hex || "var(--ink)";
        }
      }

      if (!trackRaf) {
        trackRaf = requestAnimationFrame(syncBox);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const target = e.target instanceof Element ? e.target.closest<HTMLElement>("[data-x]") : null;
      if (target) {
        activate(target);
      } else if (activeEl) {
        hide();
      }
    };

    const onWindowLeave = () => hide();

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("mouseleave", onWindowLeave);
    window.addEventListener("blur", onWindowLeave);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("mouseleave", onWindowLeave);
      window.removeEventListener("blur", onWindowLeave);
      if (trackRaf) cancelAnimationFrame(trackRaf);
      if (boxEl) boxEl.style.opacity = "0";
    };
  }, [xray, menuOpen]);

  // Full X-ray CAD mode (renders all visible [data-x] boxes simultaneously)
  useEffect(() => {
    if (!xray) return;

    const measure = () => {
      rafRef.current = 0;
      const els = Array.from(document.querySelectorAll<HTMLElement>("[data-x]"));
      const next: BoxMeasurement[] = [];

      els.forEach((el, idx) => {
        const rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        if (rect.bottom < -40 || rect.top > window.innerHeight + 40) return;

        const { spec, hex } = readTypographySpec(el);
        const showFont = el.dataset.xFont === "true" || Boolean(el.dataset.spec);

        next.push({
          id: `${el.dataset.x || "box"}-${idx}`,
          label: el.dataset.x || "Box",
          dims: `${Math.round(rect.width)}×${Math.round(rect.height)}`,
          rect: {
            top: rect.top,
            left: rect.left,
            width: rect.width,
            height: rect.height,
          },
          spec,
          hex,
          showFont,
          note: el.dataset.note,
        });
      });

      setBoxes(next);

      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const scrollPct = Math.round((window.scrollY / maxScroll) * 100);
      setViewport({
        w: window.innerWidth,
        h: window.innerHeight,
        scrollPct: Math.min(100, Math.max(0, scrollPct)),
      });
    };

    const schedule = () => {
      if (!rafRef.current) {
        rafRef.current = requestAnimationFrame(measure);
      }
    };

    const observer = new ResizeObserver(schedule);
    document.querySelectorAll<HTMLElement>("[data-x]").forEach((el) => observer.observe(el));

    const onPointerMove = (e: PointerEvent) => {
      setPointer({ x: Math.round(e.clientX), y: Math.round(e.clientY + window.scrollY) });
    };

    const updateClock = () => {
      const formatted = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Dhaka",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      }).format(new Date());
      setDhakaTime(formatted);
    };

    measure();
    updateClock();
    const clockTimer = window.setInterval(updateClock, 1000);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });

    return () => {
      observer.disconnect();
      window.clearInterval(clockTimer);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("pointermove", onPointerMove);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [xray]);

  return (
    <>
      {/* Normal-mode live hover bounding box + tooltip on [data-x] elements */}
      {!xray && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-[130] overflow-hidden select-none"
        >
          <div
            ref={hoverBoxRef}
            style={{ opacity: 0 }}
            className="absolute top-0 left-0 border border-[var(--accent)]/85 transition-opacity duration-150 ease-[var(--ease-lens)] will-change-transform"
          >
            {/* 4 solid red corner registration squares */}
            <span className="absolute -top-[3px] -left-[3px] h-[5px] w-[5px] bg-[var(--accent)]" />
            <span className="absolute -top-[3px] -right-[3px] h-[5px] w-[5px] bg-[var(--accent)]" />
            <span className="absolute -bottom-[3px] -left-[3px] h-[5px] w-[5px] bg-[var(--accent)]" />
            <span className="absolute -right-[3px] -bottom-[3px] h-[5px] w-[5px] bg-[var(--accent)]" />

            {/* Stacked label + optional typography/color tooltip */}
            <div
              ref={hoverTagWrapRef}
              style={{ bottom: "calc(100% + 6px)" }}
              className="absolute left-0 flex flex-col items-start gap-[3px] whitespace-nowrap"
            >
              <div className="inline-flex items-center gap-2 rounded-[2px] bg-[var(--accent)] px-1.5 py-[2px] font-mono text-[10px] leading-none font-medium text-white shadow-xs">
                <span ref={hoverNameRef} />
                <span ref={hoverDimsRef} className="opacity-90 tabular-nums" />
              </div>

              <div
                ref={hoverFontPillRef}
                style={{ display: "none" }}
                className="inline-flex items-center gap-2 rounded-[2px] border border-[var(--accent)]/45 bg-[var(--paper)]/96 px-1.5 py-[2px] font-mono text-[10px] leading-none text-[var(--ink)] shadow-xs backdrop-blur-xs"
              >
                <span ref={hoverFontTextRef} className="tabular-nums" />
                <span className="inline-flex items-center gap-1">
                  <span ref={hoverHexRef} className="text-[var(--ink-2)]" />
                  <span
                    ref={hoverSwatchRef}
                    className="inline-block h-[8px] w-[8px] rounded-[1px] border border-[var(--line)]"
                  />
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full X-ray CAD mode overlay */}
      {xray && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed inset-0 z-[90] overflow-hidden select-none"
          >
            {boxes.map((box) => (
              <div
                key={box.id}
                style={{
                  transform: `translate3d(${box.rect.left.toFixed(1)}px, ${box.rect.top.toFixed(1)}px, 0)`,
                  width: `${box.rect.width.toFixed(1)}px`,
                  height: `${box.rect.height.toFixed(1)}px`,
                }}
                className="absolute top-0 left-0 border border-[var(--accent)]/75 will-change-transform"
              >
                {/* 4 red corner registration squares */}
                <span className="absolute -top-[3px] -left-[3px] h-[5px] w-[5px] bg-[var(--accent)]" />
                <span className="absolute -top-[3px] -right-[3px] h-[5px] w-[5px] bg-[var(--accent)]" />
                <span className="absolute -bottom-[3px] -left-[3px] h-[5px] w-[5px] bg-[var(--accent)]" />
                <span className="absolute -right-[3px] -bottom-[3px] h-[5px] w-[5px] bg-[var(--accent)]" />

                {/* Top-left red dimension badge + typography/color swatch pill */}
                <div className="absolute bottom-[calc(100%+4px)] left-0 flex flex-col items-start gap-[3px] whitespace-nowrap">
                  <div className="inline-flex items-center gap-2 rounded-[2px] bg-[var(--accent)] px-1.5 py-[2px] font-mono text-[10px] leading-none font-medium text-white">
                    <span>{box.label}</span>
                    <span className="opacity-90 tabular-nums">{box.dims}</span>
                  </div>
                  {box.showFont && (
                    <div className="inline-flex items-center gap-2 rounded-[2px] border border-[var(--accent)]/45 bg-[var(--paper)]/96 px-1.5 py-[2px] font-mono text-[10px] leading-none text-[var(--ink)]">
                      <span className="tabular-nums">{box.spec}</span>
                      {box.hex && (
                        <span className="inline-flex items-center gap-1">
                          <span className="text-[var(--ink-2)]">{box.hex}</span>
                          <span
                            style={{ backgroundColor: box.hex }}
                            className="inline-block h-[8px] w-[8px] rounded-[1px] border border-[var(--line)]"
                          />
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Revealed engineering note */}
                {box.note && (
                  <span className="absolute -bottom-5 left-0 max-w-[340px] truncate rounded-[3px] border border-[var(--line)] bg-[var(--paper)] px-1.5 py-[1px] font-mono text-[10px] text-[var(--ink)]">
                    {box.note}
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Bottom CAD Telemetry Bar */}
          <div
            role="status"
            aria-label="X-ray CAD telemetry"
            className="pointer-events-none fixed bottom-4 left-4 z-[95] hidden items-center gap-4 rounded-full border border-[var(--line)] bg-[var(--paper)]/95 px-3.5 py-1.5 font-mono text-[11px] text-[var(--ink)] backdrop-blur-md sm:inline-flex"
          >
            <span className="inline-flex items-center gap-1.5 text-[var(--accent)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              CAD
            </span>
            <span>
              X {pointer.x} &nbsp;Y {pointer.y}
            </span>
            <span>
              {viewport.w}×{viewport.h}
            </span>
            <span>{viewport.scrollPct}%</span>
            <span>Dhaka GMT+6 · {dhakaTime}</span>
          </div>
        </>
      )}
    </>
  );
}
