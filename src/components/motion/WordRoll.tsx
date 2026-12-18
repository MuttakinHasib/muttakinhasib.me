"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { playSound } from "@/lib/sound";

interface SpringState {
  x: number;
  v: number;
  t: number;
  k: number;
  c: number;
}

interface LetterItem {
  el: HTMLSpanElement;
  s: SpringState;
}

interface LiveWord {
  el: HTMLSpanElement;
  letters: LetterItem[];
  out: boolean;
}

interface SimTimer {
  t: number;
  fn: () => void;
}

function createSpring(x: number, k: number, c: number, reduced: boolean): SpringState {
  return { x, v: 0, t: x, k, c: reduced ? 2 * Math.sqrt(k) : c };
}

function stepSpring(s: SpringState, dt: number) {
  const a = -s.k * (s.x - s.t) - s.c * s.v;
  s.v += a * dt;
  s.x += s.v * dt;
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

export interface WordRollProps {
  words: readonly string[];
  intervalSec?: number;
  className?: string;
  accentPeriod?: boolean;
  onIndexChange?: (index: number) => void;
}

/**
 * Spring-driven letter-by-letter Word Roll (adapted from designbookmark.com/motion/word-roll).
 * Preserves the exact spring stiffness & damping constants:
 * - Slot width spring: k = 320, c = 30
 * - Per-letter spring: k = 420, c = 26
 * - Outgoing stagger: 22ms; incoming delay 60ms + 28ms/letter
 */
export function WordRoll({
  words,
  intervalSec = 2.4,
  className = "",
  accentPeriod = true,
  onIndexChange,
}: WordRollProps) {
  const { prefersReducedMotion } = usePortfolio();
  const slotRef = useRef<HTMLSpanElement | null>(null);
  const triggerNextRef = useRef<(() => void) | null>(null);
  const onIndexChangeRef = useRef(onIndexChange);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    onIndexChangeRef.current = onIndexChange;
  }, [onIndexChange]);

  useEffect(() => {
    const slot = slotRef.current;
    if (!slot || words.length === 0) return;

    slot.innerHTML = "";

    const widthSpring = createSpring(0, 320, 30, prefersReducedMotion);
    let live: LiveWord[] = [];
    const timers: SimTimer[] = [];
    let index = 0;
    let cycleTimer: SimTimer | null = null;
    let disposed = false;

    let rafId = 0;
    let last = performance.now();
    let lastWrittenW = -1;
    let cycleTimeoutId = 0;

    const paintImmediate = () => {
      const targetW = Math.max(1, widthSpring.x);
      if (Math.abs(targetW - lastWrittenW) > 0.25) {
        lastWrittenW = targetW;
        slot.style.width = `${targetW}px`;
      }
      for (const w of live) {
        for (const l of w.letters) {
          const y = l.s.x;
          l.el.style.transform = `translate3d(0, ${(y * 105).toFixed(2)}%, 0)`;
          l.el.style.opacity = String(clamp(1 - Math.abs(y) * 0.9, 0, 1));
        }
      }
    };

    const ensureLoop = () => {
      if (prefersReducedMotion || disposed || rafId) return;
      last = performance.now();
      rafId = requestAnimationFrame(loop);
    };

    const after = (sec: number, fn: () => void): SimTimer => {
      const timer = { t: sec, fn };
      timers.push(timer);
      ensureLoop();
      return timer;
    };

    const cancel = (timer: SimTimer | null) => {
      if (!timer) return;
      const idx = timers.indexOf(timer);
      if (idx > -1) timers.splice(idx, 1);
    };

    const makeWord = (word: string): LiveWord => {
      const el = document.createElement("span");
      el.style.position = "absolute";
      el.style.left = "0";
      el.style.top = "0";
      el.style.display = "inline-flex";
      el.style.whiteSpace = "nowrap";

      const chars = [...word];
      const letters: LetterItem[] = chars.map((ch, charIdx) => {
        const l = document.createElement("span");
        l.textContent = ch;
        l.style.display = "inline-block";
        l.style.whiteSpace = "pre";
        if (accentPeriod && ch === "." && charIdx === chars.length - 1) {
          l.style.color = "var(--accent)";
        }
        el.appendChild(l);
        return { el: l, s: createSpring(1, 420, 26, prefersReducedMotion) };
      });

      slot.appendChild(el);
      return { el, letters, out: false };
    };

    const pruneOutgoing = (keepCount: number) => {
      const outgoing = live.filter((item) => item.out);
      const excess = outgoing.length - keepCount;
      if (excess <= 0) return;
      for (let i = 0; i < excess; i++) {
        outgoing[i].el.remove();
        const idx = live.indexOf(outgoing[i]);
        if (idx > -1) live.splice(idx, 1);
      }
    };

    const show = (word: string, first: boolean) => {
      live.forEach((w) => {
        if (w.out) return;
        w.out = true;
        if (prefersReducedMotion) {
          w.el.remove();
          live = live.filter((item) => item !== w);
          return;
        }
        w.letters.forEach((l, k) => {
          l.el.style.willChange = "transform, opacity";
          after(k * 0.022, () => {
            l.s.t = -1;
          });
        });
        after(1, () => {
          w.el.remove();
          live = live.filter((item) => item !== w);
        });
      });
      pruneOutgoing(1);

      const w = makeWord(word);
      w.letters.forEach((l, k) => {
        if (first || prefersReducedMotion) {
          l.s.x = 0;
          l.s.t = 0;
        } else {
          l.el.style.willChange = "transform, opacity";
          after(0.06 + k * 0.028, () => {
            l.s.t = 0;
          });
        }
      });

      live.push(w);
      widthSpring.t = w.el.offsetWidth;
      if (first || prefersReducedMotion) {
        widthSpring.x = widthSpring.t;
        paintImmediate();
      } else {
        ensureLoop();
      }
    };

    const schedule = () => {
      window.clearTimeout(cycleTimeoutId);
      cancel(cycleTimer);
      cycleTimer = null;
      if (prefersReducedMotion || words.length <= 1 || document.hidden) return;
      cycleTimeoutId = window.setTimeout(() => {
        if (!disposed && !document.hidden) next(false);
      }, intervalSec * 1000);
    };

    const next = (fromUser: boolean) => {
      index = (index + 1) % words.length;
      setActiveIndex(index);
      onIndexChangeRef.current?.(index);
      show(words[index], false);
      if (fromUser) playSound("tick");
      schedule();
    };

    triggerNextRef.current = () => next(true);

    show(words[0], true);
    schedule();

    // Re-measure once web fonts finish loading or viewport resizes
    const remeasure = () => {
      if (disposed) return;
      const current = live[live.length - 1];
      if (current) {
        widthSpring.t = current.el.offsetWidth;
        if (prefersReducedMotion) {
          widthSpring.x = widthSpring.t;
          paintImmediate();
        } else {
          ensureLoop();
        }
      }
    };

    const onVisibilityChange = () => {
      if (disposed) return;
      if (document.hidden) {
        window.clearTimeout(cycleTimeoutId);
        cancel(cycleTimer);
        cycleTimer = null;
        return;
      }

      timers.length = 0;
      pruneOutgoing(0);
      const current = live[live.length - 1];
      if (current) {
        for (const l of current.letters) {
          l.s.x = 0;
          l.s.v = 0;
          l.s.t = 0;
          l.el.style.willChange = "";
        }
        widthSpring.t = current.el.offsetWidth;
        widthSpring.x = widthSpring.t;
        widthSpring.v = 0;
        paintImmediate();
      }
      last = performance.now();
      schedule();
    };

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(remeasure);
    }
    window.addEventListener("resize", remeasure, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    const loop = (now: number) => {
      rafId = 0;
      if (disposed) return;
      const dt = document.hidden ? 0 : Math.min((now - last) / 1000, 1 / 30);
      last = now;

      if (dt > 0) {
        for (let i = timers.length - 1; i >= 0; i--) {
          timers[i].t -= dt;
          if (timers[i].t <= 0) {
            const [fired] = timers.splice(i, 1);
            fired.fn();
          }
        }

        const sub = 4;
        const subDt = dt / sub;
        for (let k = 0; k < sub; k++) {
          stepSpring(widthSpring, subDt);
          for (const w of live) {
            for (const l of w.letters) {
              stepSpring(l.s, subDt);
            }
          }
        }
      }

      paintImmediate();

      let settled =
        timers.length === 0 &&
        Math.abs(widthSpring.x - widthSpring.t) < 0.2 &&
        Math.abs(widthSpring.v) < 0.5;

      if (settled) {
        for (const w of live) {
          for (const l of w.letters) {
            if (Math.abs(l.s.x - l.s.t) > 0.004 || Math.abs(l.s.v) > 0.02) {
              settled = false;
              break;
            }
          }
          if (!settled) break;
        }
      }

      if (settled) {
        for (const w of live) {
          for (const l of w.letters) {
            l.el.style.willChange = "";
          }
        }
        return;
      }

      rafId = requestAnimationFrame(loop);
    };

    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(cycleTimeoutId);
      window.removeEventListener("resize", remeasure);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      triggerNextRef.current = null;
      slot.innerHTML = "";
    };
  }, [accentPeriod, intervalSec, prefersReducedMotion, words]);

  const handleManualRoll = useCallback(() => {
    triggerNextRef.current?.();
  }, []);

  const currentWord = words[activeIndex] ?? words[0] ?? "";
  const initialWord = words[0] ?? "";

  return (
    <button
      type="button"
      onClick={handleManualRoll}
      title="Select to cycle capability"
      className={`group pressable inline-flex max-w-full cursor-pointer items-center rounded-[6px] text-left decoration-[var(--accent)]/60 decoration-dotted underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-deep)] ${className}`}
    >
      <span
        ref={slotRef}
        aria-hidden="true"
        className="relative inline-block h-[1.12em] align-baseline transition-colors duration-200 group-hover:text-[var(--ink)]"
        style={{ clipPath: "inset(-0.08em -0.5em)" }}
      >
        {initialWord}
      </span>
      <span className="sr-only">{currentWord} — show next capability</span>
    </button>
  );
}
