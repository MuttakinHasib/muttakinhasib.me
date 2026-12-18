"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

gsap.registerPlugin(DrawSVGPlugin);

export type MenuRouteKey = "work" | "capabilities" | "about" | "notes" | "contact";

interface MenuChapterSketchProps {
  routeKey: MenuRouteKey;
  /** Whether this chapter is the active preview layer. */
  active: boolean;
  /** Whether the MenuDrawer itself is currently open. */
  open: boolean;
  className?: string;
}

/**
 * Compiles [data-a] primitives inside a 240×150 Swiss drafting SVG into a normalized 0..1
 * GSAP timeline matching CapabilitySketch:
 *   draw  -> DrawSVG 0% -> 100% (power2.inOut)
 *   pop   -> scale 0 -> 1 (back.out(2.2))
 *   fade  -> opacity 0 -> 1
 *   data-out / data-out-o -> softens red construction guides once geometry lands
 */
function buildMenuSketchTimeline(
  svg: SVGSVGElement,
  vars?: gsap.TimelineVars,
): gsap.core.Timeline {
  const tl = gsap.timeline({ defaults: { ease: "power2.out" }, ...vars });
  const nodes = svg.querySelectorAll<SVGElement>("[data-a]");

  nodes.forEach((el) => {
    const mode = el.dataset.a;
    const t = Number(el.dataset.t ?? 0);
    const d = el.dataset.d !== undefined ? Number(el.dataset.d) : undefined;

    if (mode === "draw") {
      gsap.set(el, { drawSVG: "0% 0%" });
      tl.to(el, { drawSVG: "0% 100%", duration: d ?? 0.2, ease: "power2.inOut" }, t);
    } else if (mode === "pop") {
      gsap.set(el, { scale: 0, transformOrigin: "50% 50%" });
      tl.to(el, { scale: 1, duration: d ?? 0.08, ease: "back.out(2.2)" }, t);
    } else if (mode === "fade") {
      gsap.set(el, { opacity: 0 });
      tl.to(el, { opacity: 1, duration: d ?? 0.12 }, t);
    }

    if (el.dataset.out !== undefined) {
      const outT = Number(el.dataset.out);
      const outO = el.dataset.outO !== undefined ? Number(el.dataset.outO) : 0;
      tl.to(el, { opacity: outO, duration: 0.1 }, outT);
    }
  });

  tl.to({}, { duration: 0.001 }, 1);
  return tl;
}

/**
 * Five animated architectural DrawSVG sketches (240×150) for the MenuDrawer chapters,
 * built on the exact stroke-and-guide grammar of CapabilitySketch in inverted polarity.
 */
export function MenuChapterSketch({
  routeKey,
  active,
  open,
  className = "",
}: MenuChapterSketchProps) {
  const { prefersReducedMotion } = usePortfolio();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const prevOpenRef = useRef(false);

  useEffect(() => {
    const svg = svgRef.current;
    const wasOpen = prevOpenRef.current;
    prevOpenRef.current = open;
    if (!svg) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        svg.querySelectorAll<SVGElement>("[data-out]").forEach((el) => {
          const outO = el.dataset.outO !== undefined ? Number(el.dataset.outO) : 0;
          gsap.set(el, { opacity: outO });
        });
        return;
      }

      if (!active || !open) return;

      const delay = !wasOpen && open ? 0.2 : 0.04;
      const tl = buildMenuSketchTimeline(svg, { delay });
      tl.timeScale(0.88);
    }, svg);

    return () => ctx.revert();
  }, [active, open, routeKey, prefersReducedMotion]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 240 150"
      aria-hidden="true"
      className={`sketch sketch-inverted block w-full overflow-visible ${className}`}
    >
      {routeKey === "work" && (
        <>
          {/* Red drafting construction guides */}
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M0 75.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.05" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M26.5 0V150" />
          <path className="sk-guide" data-a="draw" data-t="0.09" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M240 20.5H0" />
          {/* Flagship interactive reel browser frame */}
          <rect className="sk-line" data-a="draw" data-t="0.14" data-d="0.26" x="26.5" y="20.5" width="144" height="98" rx="8" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.3" data-d="0.12" d="M26.5 36.5H170.5" />
          <circle className="sk-soft" data-a="pop" data-t="0.38" cx="35.5" cy="28.5" r="2" />
          <circle className="sk-soft" data-a="pop" data-t="0.41" cx="42.5" cy="28.5" r="2" />
          <circle className="sk-soft" data-a="pop" data-t="0.44" cx="49.5" cy="28.5" r="2" />
          {/* Mini interactive node graph inside reel */}
          <rect className="sk-line" data-a="draw" data-t="0.36" data-d="0.16" x="39.5" y="61.5" width="32" height="24" rx="5" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.48" data-d="0.14" d="M71.5 73.5C82 73.5 82 56.5 94.5 56.5" />
          <path className="sk-accent-line" data-a="draw" data-t="0.52" data-d="0.14" d="M71.5 73.5C82 73.5 82 91.5 94.5 91.5" />
          <rect className="sk-line" data-a="draw" data-t="0.54" data-d="0.16" x="94.5" y="45.5" width="34" height="22" rx="4.5" />
          <rect className="sk-line" data-a="draw" data-t="0.58" data-d="0.16" x="94.5" y="80.5" width="34" height="22" rx="4.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.68" cx="55.5" cy="73.5" r="3" />
          <circle className="sk-dot" data-a="pop" data-t="0.72" cx="111.5" cy="91.5" r="3" />
          {/* Overlapping shipped-work ledger card */}
          <rect className="sk-paper" data-a="fade" data-t="0.56" data-d="0.12" x="152.5" y="44.5" width="62" height="84" rx="7" />
          <rect className="sk-line" data-a="draw" data-t="0.58" data-d="0.22" x="152.5" y="44.5" width="62" height="84" rx="7" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.72" data-d="0.12" d="M163 60.5H204M163 71.5H196M163 82.5H201" />
          {/* Shipped verified focal badge */}
          <circle className="sk-dot" data-a="pop" data-t="0.82" cx="183.5" cy="107.5" r="11" />
          <path className="sk-check" data-a="draw" data-t="0.89" data-d="0.09" d="M178.5 107.5L182 111L189 104" />
        </>
      )}

      {routeKey === "capabilities" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M0 24.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.05" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M240 126.5H0" />
          <path className="sk-guide" data-a="draw" data-t="0.09" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M114.5 0V150" />
          {/* Expanded primary discipline panel (1 of 8) */}
          <rect className="sk-line" data-a="draw" data-t="0.15" data-d="0.24" x="22.5" y="24.5" width="88" height="102" rx="7" />
          <circle className="sk-line sk-thin" data-a="draw" data-t="0.34" data-d="0.16" cx="66.5" cy="60.5" r="18" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.44" data-d="0.12" d="M44.5 60.5H88.5M66.5 38.5V82.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.56" cx="66.5" cy="60.5" r="4.5" />
          <path className="sk-type" data-a="draw" data-t="0.62" data-d="0.14" d="M35.5 96.5H82.5" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.7" data-d="0.12" d="M35.5 109.5H95.5" />
          {/* 7 collapsed companion discipline spines (8 total) */}
          {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
            const x = 117.5 + idx * 14.5;
            const start = (0.32 + idx * 0.045).toFixed(3);
            return (
              <g key={x}>
                <rect
                  className={idx === 0 ? "sk-accent-line" : "sk-line sk-thin"}
                  data-a="draw"
                  data-t={start}
                  data-d="0.18"
                  x={x}
                  y="24.5"
                  width="10.5"
                  height="102"
                  rx="3"
                />
                <path
                  className="sk-line sk-thin"
                  data-a="draw"
                  data-t={(0.66 + idx * 0.025).toFixed(3)}
                  data-d="0.08"
                  d={`M${x + 5.25} 34V44`}
                />
              </g>
            );
          })}
          {/* Focal fan-sweep dot on active spine */}
          <circle className="sk-dot" data-a="pop" data-t="0.86" cx="122.75" cy="113" r="3" />
        </>
      )}

      {routeKey === "about" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M120.5 0V150" />
          <path className="sk-guide" data-a="draw" data-t="0.05" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M0 75.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.09" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M34 114L206 36" />
          {/* Bottom Cloud & Delivery isometric plate */}
          <path className="sk-line sk-thin" data-a="draw" data-t="0.16" data-d="0.22" d="M120.5 84L184.5 108L120.5 132L56.5 108Z" />
          {/* Middle Multi-Tenant Backend plate */}
          <path className="sk-line sk-thin" data-a="draw" data-t="0.28" data-d="0.22" d="M120.5 58L184.5 82L120.5 106L56.5 82Z" />
          {/* Vertical architectural alignment pillars */}
          <path className="sk-line sk-thin" data-a="draw" data-t="0.46" data-d="0.14" d="M56.5 56V108M184.5 56V108" />
          {/* Top Canvas & Interaction plate (opaque fill masks lower edges cleanly) */}
          <path className="sk-paper" data-a="fade" data-t="0.4" data-d="0.1" d="M120.5 32L184.5 56L120.5 80L56.5 56Z" />
          <path className="sk-line" data-a="draw" data-t="0.42" data-d="0.24" d="M120.5 32L184.5 56L120.5 80L56.5 56Z" />
          {/* Red vertical ownership plumb-line through all layers */}
          <path className="sk-accent-line" data-a="draw" data-t="0.64" data-d="0.18" d="M120.5 18V122" />
          {/* Coordinate target ring & Dhaka beacon */}
          <circle className="sk-accent-line" data-a="draw" data-t="0.74" data-d="0.14" cx="120.5" cy="56" r="12" />
          <circle className="sk-dot" data-a="pop" data-t="0.86" cx="120.5" cy="56" r="4.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.9" cx="120.5" cy="108" r="3" />
        </>
      )}

      {routeKey === "notes" && (
        <>
          {/* Bleed construction guides */}
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M0 24.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.04" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M240 126.5H0" />
          <path className="sk-guide" data-a="draw" data-t="0.08" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M44.5 0V150" />
          <path className="sk-guide" data-a="draw" data-t="0.12" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M196.5 150V0" />
          {/* 4:3 Editorial Note plate */}
          <rect className="sk-line" data-a="draw" data-t="0.16" data-d="0.26" x="44.5" y="24.5" width="152" height="102" rx="6" />
          {/* Printmaker red crop ticks on all 4 corners */}
          <path className="sk-accent-line" data-a="draw" data-t="0.34" data-d="0.1" d="M32.5 24.5H41.5M44.5 12.5V21.5" />
          <path className="sk-accent-line" data-a="draw" data-t="0.38" data-d="0.1" d="M199.5 24.5H208.5M196.5 12.5V21.5" />
          <path className="sk-accent-line" data-a="draw" data-t="0.42" data-d="0.1" d="M32.5 126.5H41.5M44.5 129.5V138.5" />
          <path className="sk-accent-line" data-a="draw" data-t="0.46" data-d="0.1" d="M199.5 126.5H208.5M196.5 129.5V138.5" />
          {/* Editorial typography & marginalia */}
          <path className="sk-type" data-a="draw" data-t="0.46" data-d="0.14" d="M58.5 44.5H136.5" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.54" data-d="0.14" d="M58.5 58.5H120.5M58.5 67.5H108.5M58.5 76.5H98.5" />
          {/* Embedded 8.3ms frame-budget micro-diagram */}
          <rect className="sk-line sk-thin" data-a="draw" data-t="0.58" data-d="0.16" x="108.5" y="72.5" width="74" height="40" rx="4" />
          <path
            className="sk-accent-line"
            data-a="draw"
            data-t="0.7"
            data-d="0.2"
            d="M115.5 101.5H127.5L133.5 85.5L141.5 97.5L149.5 79.5L157.5 94.5L164.5 89.5H175.5"
          />
          <circle className="sk-dot" data-a="pop" data-t="0.88" cx="175.5" cy="89.5" r="3.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.82" cx="62.5" cy="108.5" r="3" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.8" data-d="0.1" d="M71.5 108.5H96.5" />
        </>
      )}

      {routeKey === "contact" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M0 75.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.05" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M98.5 0V150" />
          <path className="sk-guide" data-a="draw" data-t="0.1" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M240 34.5H0" />
          {/* Direct correspondence envelope */}
          <rect className="sk-line" data-a="draw" data-t="0.16" data-d="0.26" x="30.5" y="34.5" width="132" height="84" rx="8" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.34" data-d="0.2" d="M33.5 39.5L96.5 81.5L159.5 39.5" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.48" data-d="0.14" d="M44.5 96.5H92.5M44.5 105.5H76.5" />
          {/* Signal dispatch arc to availability beacon */}
          <path className="sk-accent-line" data-a="draw" data-t="0.56" data-d="0.18" d="M162.5 75.5C178 75.5 180 54.5 196 54.5" />
          <circle className="sk-accent-line" data-a="draw" data-t="0.68" data-d="0.16" cx="204.5" cy="54.5" r="11.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.8" cx="204.5" cy="54.5" r="4.5" />
          {/* Verified reply / ready stamp */}
          <circle className="sk-dot" data-a="pop" data-t="0.84" cx="152.5" cy="108.5" r="11" />
          <path className="sk-check" data-a="draw" data-t="0.9" data-d="0.09" d="M147.5 108.5L151 112L158 105" />
        </>
      )}
    </svg>
  );
}
