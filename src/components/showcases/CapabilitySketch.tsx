"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import type { CapabilitySlug } from "@/data/capabilities";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

interface CapabilitySketchProps {
  slug: CapabilitySlug;
  /** Playback mode matching metic.studio: hover (fan), scroll (/capabilities), autoplay (/capabilities/[slug]). */
  mode?: "hover" | "scroll" | "autoplay";
  /** Used in "hover" mode to trigger draw-in when a fan panel becomes active. */
  active?: boolean;
  className?: string;
}

/**
 * Compiles all [data-a] children inside an SVG into a normalized 0..1 GSAP timeline,
 * matching metic.studio's exact sketch choreography:
 *   draw  -> DrawSVG 0% -> 100% (power2.inOut)
 *   pop   -> scale 0 -> 1 (back.out(2.6))
 *   fade  -> opacity 0 -> 1
 *   slide -> translate + opacity -> 0 / 1 (power3.out)
 *   data-out / data-out-o -> soften or dissolve construction guides at target timestamp
 */
function buildSketchTimeline(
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
      tl.to(el, { scale: 1, duration: d ?? 0.08, ease: "back.out(2.6)" }, t);
    } else if (mode === "fade") {
      gsap.set(el, { opacity: 0 });
      tl.to(el, { opacity: 1, duration: d ?? 0.12 }, t);
    } else if (mode === "slide") {
      const sx = Number(el.dataset.sx ?? 0);
      const sy = Number(el.dataset.sy ?? 0);
      gsap.set(el, { opacity: 0, x: sx, y: sy });
      tl.to(el, { opacity: 1, x: 0, y: 0, duration: d ?? 0.16, ease: "power3.out" }, t);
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
 * Pure geometric Swiss drafting sketches (240×150) modeled directly on metic.studio's
 * stroke-drawn Sketch language: red construction guides (opacity 0.55 -> 0.18),
 * crisp 1.4px ink outlines, 1px 55% connectors, and minimal #ff3e3e focal accents.
 */
export function CapabilitySketch({
  slug,
  mode = "hover",
  active = true,
  className = "",
}: CapabilitySketchProps) {
  const { prefersReducedMotion } = usePortfolio();
  const svgRef = useRef<SVGSVGElement | null>(null);

  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        svg.querySelectorAll<SVGElement>("[data-out]").forEach((el) => {
          const outO = el.dataset.outO !== undefined ? Number(el.dataset.outO) : 0;
          gsap.set(el, { opacity: outO });
        });
        return;
      }

      if (mode === "scroll") {
        const scope = svg.closest<HTMLElement>("[data-sketch-scope]");
        const isDesktop = window.matchMedia("(min-width: 768px)").matches;
        buildSketchTimeline(svg, {
          scrollTrigger: {
            trigger: scope ?? svg,
            start: "top 80%",
            end: isDesktop && scope ? "center 42%" : "top 18%",
            scrub: 0.7,
          },
        });
        return;
      }

      if (mode === "autoplay") {
        const tl = buildSketchTimeline(svg, { delay: 0.35 });
        tl.timeScale(0.36);
        return;
      }

      // Default: "hover" mode (homepage accordion fan)
      if (!active) return;
      const tl = buildSketchTimeline(svg);
      tl.timeScale(0.58);
      tl.delay(0.14);
    }, svg);

    return () => ctx.revert();
  }, [active, mode, slug, prefersReducedMotion]);

  return (
    <svg
      ref={svgRef}
      viewBox="0 0 240 150"
      aria-hidden="true"
      className={`sketch block w-full overflow-visible ${className}`}
    >
      {slug === "01-node-canvas" && (
        <>
          {/* Construction guides */}
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M0 75.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.05" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M120.5 0V150" />
          <path className="sk-guide" data-a="draw" data-t="0.1" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M240 22.5H0" />
          {/* Input node -> 2 middle nodes -> output canvas */}
          <rect className="sk-line" data-a="draw" data-t="0.16" data-d="0.22" x="16.5" y="60.5" width="44" height="30" rx="6" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.32" data-d="0.18" d="M60.5 75.5C78 75.5 78 45.5 98.5 45.5" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.34" data-d="0.18" d="M60.5 75.5C78 75.5 78 105.5 98.5 105.5" />
          <rect className="sk-line" data-a="draw" data-t="0.42" data-d="0.2" x="98.5" y="30.5" width="44" height="30" rx="6" />
          <rect className="sk-line" data-a="draw" data-t="0.46" data-d="0.2" x="98.5" y="90.5" width="44" height="30" rx="6" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.56" data-d="0.18" d="M142.5 45.5C160 45.5 158 63 176.5 63" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.58" data-d="0.18" d="M142.5 105.5C160 105.5 158 88 176.5 88" />
          <rect className="sk-line" data-a="draw" data-t="0.62" data-d="0.24" x="176.5" y="20.5" width="46" height="110" rx="9" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.76" data-d="0.1" d="M193 29H206M191 122H208" />
          {/* Focal red node dots & final check badge */}
          <circle className="sk-dot" data-a="pop" data-t="0.5" cx="38.5" cy="75.5" r="3.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.6" cx="120.5" cy="45.5" r="3.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.68" cx="120.5" cy="105.5" r="3.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.82" cx="199.5" cy="75.5" r="13" />
          <path className="sk-check" data-a="draw" data-t="0.89" data-d="0.09" d="M193 75.5L198 80.5L206.5 70.5" />
        </>
      )}

      {slug === "02-ai-products" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M0 75.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.05" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M120.5 0V150" />
          <path className="sk-guide" data-a="draw" data-t="0.1" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M40.5 0V150" />
          {/* Prompt bubble */}
          <rect className="sk-line" data-a="draw" data-t="0.16" data-d="0.22" x="40.5" y="18.5" width="126" height="32" rx="8" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.32" data-d="0.14" d="M54 31H128M54 39H104" />
          {/* 15-bar streaming SSE / voice waveform */}
          {[10, 16, 24, 14, 28, 18, 34, 42, 34, 22, 30, 16, 22, 12, 16].map((h, i) => {
            const x = 57 + i * 9;
            const y1 = 75.5 - h / 2;
            const y2 = 75.5 + h / 2;
            const isCenter = i >= 6 && i <= 8;
            return (
              <path
                key={i}
                className={isCenter ? "sk-accent-line sk-thick" : "sk-line sk-thin"}
                data-a="draw"
                data-t={(0.36 + i * 0.014).toFixed(3)}
                data-d="0.12"
                data-out="0.76"
                data-out-o={isCenter ? "0.95" : "0.28"}
                d={`M${x} ${y1}V${y2}`}
              />
            );
          })}
          {/* Agent reply bubble */}
          <rect className="sk-line" data-a="draw" data-t="0.58" data-d="0.22" x="74.5" y="99.5" width="126" height="34" rx="8" />
          <circle className="sk-soft" data-a="pop" data-t="0.72" data-out="0.82" cx="94" cy="116.5" r="2.2" />
          <circle className="sk-soft" data-a="pop" data-t="0.75" data-out="0.82" cx="104" cy="116.5" r="2.2" />
          <circle className="sk-soft" data-a="pop" data-t="0.78" data-out="0.82" cx="114" cy="116.5" r="2.2" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.84" data-d="0.12" d="M90 112H166M90 121H142" />
          {/* 4-point accent spark */}
          <path
            className="sk-dot"
            data-a="pop"
            data-t="0.8"
            d="M186 24L188.5 31.5L196 34L188.5 36.5L186 44L183.5 36.5L176 34L183.5 31.5Z"
          />
        </>
      )}

      {slug === "03-full-stack" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M0 22.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.04" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M240 128.5H0" />
          <path className="sk-guide" data-a="draw" data-t="0.08" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M40.5 0V150" />
          <path className="sk-guide" data-a="draw" data-t="0.12" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M200.5 150V0" />
          {/* Browser shell */}
          <rect className="sk-line" data-a="draw" data-t="0.18" data-d="0.28" x="40.5" y="22.5" width="160" height="106" rx="8" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.36" data-d="0.12" d="M40.5 38.5H200.5" />
          <circle className="sk-soft" data-a="pop" data-t="0.44" cx="49" cy="30.5" r="2" />
          <circle className="sk-soft" data-a="pop" data-t="0.47" cx="56" cy="30.5" r="2" />
          <circle className="sk-soft" data-a="pop" data-t="0.5" cx="63" cy="30.5" r="2" />
          {/* Type bars + CTA pill */}
          <path className="sk-type" data-a="draw" data-t="0.48" data-d="0.14" d="M52 55H110" />
          <path className="sk-type" data-a="draw" data-t="0.54" data-d="0.14" d="M52 67H98" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.62" data-d="0.12" d="M52 81H116M52 88H106" />
          <rect className="sk-line" data-a="draw" data-t="0.68" data-d="0.12" x="52" y="99" width="46" height="15" rx="7.5" />
          <rect className="sk-ink" data-a="fade" data-t="0.8" data-d="0.08" x="52" y="99" width="46" height="15" rx="7.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.88" cx="90.5" cy="106.5" r="4.5" />
          {/* Right visual frame: construction X dissolves into landscape + sun */}
          <rect className="sk-line" data-a="draw" data-t="0.5" data-d="0.16" x="128" y="50" width="60" height="64" rx="4" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.62" data-d="0.1" data-out="0.76" d="M128 50L188 114M188 50L128 114" />
          <path className="sk-line" data-a="draw" data-t="0.78" data-d="0.12" d="M130 110L148 88L160 99L170 91L186 110" />
          <circle className="sk-dot" data-a="pop" data-t="0.9" cx="172" cy="66" r="5.5" />
        </>
      )}

      {slug === "04-multi-tenant" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M0 75.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.06" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M114.5 0V150" />
          <path className="sk-guide" data-a="draw" data-t="0.1" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M148.5 0V150" />
          {/* Gateway router node */}
          <rect className="sk-line" data-a="draw" data-t="0.18" data-d="0.22" x="26.5" y="55.5" width="48" height="40" rx="7" />
          <circle className="sk-dot" data-a="pop" data-t="0.42" cx="50.5" cy="75.5" r="4.5" />
          {/* Orthogonal tenant routing bus */}
          <path className="sk-line sk-thin" data-a="draw" data-t="0.34" data-d="0.2" d="M74.5 75.5H114.5M114.5 34.5V116.5M114.5 34.5H148.5M114.5 75.5H148.5M114.5 116.5H148.5" />
          {/* 3 isolated tenant database cylinders */}
          {[20.5, 61.5, 102.5].map((y, i) => (
            <g key={y}>
              <rect className="sk-line" data-a="draw" data-t={(0.46 + i * 0.08).toFixed(2)} data-d="0.2" x="148.5" y={y} width="64" height="28" rx="6" />
              <path className="sk-line sk-thin" data-a="draw" data-t={(0.6 + i * 0.06).toFixed(2)} data-d="0.1" d={`M148.5 ${y + 9}H212.5`} />
              <circle className="sk-dot" data-a="pop" data-t={(0.76 + i * 0.05).toFixed(2)} cx="161" cy={y + 18.5} r="3" />
            </g>
          ))}
        </>
      )}

      {slug === "05-payments" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M0 75.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.06" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M120.5 0V150" />
          <path className="sk-guide" data-a="draw" data-t="0.12" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M240 34.5H0" />
          {/* Payment card */}
          <rect className="sk-line" data-a="draw" data-t="0.18" data-d="0.26" x="26.5" y="34.5" width="98" height="66" rx="8" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.36" data-d="0.14" d="M26.5 52.5H124.5" />
          <rect className="sk-line sk-thin" data-a="draw" data-t="0.44" data-d="0.14" x="38.5" y="64.5" width="18" height="13" rx="2.5" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.52" data-d="0.12" d="M38.5 87.5H88" />
          {/* Red webhook settlement arc */}
          <path className="sk-accent-line" data-a="draw" data-t="0.6" data-d="0.18" d="M124.5 67.5C142 67.5 144 48 162.5 48" />
          {/* Ledger receipt */}
          <rect className="sk-line" data-a="draw" data-t="0.5" data-d="0.24" x="162.5" y="34.5" width="52" height="82" rx="7" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.7" data-d="0.12" d="M174 52H203M174 62H196M174 72H200" />
          {/* Reconciled badge */}
          <circle className="sk-dot" data-a="pop" data-t="0.82" cx="188.5" cy="96" r="11" />
          <path className="sk-check" data-a="draw" data-t="0.89" data-d="0.09" d="M183.5 96L187 99.5L194 92.5" />
        </>
      )}

      {slug === "06-realtime-ides" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M0 22.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.06" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M122.5 0V150" />
          <path className="sk-guide" data-a="draw" data-t="0.1" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M240 128.5H0" />
          {/* Split IDE window */}
          <rect className="sk-line" data-a="draw" data-t="0.16" data-d="0.28" x="30.5" y="22.5" width="180" height="106" rx="8" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.34" data-d="0.14" d="M30.5 38.5H210.5M122.5 38.5V128.5M30.5 98.5H122.5" />
          {/* Left editor code lines */}
          <path className="sk-accent-line" data-a="draw" data-t="0.46" data-d="0.12" d="M44 52H84" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.52" data-d="0.12" d="M52 62H106" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.58" data-d="0.12" d="M52 72H94" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.64" data-d="0.12" d="M44 82H78" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.7" data-d="0.1" d="M44 113H96" />
          {/* Right auto-laid-out ER relation */}
          <rect className="sk-line" data-a="draw" data-t="0.54" data-d="0.16" x="136.5" y="49.5" width="58" height="24" rx="4" />
          <rect className="sk-line" data-a="draw" data-t="0.62" data-d="0.16" x="136.5" y="92.5" width="58" height="24" rx="4" />
          <path className="sk-accent-line" data-a="draw" data-t="0.74" data-d="0.12" d="M165.5 73.5V92.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.86" cx="165.5" cy="83" r="3.5" />
        </>
      )}

      {slug === "07-cloud-leadership" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M0 75.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.06" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M108.5 0V150" />
          <path className="sk-guide" data-a="draw" data-t="0.12" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M240 28.5H0" />
          {/* 3 stacked Kubernetes server blades */}
          {[28.5, 62.5, 96.5].map((y, i) => (
            <g key={y}>
              <rect className="sk-line" data-a="draw" data-t={(0.18 + i * 0.08).toFixed(2)} data-d="0.22" x="28.5" y={y} width="80" height="26" rx="5" />
              <path className="sk-line sk-thin" data-a="draw" data-t={(0.36 + i * 0.06).toFixed(2)} data-d="0.1" d={`M54 ${y + 13}H96`} />
              <circle className="sk-soft" data-a="pop" data-t={(0.48 + i * 0.04).toFixed(2)} cx="41" cy={y + 13} r="3" />
              <circle className="sk-dot" data-a="pop" data-t={(0.62 + i * 0.06).toFixed(2)} cx="41" cy={y + 13} r="3" />
            </g>
          ))}
          {/* Red ECG health / uptime waveform */}
          <path
            className="sk-accent-line"
            data-a="draw"
            data-t="0.7"
            data-d="0.22"
            d="M126 75.5H150L156 56L165 95L171 75.5H216"
          />
          <circle className="sk-dot" data-a="pop" data-t="0.9" cx="216" cy="75.5" r="3.5" />
        </>
      )}

      {slug === "08-mobile-apps" && (
        <>
          <path className="sk-guide" data-a="draw" data-t="0" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M0 75.5H240" />
          <path className="sk-guide" data-a="draw" data-t="0.06" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M120.5 0V150" />
          <path className="sk-guide" data-a="draw" data-t="0.12" data-d="0.2" data-out="0.78" data-out-o="0.18" d="M240 16.5H0" />
          {/* Native device frame */}
          <rect className="sk-line" data-a="draw" data-t="0.18" data-d="0.28" x="90.5" y="16.5" width="60" height="118" rx="11" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.38" data-d="0.12" d="M112 25.5H129M110 124.5H131" />
          {/* Left & right native JSI / gesture arcs */}
          <path className="sk-line sk-thin" data-a="draw" data-t="0.46" data-d="0.18" d="M40.5 55.5C64 55.5 68 75.5 90.5 75.5" />
          <path className="sk-line sk-thin" data-a="draw" data-t="0.5" data-d="0.18" d="M200.5 95.5C177 95.5 173 75.5 150.5 75.5" />
          <rect className="sk-line" data-a="draw" data-t="0.56" data-d="0.18" x="18.5" y="42.5" width="32" height="26" rx="6" />
          <rect className="sk-line" data-a="draw" data-t="0.6" data-d="0.18" x="190.5" y="82.5" width="32" height="26" rx="6" />
          <circle className="sk-dot" data-a="pop" data-t="0.72" cx="34.5" cy="55.5" r="3.5" />
          <circle className="sk-dot" data-a="pop" data-t="0.76" cx="206.5" cy="95.5" r="3.5" />
          {/* Focal red badge + check */}
          <circle className="sk-dot" data-a="pop" data-t="0.82" cx="120.5" cy="75.5" r="14" />
          <path className="sk-check" data-a="draw" data-t="0.89" data-d="0.09" d="M114 75.5L119 80.5L127.5 70.5" />
        </>
      )}
    </svg>
  );
}
