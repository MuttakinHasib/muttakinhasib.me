"use client";

import React, { useEffect, useRef, useState } from "react";

export function Preloader() {
  const [phase, setPhase] = useState<"active" | "exiting" | "done">("active");
  const pctRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let alreadySeen = false;
    try {
      alreadySeen = window.sessionStorage.getItem("hasib-intro-seen") === "1";
    } catch {
      alreadySeen = true;
    }

    if (mq.matches || alreadySeen) {
      document.documentElement.classList.add("intro-done");
      const id = requestAnimationFrame(() => setPhase("done"));
      return () => cancelAnimationFrame(id);
    }

    let raf = 0;
    let exitTimer = 0;
    const start = performance.now();
    const duration = 1050;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // cubic-bezier(.33, 1, .68, 1) ease-out approximation
      const eased = 1 - Math.pow(1 - t, 3);
      if (pctRef.current) {
        pctRef.current.textContent = String(Math.round(eased * 100)).padStart(3, "0");
      }
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        setPhase("exiting");
        try {
          window.sessionStorage.setItem("hasib-intro-seen", "1");
        } catch {
          // Ignore storage error
        }
        exitTimer = window.setTimeout(() => {
          document.documentElement.classList.add("intro-done");
          setPhase("done");
        }, 420);
      }
    };

    raf = requestAnimationFrame(tick);

    // 2.4s hard failsafe
    const failsafe = window.setTimeout(() => {
      document.documentElement.classList.add("intro-done");
      setPhase("done");
    }, 2400);

    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(exitTimer);
      window.clearTimeout(failsafe);
    };
  }, []);

  if (phase === "done") return null;

  return (
    <div
      aria-hidden="true"
      className={`preloader fixed inset-0 z-[220] flex flex-col justify-between bg-[#0f0f11] px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] text-[#f1f1ee] transition-[opacity,clip-path] duration-400 ease-[var(--ease-lens)] md:px-12 md:py-10 ${
        phase === "exiting"
          ? "pointer-events-none opacity-0"
          : "opacity-100"
      }`}
      style={{
        clipPath:
          phase === "exiting"
            ? "inset(0 0 100% 0)"
            : "inset(0 0 0% 0)",
      }}
    >
      <div className="flex items-center justify-between font-mono text-xs tracking-[0.08em] text-[#87878f]">
        <span className="font-sans text-xl font-semibold tracking-[-0.03em] text-[#f1f1ee]">
          hasib<span className="text-[#ff3e3e]">.</span>
        </span>
        <span>23.810° N, 90.413° E</span>
      </div>

      <div className="my-auto flex flex-col items-start gap-3">
        <span className="font-mono text-xs uppercase tracking-[0.14em] text-[#ff3e3e]">
          Look closer.
        </span>
        <div className="font-display text-[clamp(3rem,10vw,7.5rem)] leading-[0.94] font-medium tracking-[-0.035em] tabular-nums text-[#f1f1ee]">
          <span ref={pctRef}>000</span> <span className="text-[#ff3e3e]">%</span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-[#f1f1ee]/15 pt-4 font-mono text-[11px] text-[#87878f]">
        <span>Muttakin Islam Hasib</span>
        <span>Senior Full Stack Engineer</span>
      </div>
    </div>
  );
}
