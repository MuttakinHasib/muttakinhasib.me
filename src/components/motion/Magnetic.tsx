"use client";

import React, { useEffect, useRef } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

interface MagneticProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
  disabled?: boolean;
}

export function Magnetic({
  children,
  className = "",
  strength = 0.32,
  disabled = false,
}: MagneticProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { prefersReducedMotion } = usePortfolio();

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion || disabled) {
      if (el) {
        el.style.transform = "";
        el.style.willChange = "";
      }
      return;
    }

    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;

    const stiffness = 220 / 0.6;
    const damping = 30;
    let x = 0;
    let y = 0;
    let vx = 0;
    let vy = 0;
    let tx = 0;
    let ty = 0;
    let raf = 0;
    let lastTime = 0;

    const step = (now: number) => {
      const dt = Math.min(0.032, lastTime ? (now - lastTime) / 1000 : 1 / 60);
      lastTime = now;

      const ax = (tx - x) * stiffness - vx * damping;
      const ay = (ty - y) * stiffness - vy * damping;
      vx += ax * dt;
      vy += ay * dt;
      x += vx * dt;
      y += vy * dt;

      el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;

      const settled =
        Math.abs(tx - x) < 0.05 &&
        Math.abs(ty - y) < 0.05 &&
        Math.abs(vx) < 0.1 &&
        Math.abs(vy) < 0.1;

      if (settled && tx === 0 && ty === 0) {
        el.style.transform = "";
        el.style.willChange = "";
        raf = 0;
        lastTime = 0;
        return;
      }

      raf = requestAnimationFrame(step);
    };

    const ensureLoop = () => {
      if (!raf) {
        el.style.willChange = "transform";
        lastTime = 0;
        raf = requestAnimationFrame(step);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = el.getBoundingClientRect();
      // Subtract current translation so the spring tracks the untransformed anchor center
      const cx = rect.left + rect.width / 2 - x;
      const cy = rect.top + rect.height / 2 - y;
      tx = (e.clientX - cx) * strength;
      ty = (e.clientY - cy) * strength;
      ensureLoop();
    };

    const reset = () => {
      tx = 0;
      ty = 0;
      ensureLoop();
    };

    el.addEventListener("pointermove", onPointerMove, { passive: true });
    el.addEventListener("pointerleave", reset, { passive: true });
    el.addEventListener("pointercancel", reset, { passive: true });
    window.addEventListener("blur", reset);

    return () => {
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerleave", reset);
      el.removeEventListener("pointercancel", reset);
      window.removeEventListener("blur", reset);
      if (raf) cancelAnimationFrame(raf);
      el.style.transform = "";
      el.style.willChange = "";
    };
  }, [prefersReducedMotion, strength, disabled]);

  return (
    <div ref={ref} className={`inline-block ${className}`}>
      {children}
    </div>
  );
}
