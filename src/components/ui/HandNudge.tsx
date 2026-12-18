"use client";

import React, { useEffect, useRef, useState } from "react";

type HandNudgeProps = {
  label: string;
  /** Which way the hand-drawn arrow points. */
  arrow?: "up-left" | "up-right" | "down-left" | "down-right" | "left" | "right";
  /** Positioning classes; the nearest positioned ancestor is the anchor. */
  className?: string;
};

/**
 * Handwritten "try me" hint. Draws itself in once when scrolled into view and
 * fades away for good on the first press inside its parent.
 */
export function HandNudge({ label, arrow = "up-right", className = "" }: HandNudgeProps) {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 }
    );
    io.observe(el);

    const scope = el.parentElement;
    const dismiss = () => setDismissed(true);
    scope?.addEventListener("pointerdown", dismiss, { once: true });
    scope?.addEventListener("keydown", dismiss, { once: true });
    return () => {
      io.disconnect();
      scope?.removeEventListener("pointerdown", dismiss);
      scope?.removeEventListener("keydown", dismiss);
    };
  }, []);

  const mirrored = arrow === "up-left" || arrow === "down-left" || arrow === "left";
  const left = arrow === "left" || arrow === "right";
  const down = arrow === "down-left" || arrow === "down-right";

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className={`b-click pointer-events-none absolute z-20 hidden ${down ? "items-start" : left ? "items-center" : "items-end"} gap-1.5 transition-[opacity,transform,filter] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transform-none motion-reduce:filter-none sm:flex ${
        mirrored ? "flex-row-reverse" : ""
      } ${inView ? "is-on" : ""} ${
        dismissed
          ? "translate-y-[-4px] scale-[0.96] opacity-0 blur-[2px]"
          : "translate-y-0 scale-100 opacity-100 blur-0"
      } ${className}`}
    >
      <span
        className="b-click-text whitespace-nowrap !text-[19px]"
        style={{ transform: `rotate(${mirrored ? 3 : -4}deg)` }}
      >
        {label}
      </span>
      <svg
        width="38"
        height="32"
        viewBox="0 0 38 32"
        className={`shrink-0 overflow-visible ${down ? "mt-1" : "mb-1"} ${
          arrow === "left" ? "-rotate-[135deg]" : arrow === "right" ? "rotate-45" : mirrored && down ? "-scale-100" : mirrored ? "-scale-x-100" : down ? "-scale-y-100" : ""
        }`}
      >
        <path className="b-click-line" d="M 3 27 Q 24 25 29 5" />
        <path className="b-click-head" d="M 23 11 L 29 4 L 34 11" />
      </svg>
    </div>
  );
}
