"use client";

import React, { useEffect, useRef } from "react";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

interface ScrollRevealProps {
  children: React.ReactNode;
  variant?: "up" | "fade";
  assemble?: boolean;
  delayIndex?: number;
  delayMs?: number;
  className?: string;
}

export function ScrollReveal({
  children,
  variant = "up",
  assemble = false,
  delayIndex,
  delayMs,
  className = "",
}: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const { prefersReducedMotion } = usePortfolio();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (prefersReducedMotion) {
      el.classList.add(assemble ? "is-built" : "is-in");
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          el.classList.add(assemble ? "is-built" : "is-in");
          observer.disconnect();
        }
      },
      { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [assemble, prefersReducedMotion]);

  const style: React.CSSProperties = {};
  if (delayIndex !== undefined) {
    (style as Record<string, string>)["--i"] = String(delayIndex);
  }
  if (delayMs !== undefined) {
    (style as Record<string, string>)["--d"] = `${delayMs}ms`;
  }

  return (
    <div
      ref={ref}
      data-reveal={assemble ? undefined : variant}
      data-assemble={assemble ? "true" : undefined}
      style={style}
      className={className}
    >
      {children}
    </div>
  );
}
