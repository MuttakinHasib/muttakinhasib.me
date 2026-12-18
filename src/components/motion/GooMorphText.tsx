"use client";

import React, { useEffect, useId, useRef, useState } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

interface GooMorphTextProps {
  /** Controlled text value — morphs cleanly whenever this string changes. */
  text: string;
  /** Semantic element to render (e.g. "h3", "span", "div"). */
  as?: "h2" | "h3" | "h4" | "span" | "div";
  /** Melt duration in seconds (default 0.55s for crisp scroll response). */
  durationSec?: number;
  className?: string;
}

const smoothstep = (x: number) => x * x * (3 - 2 * x);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));

function applyMorphLook(el: HTMLElement | null, f: number) {
  if (!el) return;
  if (f <= 0.001) {
    el.style.filter = "blur(16px)";
    el.style.opacity = "0";
    return;
  }
  if (f >= 0.999) {
    el.style.filter = "none";
    el.style.opacity = "1";
    return;
  }
  const blurPx = Math.min(6 / f - 6, 16);
  el.style.filter = `blur(${blurPx.toFixed(2)}px)`;
  el.style.opacity = Math.pow(f, 0.4).toFixed(3);
}

/**
 * Zero-jitter Goo Morph text transition (designbookmark.com/motion/goo-morph):
 * Mutates the two text layers and scoped SVG feColorMatrix filter directly inside
 * a single rAF loop (zero React re-renders during melt, locked GPU layer, generous
 * filter bounds so resting and melting baselines never shift or clip).
 */
export function GooMorphText({
  text,
  as: Tag = "h3",
  durationSec = 0.55,
  className = "",
}: GooMorphTextProps) {
  const { prefersReducedMotion } = usePortfolio();
  const rawId = useId();
  const filterId = `goo-melt-${rawId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const stageRef = useRef<HTMLSpanElement | null>(null);
  const aRef = useRef<HTMLSpanElement | null>(null);
  const bRef = useRef<HTMLSpanElement | null>(null);
  const currentRef = useRef(text);
  const [initialText] = useState(text);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const stageEl = stageRef.current;
    const aEl = aRef.current;
    const bEl = bRef.current;
    if (!stageEl || !aEl || !bEl) return;

    if (text === currentRef.current) return;

    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }

    const fromText = currentRef.current;
    const toText = text;
    currentRef.current = toText;

    if (prefersReducedMotion) {
      aEl.textContent = toText;
      bEl.textContent = "";
      applyMorphLook(aEl, 1);
      bEl.style.opacity = "0";
      bEl.style.filter = "none";
      stageEl.style.filter = "none";
      return;
    }

    aEl.textContent = fromText;
    bEl.textContent = toText;
    aEl.style.willChange = "filter, opacity";
    bEl.style.willChange = "filter, opacity";
    stageEl.style.filter = `url(#${filterId})`;

    let startTime = 0;

    const step = (now: number) => {
      if (!startTime) startTime = now;
      const elapsed = (now - startTime) / 1000;
      const t = clamp01(elapsed / durationSec);
      const f = smoothstep(t);

      applyMorphLook(aEl, 1 - f);
      applyMorphLook(bEl, f);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
        aEl.textContent = toText;
        bEl.textContent = "";
        applyMorphLook(aEl, 1);
        bEl.style.opacity = "0";
        bEl.style.filter = "none";
        aEl.style.willChange = "";
        bEl.style.willChange = "";
        stageEl.style.filter = "none";
      }
    };

    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = 0;
      }
    };
  }, [text, durationSec, filterId, prefersReducedMotion]);

  return (
    <Tag className={`relative block ${className}`}>
      {/* Scoped alpha-threshold SVG filter with generous bounds to prevent blur clipping */}
      <svg
        width="0"
        height="0"
        aria-hidden="true"
        className="pointer-events-none absolute"
      >
        <filter id={filterId} x="-10%" y="-80%" width="120%" height="260%">
          <feColorMatrix
            in="SourceGraphic"
            type="matrix"
            values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 255 -140"
          />
        </filter>
      </svg>

      {/* Screen-reader accessible text */}
      <span className="sr-only">{text}</span>

      {/* Fixed-height, GPU-locked morph stage (0px vertical shift, no layer promotion jitter) */}
      <span
        ref={stageRef}
        aria-hidden="true"
        className="relative block min-h-[1.2em] overflow-visible [transform:translateZ(0)]"
      >
        <span
          ref={aRef}
          className="flex min-h-[1.2em] items-center sm:whitespace-nowrap"
        >
          {initialText}
        </span>
        <span
          ref={bRef}
          className="absolute inset-0 flex items-center opacity-0 sm:whitespace-nowrap"
        />
      </span>
    </Tag>
  );
}
