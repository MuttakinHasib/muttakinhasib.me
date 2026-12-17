"use client";

import React, { useEffect, useRef } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

export function MeasureFrame({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const hLineRef = useRef<HTMLDivElement | null>(null);
  const vLineRef = useRef<HTMLDivElement | null>(null);
  const coordsRef = useRef<HTMLSpanElement | null>(null);
  const { prefersReducedMotion } = usePortfolio();

  useEffect(() => {
    const host = hostRef.current;
    if (!host || prefersReducedMotion) return;

    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;

    let raf = 0;
    let mx = 0;
    let my = 0;
    let visible = false;

    const paint = () => {
      raf = 0;
      const opacity = visible ? "1" : "0";
      if (hLineRef.current) {
        hLineRef.current.style.opacity = opacity;
        hLineRef.current.style.transform = `translate3d(0, ${my.toFixed(1)}px, 0)`;
      }
      if (vLineRef.current) {
        vLineRef.current.style.opacity = opacity;
        vLineRef.current.style.transform = `translate3d(${mx.toFixed(1)}px, 0, 0)`;
      }
      if (coordsRef.current) {
        coordsRef.current.style.opacity = opacity;
        coordsRef.current.textContent = `${String(Math.round(mx)).padStart(3, "0")} × ${String(
          Math.round(my)
        ).padStart(3, "0")}`;
      }
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = host.getBoundingClientRect();
      mx = Math.max(0, Math.min(rect.width, e.clientX - rect.left));
      my = Math.max(0, Math.min(rect.height, e.clientY - rect.top));
      visible = true;
      schedule();
    };

    const onPointerLeave = () => {
      visible = false;
      schedule();
    };

    host.addEventListener("pointermove", onPointerMove, { passive: true });
    host.addEventListener("pointerleave", onPointerLeave, { passive: true });

    return () => {
      host.removeEventListener("pointermove", onPointerMove);
      host.removeEventListener("pointerleave", onPointerLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [prefersReducedMotion]);

  return (
    <div ref={hostRef} className={`relative ${className}`}>
      {children}
      {/* Crosshairs & live coordinate readout (fine pointer hover only) */}
      <div
        ref={hLineRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-x-0 top-0 z-20 hidden h-[1px] bg-[var(--accent)]/35 transition-opacity duration-200 ease-[var(--ease-lens)] md:block"
      />
      <div
        ref={vLineRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute inset-y-0 left-0 z-20 hidden w-[1px] bg-[var(--accent)]/35 transition-opacity duration-200 ease-[var(--ease-lens)] md:block"
      />
      <span
        ref={coordsRef}
        aria-hidden="true"
        style={{ opacity: 0 }}
        className="pointer-events-none absolute end-3 bottom-2 z-20 hidden rounded-[3px] border border-[var(--line)] bg-[var(--paper)]/92 px-1.5 py-0.5 font-mono text-[10px] text-[var(--accent-deep)] transition-opacity duration-200 ease-[var(--ease-lens)] md:inline-block"
      >
        000 × 000
      </span>
    </div>
  );
}
