"use client";

import React, { useEffect, useRef } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

export function HoverLens({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const posRef = useRef<HTMLDivElement | null>(null);
  const ringRef = useRef<HTMLDivElement | null>(null);
  const { prefersReducedMotion } = usePortfolio();

  useEffect(() => {
    const host = hostRef.current;
    const pos = posRef.current;
    const ring = ringRef.current;
    if (!host || !pos || !ring || prefersReducedMotion) return;

    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;

    let raf = 0;
    let x = 0;
    let y = 0;
    let inside = false;

    const paint = () => {
      raf = 0;
      pos.style.transform = `translate3d(${(x - 64).toFixed(1)}px, ${(y - 64).toFixed(1)}px, 0)`;
      ring.style.opacity = inside ? "1" : "0";
      ring.style.scale = inside ? "1" : "0.6";
    };

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const rect = host.getBoundingClientRect();
      x = e.clientX - rect.left;
      y = e.clientY - rect.top;
      inside = true;
      schedule();
    };

    const onPointerLeave = () => {
      inside = false;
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
      <div
        ref={posRef}
        aria-hidden="true"
        style={{ transform: "translate3d(-64px, -64px, 0)" }}
        className="pointer-events-none absolute top-0 left-0 z-30 hidden md:block"
      >
        <div
          ref={ringRef}
          style={{ opacity: 0, scale: "0.6" }}
          className="hover-lens-glass flex items-center justify-center"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
        </div>
      </div>
    </div>
  );
}
