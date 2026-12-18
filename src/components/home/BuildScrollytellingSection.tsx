"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { PillButton } from "@/components/ui/PillButton";
import { playSound } from "@/lib/sound";
import { BUILD_SPEC } from "@/data/build-variants";
import { BuildVariantVisual } from "@/components/home/BuildVariantArtboard";
import { GooMorphText } from "@/components/motion/GooMorphText";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

const PHASE_TIMES = [0, 1.3, 2.5, 3.9, 5.1, 6.3, 7.6, 8.6] as const;

interface BuildGeometry {
  W: number;
  H: number;
  narrow: boolean;
  A: { x: number; y: number; w: number; h: number };
  barH: number;
  cols: { x: number; y: number; w: number; h: number }[];
  logo: { x: number; y: number; w: number; h: number };
  nav: { x: number; y: number; w: number; h: number }[];
  head: { x: number; y: number; w: number; h: number; fontSize: number };
  lead: { x: number; y: number; w: number; h: number; fontSize: number };
  cta: { x: number; y: number; w: number; h: number; scale: number; dotX: number; dotY: number };
  btn2: { x: number; y: number; w: number; h: number };
  img: { x: number; y: number; w: number; h: number };
  code: { x: number; y: number; w: number; h: number; fontSize: number };
  compass: { cx: number; cy: number; r: number };
  final: { x: number; y: number; scale: number; w: number; h: number };
  finalRect: { x: number; y: number; w: number; h: number };
  swatches: { cx: number; cy: number; targetX: number; targetY: number }[];
  codeLeader: { path: string; endX: number; endY: number };
  clickArrow: { path: string; headPath: string; textX: number; textY: number; centered: boolean };
  btnWidth: number;
}

function measureButtonWidth(label: string): number {
  if (typeof document === "undefined") return 190;
  try {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) return 190;
    ctx.font = '500 15.2px "Space Grotesk", system-ui, sans-serif';
    const textW = ctx.measureText(label).width;
    return Math.round(textW + 24 + 14 + 36 + 8);
  } catch {
    return 190;
  }
}

function computeBuildGeometry(
  W: number,
  H: number,
  btnWidth: number,
  btn2Width: number,
): BuildGeometry {
  const narrow = W < 700 || W / H < 0.85;
  const top = (W < 768 ? 64 : 72) + 20;
  const availH = Math.max(280, H - 168 - top);

  const aw = narrow
    ? Math.round(Math.min(0.9 * W, 500))
    : Math.round(Math.min(0.64 * W, 1080, 1.6 * availH));
  const ah = narrow ? Math.round(Math.min(availH * 0.72, aw * 0.92)) : Math.round(aw / 1.6);
  const ax = Math.round((W - aw) / 2);
  const ay = Math.round(top + (availH - ah) / 2);

  const barH = Math.max(26, Math.round(ah * 0.0645));
  const padX = Math.round(aw * 0.05);
  const gap = Math.max(6, Math.round(aw * 0.0155));
  const colW = (aw - padX * 2 - gap * 11) / 12;
  const colTop = ay + barH;
  const colH = ah - barH;

  const cols = Array.from({ length: 12 }, (_, i) => ({
    x: Number((ax + padX + i * (colW + gap)).toFixed(2)),
    y: colTop,
    w: Number(colW.toFixed(2)),
    h: colH,
  }));

  const logo = {
    x: ax + padX,
    y: colTop + Math.round(ah * 0.055),
    w: Math.round(aw * 0.12),
    h: Math.round(ah * 0.055),
  };

  const navPillH = Math.max(22, Math.round(ah * 0.047));
  const navGap = 8;
  const navWidths = [Math.round(aw * 0.078), Math.round(aw * 0.062), Math.round(aw * 0.072)];
  const totalNavW = navWidths.reduce((a, b) => a + b, 0) + navGap * (navWidths.length - 1);
  let navCursorX = ax + aw - padX - totalNavW;
  const nav = navWidths.map((nw) => {
    const pill = { x: navCursorX, y: logo.y + Math.round((logo.h - navPillH) / 2), w: nw, h: navPillH };
    navCursorX += nw + navGap;
    return pill;
  });

  const headW = narrow ? Math.round(aw * 0.88) : Math.round(aw * 0.5);
  const headFont = narrow
    ? Math.max(28, Math.round(aw * 0.088))
    : Math.max(36, Math.round(ah * 0.118));
  const headH = Math.round(headFont * 2.04);
  const head = {
    x: ax + padX,
    y: colTop + Math.round(ah * 0.19),
    w: headW,
    h: headH,
    fontSize: headFont,
  };

  const leadFont = narrow ? 12 : Math.max(11, Math.round(ah * 0.0265));
  const lead = {
    x: ax + padX,
    y: head.y + head.h + Math.round(ah * 0.045),
    w: narrow ? Math.round(aw * 0.84) : Math.round(aw * 0.43),
    h: Math.round(leadFont * 1.45 * 3 + 4),
    fontSize: leadFont,
  };

  const sBtn = Number(Math.max(0.58, Math.min(1, (ah * 0.1) / 52)).toFixed(3));
  const ctaX = ax + padX;
  const ctaY = Math.min(ay + ah - Math.round(52 * sBtn) - 24, lead.y + lead.h + Math.round(ah * 0.055));
  const cta = {
    x: ctaX,
    y: ctaY,
    w: btnWidth,
    h: 52,
    scale: sBtn,
    dotX: Math.round(ctaX + (btnWidth - 26) * sBtn),
    dotY: Math.round(ctaY + 26 * sBtn),
  };

  const btn2 = {
    x: Math.round(cta.x + cta.w * sBtn + 12),
    y: cta.y,
    w: Math.round(btn2Width * sBtn),
    h: Math.round(52 * sBtn),
  };

  const img = {
    x: ax + Math.round(aw * 0.575),
    y: colTop + Math.round(ah * 0.13),
    w: Math.round(aw * 0.375),
    h: Math.round(ah * 0.72),
  };

  const codeW = narrow ? Math.round(aw * 0.92) : Math.round(Math.min(430, aw * 0.52));
  const codeH = narrow ? Math.round(ah * 0.62) : Math.round(Math.min(300, ah * 0.585));
  const code = {
    x: narrow ? Math.round((W - codeW) / 2) : Math.round(ax + aw - codeW + aw * 0.038),
    y: Math.round(ay + ah * 0.195),
    w: codeW,
    h: codeH,
    fontSize: narrow ? 10.5 : Number(Math.max(10.5, Math.min(12.5, codeW * 0.029)).toFixed(2)),
  };

  // Exact metic.studio: solid red compass centered directly on the red CTA seed dot
  const compass = {
    cx: cta.dotX,
    cy: cta.dotY,
    r: narrow ? Math.round(aw * 0.22) : Math.round(Math.min(116, ah * 0.226)),
  };

  const Z = narrow ? 1.12 : 1.3;
  const finalW = Math.round(btnWidth * Z);
  const finalH = Math.round(52 * Z);
  const finalX = Math.round(W / 2 - finalW / 2);
  const finalY = Math.round(top + 0.46 * availH - finalH / 2);
  const final = { x: finalX, y: finalY, scale: Z, w: finalW, h: finalH };
  const finalRect = {
    x: finalX - 12,
    y: finalY - 12,
    w: finalW + 24,
    h: finalH + 24,
  };

  // Exact metic.studio bare-circle swatches along the left margin with elbowed architectural leaders
  const swatchCx = Math.max(96, ax - 58);
  const swatches = [
    { cx: swatchCx, cy: head.y + 18, targetX: head.x - 4, targetY: head.y + 18 },
    { cx: swatchCx, cy: lead.y + 12, targetX: ax + Math.round(aw * 0.045), targetY: lead.y + 12 },
    { cx: swatchCx, cy: cta.dotY, targetX: cta.x - 4, targetY: cta.dotY },
  ];

  // Exact metic.studio curved Bezier from line 1 of code card to CTA right edge
  const codeLineH = code.fontSize * (narrow ? 1.55 : 1.7);
  const clStartX = code.x;
  const clStartY = code.y + 44 + Math.round(0.5 * codeLineH);
  const clEndX = narrow ? Math.round(cta.x + (cta.w * sBtn) / 2) : Math.round(cta.x + cta.w * sBtn + 4);
  const clEndY = narrow ? Math.round(cta.y + cta.h * sBtn + 4) : Math.round(cta.y + (cta.h * sBtn) / 2);
  const codeLeader = {
    path: narrow
      ? `M ${clEndX} ${code.y} V ${clEndY}`
      : `M ${clStartX} ${clStartY} C ${clStartX - 60} ${clStartY}, ${clEndX + 60} ${clEndY}, ${clEndX} ${clEndY}`,
    endX: clEndX,
    endY: clEndY,
  };

  // Exact metic.studio curved click-nudge arrow:
  // Desktop: curves gracefully down-left into the right edge of finalRect, with Caveat text above the tail
  // Mobile: centered below finalRect curving up into bottom edge
  let clickArrow: { path: string; headPath: string; textX: number; textY: number; centered: boolean };
  if (narrow) {
    const startX = Math.round(W / 2 + 52);
    const startY = finalRect.y + finalRect.h + 44;
    const endX = Math.round(W / 2 + 12);
    const endY = finalRect.y + finalRect.h + 8;
    clickArrow = {
      path: `M ${startX} ${startY} Q ${startX + 4} ${endY + 14}, ${endX} ${endY}`,
      headPath: `M ${endX - 4} ${endY + 9} L ${endX} ${endY} L ${endX + 9} ${endY + 4}`,
      textX: Math.round(W / 2),
      textY: startY + 26,
      centered: true,
    };
  } else {
    const startX = finalRect.x + finalRect.w + 50;
    const startY = finalRect.y - 6;
    const endX = finalRect.x + finalRect.w + 8;
    const endY = finalRect.y + Math.round(finalRect.h * 0.52);
    clickArrow = {
      path: `M ${startX} ${startY} Q ${startX - 4} ${endY}, ${endX} ${endY}`,
      headPath: `M ${endX + 10} ${endY - 6} L ${endX} ${endY} L ${endX + 9} ${endY + 7}`,
      textX: startX - 4,
      textY: startY - 18,
      centered: false,
    };
  }

  return {
    W,
    H,
    narrow,
    A: { x: ax, y: ay, w: aw, h: ah },
    barH,
    cols,
    logo,
    nav,
    head,
    lead,
    cta,
    btn2,
    img,
    code,
    compass,
    final,
    finalRect,
    swatches,
    codeLeader,
    clickArrow,
    btnWidth,
  };
}

export function BuildScrollytellingSection() {
  const { prefersReducedMotion, scrollToTarget, unlockDiscovery } = usePortfolio();
  const [activeStep, setActiveStep] = useState(0);
  const [done, setDone] = useState(false);
  const [told, setTold] = useState(false);
  const [clickedBuildBtn, setClickedBuildBtn] = useState(false);
  const [stageSize, setStageSize] = useState({
    W: 1280,
    H: 800,
    btnWidth: 190,
    btn2Width: 190,
  });

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const countNumRef = useRef<HTMLSpanElement | null>(null);
  const lastStepRef = useRef<number>(-1);
  const unlockedZoomRef = useRef<boolean>(false);
  const unlockDiscoveryRef = useRef(unlockDiscovery);

  useEffect(() => {
    unlockDiscoveryRef.current = unlockDiscovery;
  }, [unlockDiscovery]);

  // Observe sticky stage dimensions for sub-pixel SVG/DOM alignment
  useEffect(() => {
    const stageEl = stageRef.current;
    if (!stageEl) return;

    const updateSize = () => {
      const rect = stageEl.getBoundingClientRect();
      const W = Math.max(320, Math.round(rect.width));
      const H = Math.max(480, Math.round(rect.height));
      const btnWidth = measureButtonWidth("Start a project");
      const btn2Width = measureButtonWidth(BUILD_SPEC.secondaryBtnLabel);
      setStageSize((prev) =>
        prev.W === W &&
        prev.H === H &&
        prev.btnWidth === btnWidth &&
        prev.btn2Width === btn2Width
          ? prev
          : { W, H, btnWidth, btn2Width },
      );
    };

    updateSize();
    const ro = new ResizeObserver(updateSize);
    ro.observe(stageEl);
    return () => ro.disconnect();
  }, [prefersReducedMotion]);

  const geo = useMemo(
    () =>
      computeBuildGeometry(stageSize.W, stageSize.H, stageSize.btnWidth, stageSize.btn2Width),
    [stageSize.W, stageSize.H, stageSize.btnWidth, stageSize.btn2Width],
  );

  // Exact metic.studio GSAP ScrollTrigger + DrawSVGPlugin timeline
  useEffect(() => {
    if (prefersReducedMotion) return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    lastStepRef.current = -1;

    const ctx = gsap.context(() => {
      // 1. Pre-pin dot-grid fade (opacity on dedicated sibling layer — zero inherited var recalc)
      gsap.fromTo(
        ".build-stage-dots",
        { opacity: 0 },
        {
          opacity: 1,
          ease: "none",
          scrollTrigger: {
            trigger: section,
            start: "top 85%",
            end: "top 5%",
            scrub: true,
          },
        },
      );

      // Initial resting states
      gsap.set(".b-guide", { drawSVG: "0% 0%", autoAlpha: 1 });
      gsap.set(".b-axis", { autoAlpha: 0 });
      gsap.set(
        ".b-reg, .b-coord, .b-compass-label, .b-dimA, .b-dim, .b-typo, .b-bardot, .b-frame, .b-bar-divider",
        { autoAlpha: 0 },
      );
      gsap.set(".b-compass", { drawSVG: "0% 0%", autoAlpha: 1 });
      gsap.set(".b-col", { scaleY: 0, transformOrigin: "top center", autoAlpha: 1 });
      gsap.set('.b-el[data-unfold="y"]', { scaleY: 0, transformOrigin: "top left", autoAlpha: 0 });
      gsap.set('.b-el[data-unfold="x"]', { scaleX: 0, transformOrigin: "top left", autoAlpha: 0 });
      gsap.set(".b-ph", { scaleX: 1, transformOrigin: "right center" });
      gsap.set(".b-typo-line", { drawSVG: "0% 0%" });
      gsap.set(".b-word", {
        yPercent: 70,
        autoAlpha: 0,
        filter: "blur(6px)",
        "--wdth": 70,
      });
      gsap.set(".b-leadline", { clipPath: "inset(0% 100% 0% 0%)", autoAlpha: 1 });
      gsap.set(".b-logo, .b-navlabel, .b-btn2", { autoAlpha: 0, y: 6 });
      gsap.set(".b-logo-dot", { scale: 0, transformOrigin: "center" });
      gsap.set(".b-swatch", { x: -16, autoAlpha: 0 });
      gsap.set(".b-leader", { drawSVG: "0% 0%", autoAlpha: 1 });
      gsap.set(".b-board", { autoAlpha: 0 });
      gsap.set(".b-board-shadow", { opacity: 0 });
      gsap.set(".b-cta", {
        clipPath: "inset(0% 100% 0% 0% round 999px)",
        x: 0,
        y: 0,
        scale: geo.cta.scale,
        transformOrigin: "top left",
      });
      gsap.set(".b-img", { clipPath: "inset(0% 0% 100% 0% round 8px)", autoAlpha: 1 });
      gsap.set(".b-code", { clipPath: "inset(0% 0% 0% 100% round 12px)", autoAlpha: 1 });
      gsap.set(".b-codeline", { clipPath: "inset(0% 100% 0% 0%)" });
      gsap.set(".b-code-leader", { drawSVG: "0% 0%", autoAlpha: 1 });
      gsap.set(".b-code-end", { scale: 0, transformOrigin: "center", autoAlpha: 0 });
      gsap.set(".b-url", { clipPath: "inset(0% 100% 0% 0%)", autoAlpha: 0, xPercent: -50 });
      gsap.set(".b-chip", { y: 12, autoAlpha: 0 });
      gsap.set(".b-final-line", { drawSVG: "0% 0%", autoAlpha: 1 });
      gsap.set(".b-handle", { scale: 0, transformOrigin: "center", autoAlpha: 0 });
      gsap.set(".b-final-label", { autoAlpha: 0, y: 4 });
      gsap.set(".b-dot", {
        attr: { cx: geo.W / 2, cy: geo.H / 2 },
        autoAlpha: 1,
        scale: 1,
      });
      gsap.set(".b-dot-ring", {
        attr: { cx: geo.W / 2, cy: geo.H / 2 },
        scale: 1,
        transformOrigin: "center",
        autoAlpha: 0.9,
      });

      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.6,
        },
        onUpdate() {
          const t = tl.time();
          if (countNumRef.current) {
            const pct = Math.round(100 * Math.min(1, t / 9.9));
            countNumRef.current.textContent = String(pct).padStart(3, "0");
          }

          let idx = 0;
          for (let i = 0; i < 8; i++) {
            if (t >= PHASE_TIMES[i] - 0.05) idx = i;
          }
          if (idx !== lastStepRef.current) {
            if (lastStepRef.current !== -1) {
              playSound("tick");
            }
            lastStepRef.current = idx;
            setActiveStep(idx);
          }

          setDone((prev) => (prev === (t > 9.55) ? prev : t > 9.55));
          setTold((prev) => (prev === (t > 9.75) ? prev : t > 9.75));
          if (t > 9.8 && !unlockedZoomRef.current) {
            unlockedZoomRef.current = true;
            unlockDiscoveryRef.current("zoom");
          }
        },
      });

      // ── 01 (t = 0.00): Origin dot, full-bleed guides, reg marks & compass ──
      tl.to(".b-dot-ring", { scale: 3.2, autoAlpha: 0, duration: 0.55 }, 0);
      tl.to(
        '.b-guide[data-kind="frame"]',
        { drawSVG: "0% 100%", duration: 0.6, stagger: 0.1 },
        0.05,
      );
      tl.to(
        ".b-dot",
        {
          attr: { cx: geo.cta.dotX, cy: geo.cta.dotY },
          duration: 0.65,
          ease: "power3.inOut",
        },
        0.3,
      );
      tl.to(
        '.b-guide[data-kind="bar"], .b-guide[data-kind="el"]',
        { drawSVG: "0% 100%", duration: 0.55, stagger: 0.07 },
        0.35,
      );
      tl.to(".b-reg", { autoAlpha: 1, duration: 0.35, stagger: 0.05 }, 0.7);
      tl.to(".b-coord", { autoAlpha: 1, duration: 0.35, stagger: 0.05 }, 0.8);
      tl.to(".b-compass", { drawSVG: "0% 100%", duration: 0.5 }, 0.8);
      tl.to(".b-compass-label", { autoAlpha: 1, duration: 0.25 }, 1.05);

      // ── 02 (t = 1.30): Trim guides, axis, 12-col grid, frame, persistent bar divider & bar dots ──
      const trimGuides = stage.querySelectorAll<SVGPathElement>(
        '.b-guide[data-kind="frame"], .b-guide[data-kind="bar"]',
      );
      trimGuides.forEach((el) => {
        const trim = el.dataset.trim;
        if (trim) {
          tl.to(el, { drawSVG: trim, duration: 0.45 }, 1.3);
        }
      });
      tl.to(".b-axis", { autoAlpha: 0.7, duration: 0.4 }, 1.45);
      tl.to(".b-col", { scaleY: 1, duration: 0.45, stagger: 0.03 }, 1.55);
      tl.to(".b-frame, .b-bar-divider", { autoAlpha: 1, duration: 0.35 }, 1.8);
      tl.to(".b-dimA", { autoAlpha: 1, duration: 0.35 }, 1.95);
      tl.to(".b-bardot", { autoAlpha: 1, duration: 0.25, stagger: 0.04 }, 2.0);
      tl.to(
        '.b-guide[data-kind="frame"], .b-guide[data-kind="bar"], .b-compass, .b-compass-label, .b-reg, .b-coord',
        { autoAlpha: 0, duration: 0.35 },
        2.05,
      );

      // ── 03 (t = 2.50): Trim element guides, unfold 7 wireframe blocks, dims ──
      const elGuides = stage.querySelectorAll<SVGPathElement>('.b-guide[data-kind="el"]');
      elGuides.forEach((el) => {
        const trim = el.dataset.trim;
        if (trim) {
          tl.to(el, { drawSVG: trim, duration: 0.4 }, 2.5);
        }
      });
      tl.to(".b-el", { scaleY: 1, scaleX: 1, autoAlpha: 1, duration: 0.45, stagger: 0.08 }, 2.75);
      tl.to(".b-col", { autoAlpha: 0.35, duration: 0.35 }, 3.3);
      tl.to('.b-guide[data-kind="el"]', { autoAlpha: 0, duration: 0.3 }, 3.35);
      tl.to(".b-dim", { autoAlpha: 1, duration: 0.35, stagger: 0.06 }, 3.4);
      tl.to(".b-axis, .b-dimA", { autoAlpha: 0, duration: 0.3 }, 3.45);

      // ── 04 (t = 3.90): Collapse placeholders, variable type reveal, typo guides ──
      tl.to('.b-el[data-el="head"] .b-ph', { scaleX: 0, duration: 0.35, stagger: 0.06 }, 3.9);
      tl.to(
        ".b-word",
        {
          yPercent: 0,
          autoAlpha: 1,
          filter: "blur(0px)",
          "--wdth": 100,
          duration: 0.55,
          stagger: 0.07,
        },
        3.95,
      );
      tl.to(".b-typo", { autoAlpha: 1, duration: 0.3 }, 4.05);
      tl.to(".b-typo-line", { drawSVG: "0% 100%", duration: 0.4, stagger: 0.06 }, 4.05);
      tl.to('.b-el[data-el="lead"] .b-ph', { scaleX: 0, duration: 0.3, stagger: 0.05 }, 4.35);
      tl.to(
        ".b-leadline",
        { clipPath: "inset(0% 0% 0% 0%)", duration: 0.45, stagger: 0.07 },
        4.4,
      );
      tl.to(".b-logo, .b-navlabel", { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.05 }, 4.55);
      tl.to(
        '.b-el[data-el="logo"], .b-el[data-el="nav"], .b-el[data-el="head"], .b-el[data-el="lead"], .b-typo',
        { autoAlpha: 0, duration: 0.35 },
        4.75,
      );

      // ── 05 (t = 5.10): Swatches + leaders, paper board, live CTA & React Flow System Graph ──
      tl.to(".b-swatch", { x: 0, autoAlpha: 1, duration: 0.4, stagger: 0.08 }, 5.1);
      tl.to(".b-leader", { drawSVG: "0% 100%", duration: 0.45, stagger: 0.08 }, 5.25);
      tl.to(".b-board", { autoAlpha: 1, duration: 0.45 }, 5.45);
      tl.to(".b-logo-dot", { scale: 1, duration: 0.35, ease: "back.out(2.5)" }, 5.5);
      tl.to(".b-col", { autoAlpha: 0, duration: 0.35 }, 5.5);
      tl.to(
        ".b-cta",
        { clipPath: "inset(0% 0% 0% 0% round 999px)", duration: 0.5 },
        5.6,
      );
      tl.to('.b-el[data-el="btn"]', { autoAlpha: 0, duration: 0.25 }, 5.62);
      tl.to(
        ".b-img",
        { clipPath: "inset(0% 0% 0% 0% round 8px)", duration: 0.55 },
        5.65,
      );
      tl.to(".b-btn2", { autoAlpha: 1, y: 0, duration: 0.35 }, 5.7);
      tl.to(
        '.b-el[data-el="btn2"], .b-el[data-el="img"], .b-dot, .b-swatch, .b-leader',
        { autoAlpha: 0, duration: 0.35 },
        6.0,
      );

      // ── 06 (t = 6.30): Dark code card + stepped typing + curved Bézier leader ──
      tl.to(
        ".b-code",
        { clipPath: "inset(0% 0% 0% 0% round 12px)", duration: 0.45 },
        6.3,
      );
      const codeLines = stage.querySelectorAll<HTMLElement>(".b-codeline");
      codeLines.forEach((line, idx) => {
        const chars = Math.max(12, Number(line.dataset.chars || 28));
        tl.to(
          line,
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.32,
            ease: `steps(${chars})`,
          },
          6.55 + idx * 0.085,
        );
      });
      tl.to(".b-code-leader", { drawSVG: "0% 100%", duration: 0.5 }, 6.95);
      tl.to(".b-code-end", { scale: 1, autoAlpha: 1, duration: 0.25, ease: "back.out(2.5)" }, 7.3);

      // ── 07 (t = 7.60): Code exits, board lifts (opacity on shadow layer), URL & proof chips ──
      tl.to(".b-code, .b-code-leader, .b-code-end, .b-dim", { autoAlpha: 0, duration: 0.35 }, 7.6);
      tl.to(".b-board-shadow", { opacity: 1, duration: 0.55 }, 7.75);
      tl.to(
        ".b-url",
        {
          autoAlpha: 1,
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.45,
          ease: "steps(14)",
        },
        7.85,
      );
      tl.to(".b-chip", { y: 0, autoAlpha: 1, duration: 0.4, stagger: 0.09 }, 8.05);

      // ── 08 (t = 8.60): Implode mockup toward CTA, morph frame to neutral finalRect, zoom 1.3× ──
      const collapseEls = Array.from(stage.querySelectorAll<HTMLElement | SVGElement>(".b-collapse"));
      collapseEls.forEach((el, idx) => {
        const cx = Number(el.dataset.cx ?? geo.A.x + geo.A.w / 2);
        const cy = Number(el.dataset.cy ?? geo.A.y + geo.A.h / 2);
        const dx = (geo.cta.x + (geo.cta.w * geo.cta.scale) / 2 - cx) * 0.94;
        const dy = (geo.cta.y + (geo.cta.h * geo.cta.scale) / 2 - cy) * 0.94;
        const reverseIdx = collapseEls.length - 1 - idx;
        tl.to(
          el,
          {
            x: dx,
            y: dy,
            scale: 0.12,
            autoAlpha: 0,
            filter: "blur(3px)",
            duration: 0.55,
            ease: "power3.in",
          },
          8.6 + Math.min(0.35, reverseIdx * 0.028),
        );
      });

      // Morph .b-frame from artboard outline -> crisp circular-end pill halo around CTA
      // (SVG <rect> requires rx = ry = height/2 for a true pill; rx=999 turns it into an ellipse!)
      const haloPad = 6;
      const haloW = Math.round(geo.cta.w * geo.cta.scale) + haloPad * 2;
      const haloH = Math.round(geo.cta.h * geo.cta.scale) + haloPad * 2;
      const haloR = Math.round(haloH / 2);
      tl.to(
        ".b-frame",
        {
          attr: {
            x: geo.cta.x - haloPad,
            y: geo.cta.y - haloPad,
            width: haloW,
            height: haloH,
            rx: haloR,
            ry: haloR,
          },
          duration: 0.55,
          ease: "power3.inOut",
        },
        8.7,
      );

      // Zoom .b-cta to center at scale Z (1.3x) and morph .b-frame to neutral finalRect (metic.studio)
      tl.to(
        ".b-cta",
        {
          x: geo.final.x - geo.cta.x,
          y: geo.final.y - geo.cta.y,
          scale: geo.final.scale,
          duration: 0.65,
          ease: "power3.inOut",
        },
        9.3,
      );
      tl.to(
        ".b-frame",
        {
          attr: {
            x: geo.finalRect.x,
            y: geo.finalRect.y,
            width: geo.finalRect.w,
            height: geo.finalRect.h,
            rx: 0,
            ry: 0,
          },
          duration: 0.65,
          ease: "power3.inOut",
        },
        9.3,
      );

      // Final framing hairlines, 4 red corner handles, and Button dimension label
      tl.to(".b-final-line", { drawSVG: "0% 100%", duration: 0.45, stagger: 0.05 }, 9.45);
      tl.to(
        ".b-handle",
        { scale: 1, autoAlpha: 1, duration: 0.3, stagger: 0.04, ease: "back.out(3)" },
        9.8,
      );
      tl.to(".b-final-label", { autoAlpha: 1, y: 0, duration: 0.3 }, 9.85);

      // Hold dwell zone through 10.71s
      tl.to({}, { duration: 0.01 }, 10.7);
    }, stage);

    ScrollTrigger.refresh();
    return () => {
      ctx.revert();
    };
  }, [geo, prefersReducedMotion]);

  // Reduced-motion fallback: static 2-column 8-step grid + live CTA
  if (prefersReducedMotion) {
    return (
      <section
        data-chapter="The build"
        aria-label={BUILD_SPEC.ariaLabel}
        className="shell border-t border-[var(--line)] py-24"
      >
        <div className="measure text-[var(--steel)]">The build</div>
        <h2 className="display-2 mt-2 text-[var(--ink)]">{BUILD_SPEC.subtitle}</h2>

        <ol className="mt-12 grid gap-8 md:grid-cols-2">
          {BUILD_SPEC.steps.map((step, idx) => (
            <li
              key={step.title}
              className="rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper)] p-6"
            >
              <div className="measure text-[var(--accent-deep)]">
                {String(idx + 1).padStart(2, "0")} — 08
              </div>
              <h3 className="display-3 mt-2 text-[var(--ink)]">{step.title}</h3>
              <p className="mt-2 max-w-[42ch] text-[var(--ink-2)]">{step.body}</p>
            </li>
          ))}
        </ol>

        <div className="mt-12 flex items-center gap-4">
          <PillButton
            variant="primary"
            href="/start-project"
            data-x="Button"
            data-note="At least 44 pixels tall. Anything less, no thumb will hit."
            onClick={() => {
              setClickedBuildBtn(true);
              playSound("found");
              unlockDiscovery("zoom");
            }}
          >
            Start a project
          </PillButton>
        </div>
      </section>
    );
  }

  // Guide trim percentages derived from artboard geometry
  const trimXStart = `${((geo.A.x / geo.W) * 100).toFixed(3)}%`;
  const trimXEnd = `${(((geo.A.x + geo.A.w) / geo.W) * 100).toFixed(3)}%`;
  const trimYStart = `${((geo.A.y / geo.H) * 100).toFixed(3)}%`;
  const trimYEnd = `${(((geo.A.y + geo.A.h) / geo.H) * 100).toFixed(3)}%`;
  const trimXReverse = `${(100 - ((geo.A.x + geo.A.w) / geo.W) * 100).toFixed(3)}% ${(100 - (geo.A.x / geo.W) * 100).toFixed(3)}%`;
  const trimYReverse = `${(100 - ((geo.A.y + geo.A.h) / geo.H) * 100).toFixed(3)}% ${(100 - (geo.A.y / geo.H) * 100).toFixed(3)}%`;

  const corners = [
    { x: geo.A.x, y: geo.A.y, labelX: geo.A.x + 10, labelY: geo.A.y - 10, anchor: "start" as const },
    {
      x: geo.A.x + geo.A.w,
      y: geo.A.y,
      labelX: geo.A.x + geo.A.w - 10,
      labelY: geo.A.y - 10,
      anchor: "end" as const,
    },
    {
      x: geo.A.x,
      y: geo.A.y + geo.A.h,
      labelX: geo.A.x + 10,
      labelY: geo.A.y + geo.A.h + 18,
      anchor: "start" as const,
    },
    {
      x: geo.A.x + geo.A.w,
      y: geo.A.y + geo.A.h,
      labelX: geo.A.x + geo.A.w - 10,
      labelY: geo.A.y + geo.A.h + 18,
      anchor: "end" as const,
    },
  ];

  // Exact metic.studio line-1 baseline (H) & x-height (B) typography guide math
  const typoLineH = 0.98 * geo.head.fontSize;
  const typoBaselineY = geo.head.y + 4 + 0.845 * geo.head.fontSize;
  const typoXHeightY = typoBaselineY - 0.52 * geo.head.fontSize;

  const handles = [
    { x: geo.finalRect.x - 3.5, y: geo.finalRect.y - 3.5 },
    { x: geo.finalRect.x + geo.finalRect.w - 3.5, y: geo.finalRect.y - 3.5 },
    { x: geo.finalRect.x - 3.5, y: geo.finalRect.y + geo.finalRect.h - 3.5 },
    { x: geo.finalRect.x + geo.finalRect.w - 3.5, y: geo.finalRect.y + geo.finalRect.h - 3.5 },
  ];

  return (
    <section
      ref={sectionRef}
      data-chapter="The build"
      data-loupe-away="true"
      aria-label={BUILD_SPEC.ariaLabel}
      className="build relative border-t border-[var(--line)]"
      style={{ height: "480vh" }}
    >
      {/* Screen-reader accessible outline */}
      <h2 className="sr-only">{BUILD_SPEC.subtitle}</h2>
      <ol className="sr-only">
        {BUILD_SPEC.steps.map((s) => (
          <li key={s.title}>
            {s.title} {s.body}
          </li>
        ))}
      </ol>

      <div ref={stageRef} className="build-stage sticky top-0 h-[100svh] overflow-hidden">
        <div
          aria-hidden="true"
          className="build-stage-dots pointer-events-none absolute inset-0 -z-[1]"
        />
        {/* ── Artboard, SVG Blueprint & HTML Mockup Layer ── */}
        <div className="absolute inset-0" aria-hidden="true">
          {/* Paper mockup browser card */}
          <div
            className="b-board b-collapse absolute bg-[var(--paper)]"
            data-cx={geo.A.x + geo.A.w / 2}
            data-cy={geo.A.y + geo.A.h / 2}
            style={{
              left: geo.A.x,
              top: geo.A.y,
              width: geo.A.w,
              height: geo.A.h,
              borderRadius: 12,
            }}
          >
            <div
              aria-hidden="true"
              className="b-board-shadow pointer-events-none absolute inset-0 rounded-[12px]"
            />
          </div>

          {/* Full-viewport precision SVG blueprint */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            viewBox={`0 0 ${geo.W} ${geo.H}`}
            width={geo.W}
            height={geo.H}
          >
            {/* 12-column grid */}
            <g className="b-cols">
              {geo.cols.map((c, idx) => (
                <rect
                  key={idx}
                  className="b-col"
                  x={c.x}
                  y={c.y}
                  width={c.w}
                  height={c.h}
                />
              ))}
            </g>

            {/* 4 outer frame guides + 1 browser-bar guide */}
            <path
              className="b-guide"
              data-kind="frame"
              data-trim={`${trimXStart} ${trimXEnd}`}
              d={`M 0 ${geo.A.y + 0.5} H ${geo.W}`}
            />
            <path
              className="b-guide"
              data-kind="frame"
              data-trim={trimYReverse}
              d={`M ${geo.A.x + geo.A.w - 0.5} ${geo.H} V 0`}
            />
            <path
              className="b-guide"
              data-kind="frame"
              data-trim={trimXReverse}
              d={`M ${geo.W} ${geo.A.y + geo.A.h - 0.5} H 0`}
            />
            <path
              className="b-guide"
              data-kind="frame"
              data-trim={`${trimYStart} ${trimYEnd}`}
              d={`M ${geo.A.x + 0.5} 0 V ${geo.H}`}
            />
            <path
              className="b-guide"
              data-kind="bar"
              data-trim={trimXReverse}
              d={`M ${geo.W} ${geo.A.y + geo.barH + 0.5} H 0`}
            />

            {/* 5 accent element alignment guides */}
            <path
              className="b-guide"
              data-kind="el"
              data-trim={`${trimXStart} ${trimXEnd}`}
              d={`M 0 ${geo.head.y + 0.5} H ${geo.W}`}
            />
            <path
              className="b-guide"
              data-kind="el"
              data-trim={`${trimXStart} ${trimXEnd}`}
              d={`M 0 ${geo.lead.y + 0.5} H ${geo.W}`}
            />
            <path
              className="b-guide"
              data-kind="el"
              data-trim={`${trimXStart} ${trimXEnd}`}
              d={`M 0 ${geo.cta.y + 0.5} H ${geo.W}`}
            />
            {!geo.narrow && (
              <path
                className="b-guide"
                data-kind="el"
                data-trim={`${trimYStart} ${trimYEnd}`}
                d={`M ${geo.img.x + 0.5} 0 V ${geo.H}`}
              />
            )}
            <path
              className="b-guide"
              data-kind="el"
              data-trim={`${trimXStart} ${trimXEnd}`}
              d={`M 0 ${geo.logo.y + 0.5} H ${geo.W}`}
            />

            {/* Vertical center axis */}
            <path
              className="b-axis"
              d={`M ${Math.round(geo.W / 2) - 0.5} 0 V ${geo.H}`}
            />

            {/* 4 corner registration crosshairs & x·y coordinates */}
            {corners.map((c, idx) => (
              <g key={idx}>
                <path
                  className="b-reg"
                  d={`M ${c.x - 6} ${c.y} H ${c.x + 6} M ${c.x} ${c.y - 6} V ${c.y + 6}`}
                />
                <text
                  className="b-coord b-label"
                  x={c.labelX}
                  y={c.labelY}
                  textAnchor={c.anchor}
                >
                  {`x ${c.x} · y ${c.y}`}
                </text>
              </g>
            ))}

            {/* Exact metic.studio: solid red compass centered on the red CTA seed dot */}
            <circle
              className="b-compass"
              cx={geo.compass.cx}
              cy={geo.compass.cy}
              r={geo.compass.r}
              transform={`rotate(-90 ${geo.compass.cx} ${geo.compass.cy})`}
            />
            <text
              className="b-compass-label b-label b-label-accent"
              x={geo.compass.cx + geo.compass.r + 8}
              y={geo.compass.cy + 4}
            >
              {`r ${geo.compass.r}`}
            </text>

            {/* Persistent morphing frame rect (artboard -> CTA halo -> neutral finalRect) */}
            <rect
              className="b-frame"
              x={geo.A.x + 0.5}
              y={geo.A.y + 0.5}
              width={geo.A.w - 1}
              height={geo.A.h - 1}
              rx={12}
              ry={12}
            />

            {/* Persistent browser-bar horizontal hairline inside artboard */}
            <line
              className="b-bar-divider b-collapse"
              data-cx={geo.A.x + geo.A.w / 2}
              data-cy={geo.A.y + geo.barH}
              x1={geo.A.x + 0.5}
              y1={geo.A.y + geo.barH + 0.5}
              x2={geo.A.x + geo.A.w - 0.5}
              y2={geo.A.y + geo.barH + 0.5}
            />

            {/* 3 browser chrome traffic-light dots */}
            {[0, 1, 2].map((i) => (
              <circle
                key={i}
                className="b-bardot b-collapse"
                data-cx={geo.A.x + 18 + i * 14}
                data-cy={geo.A.y + geo.barH / 2}
                cx={geo.A.x + 18 + i * 14}
                cy={geo.A.y + geo.barH / 2}
                r={3.8}
              />
            ))}

            {/* Exact metic.studio: RED top artboard dimension bracket (W × H) */}
            <g className="b-dimA">
              <path
                className="b-dim-accent"
                d={`M ${geo.A.x} ${geo.A.y - 18} H ${geo.A.x + geo.A.w} M ${geo.A.x} ${geo.A.y - 23} V ${geo.A.y - 13} M ${geo.A.x + geo.A.w} ${geo.A.y - 23} V ${geo.A.y - 13}`}
              />
              <text
                className="b-label b-label-accent"
                x={geo.A.x + geo.A.w / 2}
                y={geo.A.y - 24}
                textAnchor="middle"
              >
                {`${geo.A.w} × ${geo.A.h}`}
              </text>
            </g>

            {/* 7 wireframe block groups (exact metic.studio: 3 pill nav rects + data-unfold x/y) */}
            <g className="b-el" data-el="logo" data-unfold="y">
              <rect
                className="b-wire"
                x={geo.logo.x}
                y={geo.logo.y}
                width={geo.logo.w}
                height={geo.logo.h}
                rx={3}
              />
            </g>
            <g className="b-el" data-el="nav" data-unfold="y">
              {geo.nav.map((pill, idx) => (
                <rect
                  key={idx}
                  className="b-wire"
                  x={pill.x}
                  y={pill.y}
                  width={pill.w}
                  height={pill.h}
                  rx={pill.h / 2}
                />
              ))}
            </g>
            <g className="b-el" data-el="head" data-unfold="y">
              <rect
                className="b-wire"
                x={geo.head.x}
                y={geo.head.y}
                width={geo.head.w}
                height={geo.head.h}
                rx={3}
              />
              <rect
                className="b-ph"
                x={geo.head.x + 6}
                y={geo.head.y + 6 + 0.18 * typoLineH}
                width={geo.head.w * 0.62}
                height={0.56 * typoLineH}
                rx={2}
              />
              <rect
                className="b-ph"
                x={geo.head.x + 6}
                y={geo.head.y + 6 + typoLineH + 0.18 * typoLineH}
                width={geo.head.w * 0.86}
                height={0.56 * typoLineH}
                rx={2}
              />
            </g>
            <g className="b-el" data-el="lead" data-unfold="y">
              <rect
                className="b-wire"
                x={geo.lead.x}
                y={geo.lead.y}
                width={geo.lead.w}
                height={geo.lead.h}
                rx={3}
              />
              {[0, 1, 2].map((i) => (
                <rect
                  key={i}
                  className="b-ph"
                  x={geo.lead.x + 5}
                  y={geo.lead.y + 5 + i * geo.lead.fontSize * 1.45}
                  width={(geo.lead.w - 10) * (i === 2 ? 0.62 : 0.94)}
                  height={0.6 * geo.lead.fontSize}
                  rx={2}
                />
              ))}
            </g>
            {!geo.narrow && (
              <g className="b-el" data-el="img" data-unfold="x">
                <rect
                  className="b-wire"
                  x={geo.img.x}
                  y={geo.img.y}
                  width={geo.img.w}
                  height={geo.img.h}
                  rx={8}
                />
                <path
                  className="b-wire"
                  d={`M ${geo.img.x} ${geo.img.y} L ${geo.img.x + geo.img.w} ${geo.img.y + geo.img.h} M ${geo.img.x + geo.img.w} ${geo.img.y} L ${geo.img.x} ${geo.img.y + geo.img.h}`}
                />
              </g>
            )}
            <g className="b-el" data-el="btn" data-unfold="y">
              <rect
                className="b-wire"
                x={geo.cta.x}
                y={geo.cta.y}
                width={Math.round(geo.cta.w * geo.cta.scale)}
                height={Math.round(geo.cta.h * geo.cta.scale)}
                rx={Math.round((geo.cta.h * geo.cta.scale) / 2)}
              />
              <rect
                className="b-ph"
                x={geo.cta.x + 24 * geo.cta.scale}
                y={geo.cta.y + 0.4 * geo.cta.h * geo.cta.scale}
                width={Math.max(40, (geo.cta.w - 90) * geo.cta.scale)}
                height={0.2 * geo.cta.h * geo.cta.scale}
                rx={2}
              />
            </g>
            {!geo.narrow && (
              <g className="b-el" data-el="btn2" data-unfold="y">
                <rect
                  className="b-wire"
                  x={geo.btn2.x}
                  y={geo.btn2.y}
                  width={geo.btn2.w}
                  height={geo.btn2.h}
                  rx={geo.btn2.h / 2}
                />
              </g>
            )}

            {/* 3 red dimension brackets */}
            <g className="b-dim">
              <path
                className="b-dim-accent"
                d={`M ${geo.cta.x - 10} ${geo.cta.y} V ${geo.cta.y + Math.round(geo.cta.h * geo.cta.scale)} M ${geo.cta.x - 13} ${geo.cta.y} H ${geo.cta.x - 7} M ${geo.cta.x - 13} ${geo.cta.y + Math.round(geo.cta.h * geo.cta.scale)} H ${geo.cta.x - 7}`}
              />
              <text
                className="b-label b-label-accent"
                x={geo.cta.x - 16}
                y={geo.cta.y + Math.round((geo.cta.h * geo.cta.scale) / 2) + 3}
                textAnchor="end"
              >
                52
              </text>
            </g>
            <g className="b-dim">
              <path
                className="b-dim-accent"
                d={`M ${geo.head.x} ${geo.head.y + geo.head.h + 8} H ${geo.head.x + geo.head.w}`}
              />
              <text
                className="b-label b-label-accent"
                x={geo.head.x + geo.head.w / 2}
                y={geo.head.y + geo.head.h + 19}
                textAnchor="middle"
              >
                {geo.head.w}
              </text>
            </g>
            {!geo.narrow && (
              <g className="b-dim">
                <path
                  className="b-dim-accent"
                  d={`M ${geo.img.x + geo.img.w + 10} ${geo.img.y} V ${geo.img.y + geo.img.h}`}
                />
                <text
                  className="b-label b-label-accent"
                  x={geo.img.x + geo.img.w + 16}
                  y={geo.img.y + geo.img.h / 2 + 3}
                >
                  {geo.img.h}
                </text>
              </g>
            )}

            {/* Exact metic.studio full-artboard baseline + x-height typography guides */}
            <g className="b-typo">
              <path
                className="b-typo-line"
                d={`M ${geo.A.x} ${typoBaselineY} H ${geo.A.x + geo.A.w}`}
              />
              <path
                className="b-typo-line is-soft"
                d={`M ${geo.A.x + geo.A.w} ${typoXHeightY} H ${geo.A.x}`}
              />
              <text className="b-label b-label-accent" x={geo.head.x} y={geo.head.y - 8}>
                {`Bricolage Grotesque · ${geo.head.fontSize}/${Math.round(typoLineH)}`}
              </text>
            </g>

            {/* Exact metic.studio: bare r=13 circle swatches + 90° elbowed architectural leaders */}
            {!geo.narrow &&
              BUILD_SPEC.swatches.map((sw, idx) => {
                const pos = geo.swatches[idx];
                const elbowX = Math.round(geo.A.x + 0.022 * geo.A.w + 4 * idx);
                return (
                  <g key={sw.label}>
                    <path
                      className="b-leader"
                      d={`M ${pos.cx + 14} ${pos.cy} H ${elbowX} V ${pos.targetY} H ${pos.targetX}`}
                    />
                    <g className="b-swatch">
                      <circle
                        cx={pos.cx}
                        cy={pos.cy}
                        r={13}
                        fill={sw.fill}
                        stroke={sw.stroke ?? "none"}
                        strokeWidth={1}
                      />
                      <text
                        className="b-label"
                        x={pos.cx - 22}
                        y={pos.cy - 2}
                        textAnchor="end"
                        fill="var(--ink)"
                      >
                        {sw.label}
                      </text>
                      <text
                        className="b-label"
                        x={pos.cx - 22}
                        y={pos.cy + 10}
                        textAnchor="end"
                      >
                        {sw.sub}
                      </text>
                    </g>
                  </g>
                );
              })}

            {/* Curved code-card leader to CTA button */}
            <path className="b-code-leader" d={geo.codeLeader.path} />
            <circle
              className="b-code-end"
              cx={geo.codeLeader.endX}
              cy={geo.codeLeader.endY}
              r={3.5}
            />

            {/* Origin seed red dot + pulse ring */}
            <circle className="b-dot-ring" cx={geo.W / 2} cy={geo.H / 2} r={6} />
            <circle className="b-dot" cx={geo.W / 2} cy={geo.H / 2} r={5.5} />

            {/* Final 4 full-bleed framing lines (neutral gray, exact metic.studio) */}
            <path className="b-final-line" d={`M 0 ${geo.finalRect.y + 0.5} H ${geo.W}`} />
            <path
              className="b-final-line"
              d={`M ${geo.W} ${geo.finalRect.y + geo.finalRect.h - 0.5} H 0`}
            />
            <path className="b-final-line" d={`M ${geo.finalRect.x + 0.5} 0 V ${geo.H}`} />
            <path
              className="b-final-line"
              d={`M ${geo.finalRect.x + geo.finalRect.w - 0.5} ${geo.H} V 0`}
            />

            {/* 4 red corner resize handles */}
            {handles.map((h, idx) => (
              <rect key={idx} className="b-handle" x={h.x} y={h.y} width={7} height={7} />
            ))}

            {/* Final Button dimension callout */}
            <text
              className="b-final-label b-label b-label-accent"
              x={geo.finalRect.x}
              y={geo.finalRect.y + geo.finalRect.h + 18}
            >
              {`Button · ${geo.btnWidth} × 52`}
            </text>
          </svg>

          {/* ── Pixel-Aligned HTML Mockup Elements ── */}
          {/* Browser bar URL pill (centered via GSAP xPercent: -50 so React re-renders never clobber transform) */}
          <div
            className="b-url b-collapse absolute flex items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--paper-2)] px-3 font-mono text-[10px] whitespace-nowrap text-[var(--ink)]"
            data-cx={geo.A.x + geo.A.w / 2}
            data-cy={geo.A.y + geo.barH / 2}
            style={{
              left: geo.A.x + Math.round(geo.A.w / 2),
              top: geo.A.y + Math.round((geo.barH - 20) / 2),
              height: 20,
            }}
          >
            <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
            <span>{BUILD_SPEC.urlText}</span>
          </div>

          {/* 3 uniform equal-width proof metric chips right-aligned inside browser bar */}
          {!geo.narrow &&
            BUILD_SPEC.chips.map((chip, idx, arr) => {
              const chipW = 68;
              const chipH = Math.round(0.6 * geo.barH);
              const chipLeft = geo.A.x + geo.A.w - (arr.length - idx) * (chipW + 6) - 6;
              const chipTop = geo.A.y + Math.round(0.2 * geo.barH);
              return (
                <div
                  key={chip}
                  className="b-chip b-collapse absolute grid place-items-center rounded-full bg-[var(--ink)] font-mono whitespace-nowrap text-[var(--paper)]"
                  data-cx={chipLeft + chipW / 2}
                  data-cy={chipTop + chipH / 2}
                  style={{
                    left: chipLeft,
                    top: chipTop,
                    width: chipW,
                    height: chipH,
                    fontSize: Math.max(9, Math.round(0.28 * geo.barH)),
                  }}
                >
                  {chip}
                </div>
              );
            })}

          {/* Artboard Logo */}
          <div
            className="b-logo b-collapse absolute flex items-center font-sans text-[15px] font-semibold tracking-[-0.03em] text-[var(--ink)]"
            data-cx={geo.logo.x + geo.logo.w / 2}
            data-cy={geo.logo.y + geo.logo.h / 2}
            style={{ left: geo.logo.x, top: geo.logo.y, height: geo.logo.h }}
          >
            <span>{BUILD_SPEC.logoText}</span>
            <span className="b-logo-dot inline-block text-[var(--accent)]">.</span>
          </div>

          {/* Exact metic.studio: individual pill-bordered artboard nav items aligned 1:1 with SVG nav wireframes */}
          {BUILD_SPEC.navItems.map((item, idx) => {
            const pill = geo.nav[idx];
            return (
              <div
                key={item}
                className="b-navlabel b-collapse absolute grid place-items-center rounded-full border border-[var(--line)] bg-[var(--paper)] font-sans text-[10.5px] font-medium whitespace-nowrap text-[var(--ink)]"
                data-cx={pill.x + pill.w / 2}
                data-cy={pill.y + pill.h / 2}
                style={{
                  left: pill.x,
                  top: pill.y,
                  width: pill.w,
                  height: pill.h,
                }}
              >
                {item}
              </div>
            );
          })}

          {/* Artboard Variable-Font Display Heading */}
          <div
            className="b-head b-collapse absolute font-display font-medium tracking-[-0.035em] text-[var(--ink)]"
            data-cx={geo.head.x + geo.head.w / 2}
            data-cy={geo.head.y + geo.head.h / 2}
            style={{
              left: geo.head.x,
              top: geo.head.y,
              width: geo.head.w,
              fontSize: geo.head.fontSize,
              lineHeight: 0.98,
            }}
          >
            {BUILD_SPEC.headingLines.map((line, lIdx) => (
              <div key={lIdx} className="overflow-hidden">
                {line.split(" ").map((word, wIdx) => (
                  <span
                    key={`${lIdx}-${wIdx}`}
                    className="b-word me-[0.22em] inline-block"
                    style={{
                      fontVariationSettings: '"opsz" 96, "wdth" var(--wdth, 100)',
                    }}
                  >
                    {word}
                  </span>
                ))}
              </div>
            ))}
          </div>

          {/* Artboard Lead Copy Lines */}
          <div
            className="b-lead b-collapse absolute font-sans text-[var(--ink-2)]"
            data-cx={geo.lead.x + geo.lead.w / 2}
            data-cy={geo.lead.y + geo.lead.h / 2}
            style={{
              left: geo.lead.x,
              top: geo.lead.y,
              width: geo.lead.w,
              fontSize: geo.lead.fontSize,
              lineHeight: 1.45,
            }}
          >
            {BUILD_SPEC.leadLines.map((line) => (
              <div key={line} className="b-leadline">
                {line}
              </div>
            ))}
          </div>

          {/* Exact metic.studio secondary button mockup (36px proportional disc) */}
          {!geo.narrow && (
            <div
              className="b-btn2 b-collapse absolute flex items-center rounded-full border border-[var(--line)] bg-[var(--paper)] font-sans font-medium whitespace-nowrap text-[var(--ink)]"
              data-cx={geo.btn2.x + geo.btn2.w / 2}
              data-cy={geo.btn2.y + geo.btn2.h / 2}
              style={{
                left: geo.btn2.x,
                top: geo.btn2.y,
                width: geo.btn2.w,
                height: geo.btn2.h,
                fontSize: Number((15.2 * geo.cta.scale).toFixed(2)),
                paddingLeft: Math.round(24 * geo.cta.scale),
              }}
            >
              <span>{BUILD_SPEC.secondaryBtnLabel}</span>
              <span
                className="absolute rounded-full bg-[var(--paper-2)]"
                style={{
                  right: Math.round(8 * geo.cta.scale),
                  top: Math.round((geo.btn2.h - 36 * geo.cta.scale) / 2),
                  width: Math.round(36 * geo.cta.scale),
                  height: Math.round(36 * geo.cta.scale),
                }}
              />
            </div>
          )}

          {/* Unified React Flow Full-Stack System Graph */}
          {!geo.narrow && (
            <div
              className="b-img b-collapse absolute"
              data-cx={geo.img.x + geo.img.w / 2}
              data-cy={geo.img.y + geo.img.h / 2}
              style={{
                left: geo.img.x,
                top: geo.img.y,
                width: geo.img.w,
                height: geo.img.h,
              }}
            >
              <BuildVariantVisual />
            </div>
          )}

          {/* Exact metic.studio Dark Terminal Code Card (.b-code) */}
          <div
            className="b-code absolute"
            style={{
              left: geo.code.x,
              top: geo.code.y,
              width: geo.code.w,
              height: geo.code.h,
              fontSize: geo.code.fontSize,
              lineHeight: 1.7,
            }}
          >
            <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5 text-[10px] tracking-[0.06em] text-[#eeeeea9e]">
              <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
              <span>{BUILD_SPEC.codeFilename}</span>
            </div>
            <div className="px-4 py-3">
              {BUILD_SPEC.codeLines.map((line) => {
                const totalChars = line.tokens.reduce((sum, tk) => sum + tk.text.length, 0);
                return (
                  <div
                    key={line.num}
                    className="b-codeline flex whitespace-pre"
                    data-chars={totalChars}
                  >
                    <span className="me-4 w-3 select-none text-end text-[#eeeeea47]">
                      {line.num}
                    </span>
                    <span>
                      {line.tokens.map((tk, i) => (
                        <span
                          key={i}
                          className={
                            tk.tone === "tag"
                              ? "is-tag"
                              : tk.tone === "attr"
                                ? "is-attr"
                                : tk.tone === "str"
                                  ? "is-str"
                                  : tk.tone === "dim"
                                    ? "is-dim"
                                    : ""
                          }
                        >
                          {tk.text}
                        </span>
                      ))}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ── Live Interactive CTA Layer (z-[7]) ── */}
        <div
          className={`b-cta absolute z-[7] ${done ? "is-live" : ""}`}
          style={{ left: geo.cta.x, top: geo.cta.y }}
          aria-hidden={!done}
          inert={!done}
        >
          <PillButton
            variant="primary"
            href="/start-project"
            magnetic={false}
            data-x="Button"
            data-note="At least 44 pixels tall. Anything less, no thumb will hit."
            onClick={() => {
              setClickedBuildBtn(true);
              playSound("found");
              unlockDiscovery("zoom");
            }}
          >
            {clickedBuildBtn ? "Built & verified" : "Start a project"}
          </PillButton>
        </div>

        {/* ── Handwritten Click Nudge Layer (z-[8]) ── */}
        <div
          className={`b-click pointer-events-none absolute inset-0 z-[8] ${told ? "is-on" : ""}`}
          aria-hidden="true"
        >
          <svg
            className="absolute inset-0 h-full w-full overflow-visible"
            viewBox={`0 0 ${geo.W} ${geo.H}`}
          >
            <path className="b-click-line" d={geo.clickArrow.path} />
            <path className="b-click-head" d={geo.clickArrow.headPath} />
          </svg>
          <span
            className={`b-click-text absolute whitespace-nowrap ${
              geo.clickArrow.centered ? "b-click-text-centered" : ""
            }`}
            style={{ left: geo.clickArrow.textX, top: geo.clickArrow.textY }}
          >
            {clickedBuildBtn ? "Discovery unlocked" : "Go on, click me"}
          </span>
        </div>

        {/* ── Top-Left Eyebrow & Subtitle (z-[6], 100% pure metic.studio) ── */}
        <div className="pointer-events-none absolute start-[var(--shell)] top-[calc(var(--nav-h)+0.9rem)] z-[6]">
          <div className="measure text-[var(--steel)]">The build</div>
          <div className="measure text-[var(--ink)]">{BUILD_SPEC.subtitle}</div>
        </div>

        {/* ── Top-Right Progress Counter (z-[6]) ── */}
        <div
          className="build-count pointer-events-none absolute end-[var(--shell)] top-[calc(var(--nav-h)+0.75rem)] z-[6] text-end max-md:hidden"
          aria-hidden="true"
        >
          <div className="measure text-[var(--steel)]">Build progress</div>
          <div className="build-count-value tabular-nums">
            <span ref={countNumRef}>000</span>
            <span className="build-count-unit">%</span>
          </div>
        </div>

        {/* ── Bottom Captions & Skip Bar (z-[8], top-anchored for 0px vertical layout shift) ── */}
        <div className="build-captions pointer-events-none absolute inset-x-0 bottom-0 z-[8]">
          <div className="shell flex items-end justify-between gap-6 pb-7 md:pb-9">
            <div className="max-w-[34rem] flex-1">
              {/* Fixed-position step counter — never shifts vertically */}
              <div className="measure">
                <span className="text-[var(--accent-deep)]">
                  {String(activeStep + 1).padStart(2, "0")}
                </span>
                <span className="text-[var(--steel)]"> — 08</span>
              </div>

              {/* Liquid Goo Morph display title — fixed 1.2em height, 0px shift */}
              <GooMorphText
                as="h3"
                text={BUILD_SPEC.steps[activeStep].title}
                durationSec={0.58}
                className="display-3 mt-1 text-[var(--ink)]"
              />

              {/* Top-anchored body copy — Emil-style asymmetric blur-settle follow-through, 0px shift */}
              <div className="relative mt-2 min-h-[3.25rem]">
                {BUILD_SPEC.steps.map((step, idx) => {
                  const isActive = idx === activeStep;
                  const isBefore = idx < activeStep;
                  return (
                    <p
                      key={step.title}
                      aria-hidden={!isActive}
                      data-state={isActive ? "active" : isBefore ? "before" : "after"}
                      className="b-step-desc absolute inset-x-0 top-0 max-w-[42ch] text-[var(--ink-2)]"
                    >
                      {step.body}
                    </p>
                  );
                })}
              </div>
            </div>

            {/* Cleared cleanly above the fixed bottom-right DiscoveryDock */}
            <button
              type="button"
              onClick={() => scrollToTarget("#stance")}
              aria-hidden={done}
              tabIndex={done ? -1 : 0}
              className={`link measure pressable mb-12 inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-[var(--ink)] transition-opacity duration-200 ${
                done ? "pointer-events-none opacity-0" : "pointer-events-auto opacity-100"
              }`}
            >
              <span>Skip the build</span>
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
                <path
                  d="M6 2V10M6 10L2.5 6.5M6 10L9.5 6.5"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
