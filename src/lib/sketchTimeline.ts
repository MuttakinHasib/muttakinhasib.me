import gsap from "gsap";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

/**
 * Compiles [data-a] primitives inside a Swiss drafting SVG into a normalized 0..1 GSAP timeline:
 *   draw  -> DrawSVG 0% -> 100% (power2.inOut)
 *   pop   -> scale 0 -> 1 (back.out(2.2))
 *   fade  -> opacity 0 -> 1
 *   slide -> translate + opacity -> 0 / 1 (power3.out)
 *   data-out / data-out-o -> softens or dissolves construction guides at timestamp
 */
export function buildSketchTimeline(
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
    } else if (mode === "slide") {
      const sx = Number(el.dataset.sx ?? 0);
      const sy = Number(el.dataset.sy ?? 0);
      gsap.set(el, { opacity: 0, x: sx, y: sy });
      tl.to(el, { opacity: 1, x: 0, y: 0, duration: d ?? 0.18, ease: "power3.out" }, t);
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

/** Resolves an SVG immediately into its final resting frame for reduced-motion users. */
export function settleSketchReducedMotion(svg: SVGSVGElement) {
  svg.querySelectorAll<SVGElement>("[data-out]").forEach((el) => {
    const outO = el.dataset.outO !== undefined ? Number(el.dataset.outO) : 0;
    gsap.set(el, { opacity: outO });
  });
}
