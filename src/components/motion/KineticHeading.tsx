"use client";

import React, { useEffect, useRef } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

interface KineticHeadingProps {
  text: string;
  as?: "h1" | "h2" | "h3" | "span";
  className?: string;
  entrance?: boolean;
  /** Pin each letter's advance width at rest so weight changes never reflow neighbouring letters. */
  lockWidth?: boolean;
  "data-x"?: string;
  "data-x-font"?: "true";
  "data-note"?: string;
  "data-spec"?: string;
}

interface Spring {
  x: number;
  v: number;
  t: number;
  k: number;
  c: number;
}

// Weight Wave spring constants from designbookmark.com/motion/weight-wave
const LIGHT = 300;
const REST = 500;
const BOLD = 820;
const SPREAD = 0.13;
const LETTER_K = 260;
const LETTER_C = 22;
const FOCUS_K = 150;
const FOCUS_C = 22;
const SUBSTEPS = 4;

function makeSpring(x: number, k: number, c: number): Spring {
  return { x, v: 0, t: x, k, c };
}

function stepSpring(s: Spring, dt: number) {
  const a = -s.k * (s.x - s.t) - s.c * s.v;
  s.v += a * dt;
  s.x += s.v * dt;
}

function clamp(v: number, a: number, b: number): number {
  return Math.max(a, Math.min(b, v));
}

export function KineticHeading({
  text,
  as = "h1",
  className = "",
  entrance = false,
  lockWidth = true,
  "data-x": dataX,
  "data-x-font": dataXFont,
  "data-note": dataNote,
  "data-spec": dataSpec,
}: KineticHeadingProps) {
  const containerRef = useRef<HTMLHeadingElement & HTMLSpanElement>(null);
  const { prefersReducedMotion, unlockDiscovery } = usePortfolio();

  useEffect(() => {
    const root = containerRef.current;
    if (!root || prefersReducedMotion) return;

    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;

    const spans = Array.from(root.querySelectorAll<HTMLSpanElement>("[data-ch]"));
    if (spans.length === 0) return;

    const letters = spans.map((el) => ({
      el,
      w: makeSpring(REST, LETTER_K, LETTER_C),
    }));

    const focus = makeSpring(-0.2, FOCUS_K, FOCUS_C);
    const activeBlend = makeSpring(0, FOCUS_K, FOCUS_C);

    let hover = false;
    let raf = 0;
    let last = 0;
    let unlocked = false;
    let locked = false;
    let cachedCentres: number[] = [];

    const measureCentres = () => {
      const rootRect = root.getBoundingClientRect();
      const totalW = rootRect.width || 1;
      cachedCentres = letters.map((l) => {
        const r = l.el.getBoundingClientRect();
        return (r.left + r.width / 2 - rootRect.left) / totalW;
      });
    };

    const lockLetters = () => {
      if (!lockWidth || locked) return;
      const widths = spans.map((el) => el.getBoundingClientRect().width);
      spans.forEach((el, i) => {
        el.style.width = `${widths[i]}px`;
        el.style.textAlign = "center";
      });
      locked = true;
    };

    const unlockLetters = () => {
      if (!locked) return;
      spans.forEach((el) => {
        el.style.width = "";
        el.style.textAlign = "";
      });
      locked = false;
    };

    const tick = (now: number) => {
      const dt = Math.min(last ? (now - last) / 1000 : 1 / 60, 1 / 30);
      last = now;

      if (cachedCentres.length !== letters.length) {
        measureCentres();
      }

      // Set targets for this frame
      activeBlend.t = hover ? 1 : 0;
      for (let i = 0; i < letters.length; i++) {
        if (hover) {
          const d = (cachedCentres[i] - focus.x) / SPREAD;
          const g = Math.exp(-d * d);
          letters[i].w.t = LIGHT + (BOLD - LIGHT) * g;
        } else {
          letters[i].w.t = REST;
        }
      }

      // 4 physics substeps per frame (matching shared/motion.js)
      const subDt = dt / SUBSTEPS;
      for (let s = 0; s < SUBSTEPS; s++) {
        stepSpring(focus, subDt);
        stepSpring(activeBlend, subDt);
        for (let i = 0; i < letters.length; i++) {
          stepSpring(letters[i].w, subDt);
        }
      }

      // Write styles
      const blend = clamp(activeBlend.x, 0, 1);
      let settled = !hover && blend < 0.005 && Math.abs(activeBlend.v) < 0.02;

      for (let i = 0; i < letters.length; i++) {
        const l = letters[i];
        const wClamped = clamp(l.w.x, 100, 900);
        const wStr = wClamped.toFixed(1);
        l.el.style.fontWeight = wStr;

        // Luminous opacity modulation while hovered, smoothly blending back to 1 at rest
        const waveOpacity = 0.62 + 0.38 * clamp((wClamped - LIGHT) / (BOLD - LIGHT), 0, 1);
        const finalOpacity = 1 + (waveOpacity - 1) * blend;
        l.el.style.opacity = finalOpacity.toFixed(3);

        if (Math.abs(l.w.x - l.w.t) > 0.25 || Math.abs(l.w.v) > 0.5) {
          settled = false;
        }
      }

      if (settled) {
        for (let i = 0; i < letters.length; i++) {
          letters[i].el.style.fontWeight = "";
          letters[i].el.style.opacity = "";
        }
        unlockLetters();
        raf = 0;
        last = 0;
        return;
      }

      raf = requestAnimationFrame(tick);
    };

    const ensureLoop = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = root.getBoundingClientRect();
      const normX = (e.clientX - r.left) / Math.max(1, r.width);
      if (!hover) {
        lockLetters();
        measureCentres();
        // Initialize focus near entry point so the swell blooms immediately under the cursor
        focus.x = normX;
        focus.v = 0;
      }
      hover = true;
      focus.t = normX;
      if (!unlocked) {
        unlocked = true;
        unlockDiscovery("kinetic");
      }
      ensureLoop();
    };

    const onPointerLeave = () => {
      hover = false;
      ensureLoop();
    };

    const ro = new ResizeObserver(() => {
      if (hover) measureCentres();
    });
    ro.observe(root);

    root.addEventListener("pointermove", onPointerMove, { passive: true });
    root.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      ro.disconnect();
      root.removeEventListener("pointermove", onPointerMove);
      root.removeEventListener("pointerleave", onPointerLeave);
      if (raf) cancelAnimationFrame(raf);
      unlockLetters();
      spans.forEach((s) => {
        s.style.fontWeight = "";
        s.style.opacity = "";
      });
    };
  }, [prefersReducedMotion, unlockDiscovery, lockWidth]);

  const Tag = as;
  const words = text.split(" ");

  return (
    <Tag
      ref={containerRef}
      data-x={dataX}
      data-x-font={dataXFont}
      data-note={dataNote}
      data-spec={dataSpec}
      className={className}
    >
      <span className="sr-only">{text}</span>
      {words.map((word, wIdx) => (
        <span
          key={`${word}-${wIdx}`}
          aria-hidden="true"
          style={entrance ? ({ "--d": `${wIdx * 90}ms` } as React.CSSProperties) : undefined}
          className={`inline-block whitespace-nowrap ${entrance ? "hero-word" : ""}`}
        >
          {word.split("").map((char, cIdx) => (
            <span key={`${char}-${wIdx}-${cIdx}`} data-ch={char} className="kinetic-char">
              {char}
            </span>
          ))}
          {wIdx < words.length - 1 ? "\u00A0" : ""}
        </span>
      ))}
    </Tag>
  );
}
