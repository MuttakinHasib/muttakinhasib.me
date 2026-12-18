"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { PillButton } from "@/components/ui/PillButton";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

interface RoomBeat {
  index: string;
  title: string;
  body: string;
}

const ROOM_BEATS: readonly RoomBeat[] = [
  {
    index: "01 — 06",
    title: "A room.",
    body: "Every system starts with four walls and a vanishing point. Mine is in Dhaka, Bangladesh (GMT+6).",
  },
  {
    index: "02 — 06",
    title: "A desk.",
    body: "North-side light, architectural notes on the shelf, and a clear 180 cm bench where ideas get built.",
  },
  {
    index: "03 — 06",
    title: "Two displays.",
    body: "A node canvas running at 120 fps on the left. Multi-tenant PostgreSQL and Kubernetes pods on the right.",
  },
  {
    index: "04 — 06",
    title: "8.3 milliseconds.",
    body: "On a 120 Hz screen, every frame has 8.3 ms to finish. Timing decides whether software feels effortless or heavy.",
  },
  {
    index: "05 — 06",
    title: "Both sides wired.",
    body: "Canvas interactions, streaming AI agents, and tenant databases are one circuit — not two separate handoffs.",
  },
  {
    index: "06 — 06",
    title: "Shipped in production.",
    body: "What I design on the screen, I architect behind the API and ship to production.",
  },
];

export function EngineeringRoomSection() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const sceneRef = useRef<SVGGElement | null>(null);
  const barRef = useRef<HTMLDivElement | null>(null);
  const pctRef = useRef<HTMLSpanElement | null>(null);
  const [beatIdx, setBeatIdx] = useState(0);
  const { prefersReducedMotion } = usePortfolio();

  useEffect(() => {
    const track = trackRef.current;
    const svg = svgRef.current;
    const scene = sceneRef.current;
    if (!track || !svg || !scene) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        // Static resolved state: soften room guides and reveal production browser frame
        gsap.set(svg.querySelectorAll("[data-room-guide]"), { opacity: 0.16 });
        gsap.set(svg.querySelectorAll("[data-room-word]"), { opacity: 0.08 });
        gsap.set(svg.querySelectorAll("[data-room-pulse]"), { opacity: 0.25 });
        gsap.set(svg.querySelectorAll("[data-room-site]"), { opacity: 1 });
        return;
      }

      const tl = gsap.timeline({
        defaults: { ease: "power2.inOut" },
        scrollTrigger: {
          trigger: track,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.65,
          onUpdate: (self) => {
            const p = self.progress;
            const bars = Math.min(24, Math.round(p * 24));
            if (barRef.current) {
              barRef.current.textContent = `${String(bars).padStart(2, "0")}/24`;
            }
            if (pctRef.current) {
              pctRef.current.textContent = `${String(Math.round(p * 100)).padStart(3, "0")}%`;
            }
            const nextBeat = Math.min(ROOM_BEATS.length - 1, Math.floor(p * ROOM_BEATS.length));
            setBeatIdx((prev) => (prev === nextBeat ? prev : nextBeat));
          },
        },
      });

      // Initialize all draw paths to 0% and hidden layers to 0 opacity
      gsap.set(svg.querySelectorAll("[data-draw]"), { drawSVG: "0% 0%" });
      gsap.set(svg.querySelectorAll("[data-pop]"), { scale: 0, transformOrigin: "50% 50%" });
      gsap.set(svg.querySelectorAll("[data-fade]"), { opacity: 0 });
      gsap.set(svg.querySelectorAll("[data-room-site]"), { opacity: 0, y: 12 });

      // Beat 01 (0.00 - 0.18): Vanishing point, rays, back wall, floor grid, DHAKA stroke word
      tl.to(svg.querySelectorAll('[data-beat="1"][data-pop]'), { scale: 1, duration: 0.05, ease: "back.out(2.2)" }, 0.0)
        .to(svg.querySelectorAll('[data-beat="1"][data-draw]'), { drawSVG: "0% 100%", duration: 0.14, stagger: 0.008 }, 0.02)
        .to(svg.querySelectorAll('[data-beat="1"][data-fade]'), { opacity: 1, duration: 0.08 }, 0.08);

      // Beat 02 (0.18 - 0.34): Window, shelf, lamp cone, studio desk
      tl.to(svg.querySelectorAll('[data-beat="2"][data-draw]'), { drawSVG: "0% 100%", duration: 0.13, stagger: 0.008 }, 0.18)
        .to(svg.querySelectorAll('[data-beat="2"][data-fade]'), { opacity: 1, duration: 0.08 }, 0.24)
        .to(svg.querySelectorAll('[data-beat="2"][data-pop]'), { scale: 1, duration: 0.05, ease: "back.out(2.2)" }, 0.26);

      // Beat 03 (0.34 - 0.52): Dual displays (120fps node graph + K8s pods) & keyboard
      tl.to(svg.querySelectorAll("[data-room-word]"), { opacity: 0.08, duration: 0.08 }, 0.34)
        .to(scene, { scale: 1.07, transformOrigin: "600px 300px", duration: 0.2 }, 0.36)
        .to(svg.querySelectorAll('[data-beat="3"][data-draw]'), { drawSVG: "0% 100%", duration: 0.14, stagger: 0.008 }, 0.35)
        .to(svg.querySelectorAll('[data-beat="3"][data-fade]'), { opacity: 1, duration: 0.08 }, 0.42)
        .to(svg.querySelectorAll('[data-beat="3"][data-pop]'), { scale: 1, duration: 0.05, stagger: 0.015, ease: "back.out(2.2)" }, 0.45);

      // Beat 04 (0.52 - 0.68): 8.3 ms frame-budget oscilloscope & signal rings
      tl.to(svg.querySelectorAll('[data-beat="4"][data-draw]'), { drawSVG: "0% 100%", duration: 0.14, stagger: 0.01 }, 0.52)
        .to(svg.querySelectorAll('[data-beat="4"][data-fade]'), { opacity: 1, duration: 0.08 }, 0.58)
        .to(svg.querySelectorAll('[data-beat="4"][data-pop]'), { scale: 1, duration: 0.06, ease: "back.out(2.2)" }, 0.62);

      // Beat 05 (0.68 - 0.84): Both sides wired — room lines soften, red Bezier data links connect displays
      tl.to(svg.querySelectorAll("[data-room-guide]"), { opacity: 0.16, duration: 0.1 }, 0.68)
        .to(svg.querySelectorAll('[data-beat="5"][data-draw]'), { drawSVG: "0% 100%", duration: 0.14, stagger: 0.015 }, 0.69)
        .to(svg.querySelectorAll('[data-beat="5"][data-pop]'), { scale: 1, duration: 0.05, stagger: 0.02, ease: "back.out(2.2)" }, 0.76);

      // Beat 06 (0.82 - 1.00): Furniture clears cleanly first, then back wall resolves into live production frame
      tl.to(scene, { scale: 1, transformOrigin: "600px 300px", duration: 0.14 }, 0.80)
        .to(svg.querySelectorAll("[data-room-furniture]"), { opacity: 0, duration: 0.08 }, 0.80)
        .to(svg.querySelectorAll("[data-room-pulse]"), { opacity: 0, duration: 0.08 }, 0.80)
        .to(svg.querySelectorAll("[data-room-site]"), { opacity: 1, y: 0, duration: 0.1 }, 0.86)
        .to(svg.querySelectorAll('[data-beat="6"][data-draw]'), { drawSVG: "0% 100%", duration: 0.09, stagger: 0.01 }, 0.87)
        .to(svg.querySelectorAll('[data-beat="6"][data-pop]'), { scale: 1, duration: 0.05, ease: "back.out(2.2)" }, 0.94);

      tl.to({}, { duration: 0.01 }, 1);
    }, svg);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const effectiveBeat = prefersReducedMotion ? ROOM_BEATS.length - 1 : beatIdx;
  const activeBeat = ROOM_BEATS[effectiveBeat];
  const isFinalBeat = effectiveBeat === ROOM_BEATS.length - 1;

  const handleSkipRoom = () => {
    const target = document.getElementById("after-engineering-room");
    if (target) {
      target.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth" });
    }
  };

  return (
    <section
      ref={trackRef}
      data-chapter="The room"
      aria-label="The engineering room"
      className={`dot-grid relative border-t border-[var(--line)] ${
        prefersReducedMotion ? "py-16" : "min-h-[380vh]"
      }`}
    >
      <div
        className={`${
          prefersReducedMotion ? "relative" : "sticky top-0 flex h-[100svh] flex-col justify-between"
        } shell overflow-hidden py-6 md:py-9`}
      >
        {/* Top architectural HUD */}
        <div className="relative z-10 flex flex-wrap items-baseline justify-between gap-4 pt-[calc(var(--nav-h)-1.75rem)]">
          <div>
            <div className="label text-[var(--accent-deep)]">The room</div>
            <h2 className="display-3 mt-1 text-[var(--ink)]">Both sides, one desk.</h2>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <div className="hidden text-end font-mono sm:block">
              <div className="text-[11px] uppercase tracking-[0.11em] text-[var(--steel)]">
                Frame · 120 Hz · <span ref={pctRef} className="tabular-nums">{prefersReducedMotion ? "100%" : "000%"}</span>
              </div>
              <div
                ref={barRef}
                className="font-display text-2xl font-medium tracking-[-0.03em] tabular-nums text-[var(--ink)]/25"
              >
                {prefersReducedMotion ? "24/24" : "00/24"}
              </div>
            </div>

            {!prefersReducedMotion && (
              <button
                type="button"
                onClick={handleSkipRoom}
                aria-hidden={isFinalBeat}
                tabIndex={isFinalBeat ? -1 : 0}
                className={`link measure pressable inline-flex min-h-11 shrink-0 cursor-pointer items-center gap-2 text-[var(--ink)] transition-opacity duration-200 ${
                  isFinalBeat ? "pointer-events-none opacity-0" : "opacity-100"
                }`}
              >
                <span>Skip the room</span>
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
            )}
          </div>
        </div>

        {/* Central 1-point perspective architectural SVG stage */}
        <div className="relative my-auto flex items-center justify-center py-2">
          <svg
            ref={svgRef}
            viewBox="0 0 1200 720"
            data-x="Studio"
            data-note="One-point perspective studio room scrubbed across 6 beats with GSAP DrawSVG."
            className="sketch h-auto max-h-[58svh] w-full max-w-[980px] overflow-visible"
            aria-hidden="true"
          >
            <g ref={sceneRef}>
              {/* ── BEAT 01: One-point perspective room & floor grid ── */}
              <g data-room-guide="true">
                {/* 4 red perspective construction rays from vanishing point (600, 240) */}
                <path className="sk-guide" data-beat="1" data-draw="true" d="M600 240 L60 40" />
                <path className="sk-guide" data-beat="1" data-draw="true" d="M600 240 L1140 40" />
                <path className="sk-guide" data-beat="1" data-draw="true" d="M600 240 L60 680" />
                <path className="sk-guide" data-beat="1" data-draw="true" d="M600 240 L1140 680" />

                {/* Perspective room corner edges */}
                <path className="sk-line sk-thin" data-beat="1" data-draw="true" d="M330 115 L80 20" />
                <path className="sk-line sk-thin" data-beat="1" data-draw="true" d="M870 115 L1120 20" />
                <path className="sk-line sk-thin" data-beat="1" data-draw="true" d="M330 425 L80 680" />
                <path className="sk-line sk-thin" data-beat="1" data-draw="true" d="M870 425 L1120 680" />

                {/* Perspective floor grid tiles */}
                {[400, 480, 560, 640, 720, 800].map((x) => {
                  const dx = x - 600;
                  const endX = 600 + dx * 2.35;
                  return (
                    <path
                      key={x}
                      className="sk-line sk-thin"
                      data-beat="1"
                      data-draw="true"
                      d={`M${x} 425 L${endX.toFixed(0)} 680`}
                    />
                  );
                })}
                {[470, 525, 590, 665].map((y) => {
                  const ratio = (y - 425) / (680 - 425);
                  const lx = 330 - ratio * 250;
                  const rx = 870 + ratio * 250;
                  return (
                    <path
                      key={y}
                      className="sk-line sk-thin"
                      data-beat="1"
                      data-draw="true"
                      d={`M${lx.toFixed(0)} ${y} H${rx.toFixed(0)}`}
                    />
                  );
                })}
              </g>

              {/* Back wall */}
              <rect
                className="sk-line"
                data-beat="1"
                data-draw="true"
                x="330"
                y="115"
                width="540"
                height="310"
                fill="var(--paper-2)"
                fillOpacity="0.45"
              />
              <circle className="sk-dot" data-beat="1" data-pop="true" cx="600" cy="240" r="4.5" />
              <text
                data-beat="1"
                data-fade="true"
                data-room-guide="true"
                x="342"
                y="102"
                fill="var(--steel)"
                fontSize="12"
                fontFamily="var(--font-ibm-plex-mono), monospace"
              >
                BACK WALL · 23.810° N, 90.413° E
              </text>

              {/* Giant hollow architectural DHAKA wall watermark */}
              <text
                data-beat="1"
                data-fade="true"
                data-room-word="true"
                x="600"
                y="310"
                textAnchor="middle"
                fill="none"
                stroke="var(--ink)"
                strokeOpacity="0.16"
                strokeWidth="1.5"
                fontSize="124"
                fontWeight="600"
                letterSpacing="-0.04em"
                fontFamily="var(--font-display), sans-serif"
              >
                DHAKA
              </text>

              {/* ── BEAT 02: Left window, right modular shelf, pendant light, studio desk ── */}
              <g data-room-furniture="true">
                {/* Left perspective window + daylight rays */}
                <polygon className="sk-line" data-beat="2" data-draw="true" points="145,145 275,165 275,365 145,420" />
                <path className="sk-line sk-thin" data-beat="2" data-draw="true" d="M210 155 V392 M145 282 L275 266" />
                <polygon
                  data-beat="2"
                  data-fade="true"
                  points="145,420 275,365 480,505 260,575"
                  fill="var(--accent)"
                  fillOpacity="0.04"
                  stroke="var(--accent)"
                  strokeOpacity="0.25"
                  strokeDasharray="5 5"
                  strokeWidth="1"
                />

                {/* Right modular rack / books */}
                <polygon className="sk-line" data-beat="2" data-draw="true" points="925,165 1055,145 1055,415 925,365" />
                <path className="sk-line sk-thin" data-beat="2" data-draw="true" d="M925 225 L1055 215 M925 295 L1055 315" />
                {[942, 956, 970, 986, 1004, 1020, 1036].map((x) => (
                  <path key={x} className="sk-line sk-thin" data-beat="2" data-draw="true" d={`M${x} 238 V292`} />
                ))}

                {/* Overhead pendant lamp */}
                <path className="sk-line sk-thin" data-beat="2" data-draw="true" d="M600 20 V118" />
                <path className="sk-line" data-beat="2" data-draw="true" d="M562 118 H638 L624 136 H576 Z" />
                <circle className="sk-dot" data-beat="2" data-pop="true" cx="600" cy="136" r="4" />

                {/* Wide studio desk (180 cm) */}
                <polygon
                  className="sk-line"
                  data-beat="2"
                  data-draw="true"
                  points="360,410 840,410 915,492 285,492"
                  fill="var(--paper)"
                  fillOpacity="0.92"
                />
                <path className="sk-line" data-beat="2" data-draw="true" d="M285 492 V510 H915 V492" />
                <path className="sk-line" data-beat="2" data-draw="true" d="M320 510 V620 M880 510 V620 M375 492 V575 M825 492 V575" />
                <text
                  data-beat="2"
                  data-fade="true"
                  x="915"
                  y="526"
                  textAnchor="end"
                  fill="var(--steel)"
                  fontSize="11"
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                >
                  DESK · 180 CM
                </text>

                {/* ── BEAT 03: Dual Displays (Canvas 120 FPS + K8s / Tenant Postgres) ── */}
                {/* Left monitor: React Flow Node Canvas */}
                <rect
                  className="sk-line"
                  data-beat="3"
                  data-draw="true"
                  x="388"
                  y="246"
                  width="196"
                  height="128"
                  rx="8"
                  fill="var(--paper-2)"
                />
                <path className="sk-line sk-thin" data-beat="3" data-draw="true" d="M486 374 V418 M452 418 H520" />
                <rect className="sk-line sk-thin" data-beat="3" data-draw="true" x="408" y="294" width="38" height="24" rx="4" />
                <rect className="sk-line sk-thin" data-beat="3" data-draw="true" x="470" y="270" width="42" height="22" rx="4" />
                <rect className="sk-line sk-thin" data-beat="3" data-draw="true" x="470" y="316" width="42" height="22" rx="4" />
                <rect className="sk-line sk-thin" data-beat="3" data-draw="true" x="534" y="294" width="34" height="24" rx="4" />
                <path className="sk-accent-line" data-beat="3" data-draw="true" d="M446 306 C458 306 458 281 470 281" />
                <path className="sk-line sk-thin" data-beat="3" data-draw="true" d="M446 306 C458 306 458 327 470 327 M512 281 C524 281 524 306 534 306" />
                <circle className="sk-dot" data-beat="3" data-pop="true" cx="427" cy="306" r="3.5" />
                <circle className="sk-dot" data-beat="3" data-pop="true" cx="551" cy="306" r="3.5" />
                <text
                  data-beat="3"
                  data-fade="true"
                  x="408"
                  y="360"
                  fill="var(--ink)"
                  fontSize="11"
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                >
                  CANVAS // 120 FPS
                </text>

                {/* Right monitor: NestJS / Kubernetes Pod Telemetry */}
                <rect
                  className="sk-line"
                  data-beat="3"
                  data-draw="true"
                  x="616"
                  y="246"
                  width="196"
                  height="128"
                  rx="8"
                  fill="var(--paper-2)"
                />
                <path className="sk-line sk-thin" data-beat="3" data-draw="true" d="M714 374 V418 M680 418 H748" />
                <rect className="sk-accent-line" data-beat="3" data-draw="true" x="636" y="268" width="54" height="14" rx="3" />
                <path className="sk-line sk-thin" data-beat="3" data-draw="true" d="M636 296 H784 M636 312 H752 M636 328 H770" />
                <circle className="sk-dot" data-beat="3" data-pop="true" cx="776" cy="275" r="3.5" />
                <text
                  data-beat="3"
                  data-fade="true"
                  x="636"
                  y="360"
                  fill="var(--ink)"
                  fontSize="11"
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                >
                  K8S // 7 PODS OK
                </text>

                {/* Keyboard & trackpad */}
                <polygon className="sk-line sk-thin" data-beat="3" data-draw="true" points="480,438 690,438 706,466 464,466" />
                <polygon className="sk-line sk-thin" data-beat="3" data-draw="true" points="724,438 774,438 784,466 734,466" />
              </g>

              {/* ── BEAT 04: 8.3 ms frame-budget timing pulse & waveform ── */}
              <g data-room-pulse="true">
                <circle className="sk-accent-line" data-beat="4" data-draw="true" cx="600" cy="310" r="96" opacity="0.24" />
                <circle className="sk-accent-line" data-beat="4" data-draw="true" cx="600" cy="310" r="144" opacity="0.14" />
                <path
                  className="sk-accent-line sk-thick"
                  data-beat="4"
                  data-draw="true"
                  d="M350 200 H460 L478 164 L496 224 L516 178 L534 212 L552 194 H650 L668 158 L688 228 L708 176 L726 208 L742 200 H850"
                />
                <circle className="sk-dot" data-beat="4" data-pop="true" cx="850" cy="200" r="4.5" />
                <text
                  data-beat="4"
                  data-fade="true"
                  x="600"
                  y="148"
                  textAnchor="middle"
                  fill="var(--accent)"
                  fontSize="13"
                  fontWeight="600"
                  letterSpacing="0.12em"
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                >
                  8.3 MS FRAME BUDGET · 120 HZ
                </text>
              </g>

              {/* ── BEAT 05: Both sides wired — live Bezier data circuits across the desk ── */}
              <g data-room-pulse="true">
                <path className="sk-accent-line sk-thick" data-beat="5" data-draw="true" d="M568 306 C590 306 604 275 636 275" />
                <path className="sk-accent-line" data-beat="5" data-draw="true" d="M568 306 C596 306 600 328 636 328" />
                <circle className="sk-dot" data-beat="5" data-pop="true" cx="600" cy="292" r="5" />
                <circle className="sk-dot" data-beat="5" data-pop="true" cx="600" cy="318" r="3.5" />
              </g>

              {/* ── BEAT 06: Back wall resolves into crisp production browser & API sheet ── */}
              <g data-room-site="true">
                <rect
                  x="330"
                  y="115"
                  width="540"
                  height="310"
                  rx="14"
                  fill="var(--paper)"
                  stroke="var(--ink)"
                  strokeWidth="2"
                />
                <path className="sk-line sk-thin" data-beat="6" data-draw="true" d="M330 153 H870" />
                <circle cx="352" cy="134" r="4" fill="var(--accent)" />
                <circle cx="366" cy="134" r="4" fill="var(--line)" />
                <circle cx="380" cy="134" r="4" fill="var(--line)" />
                <rect x="492" y="123" width="216" height="22" rx="11" fill="var(--paper-2)" stroke="var(--line)" strokeWidth="1" />
                <text
                  x="600"
                  y="138"
                  textAnchor="middle"
                  fill="var(--steel)"
                  fontSize="10.5"
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                >
                  muttakinhasib.me
                </text>

                {/* Wordmark + Headline */}
                <text
                  x="364"
                  y="194"
                  fill="var(--ink)"
                  fontSize="17"
                  fontWeight="600"
                  fontFamily="var(--font-sans), sans-serif"
                >
                  hasib<tspan fill="var(--accent)">.</tspan>
                </text>
                <text
                  x="364"
                  y="248"
                  fill="var(--ink)"
                  fontSize="38"
                  fontWeight="600"
                  letterSpacing="-0.03em"
                  fontFamily="var(--font-display), sans-serif"
                >
                  Ships end to end.
                </text>
                <text
                  x="364"
                  y="276"
                  fill="var(--steel)"
                  fontSize="13"
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                >
                  Interactive craft + multi-tenant backends.
                </text>

                {/* Right-side live architecture seal inside browser */}
                <circle className="sk-line sk-thin" data-beat="6" data-draw="true" cx="780" cy="242" r="54" />
                <circle className="sk-accent-line" data-beat="6" data-draw="true" cx="780" cy="242" r="34" />
                <circle className="sk-dot" data-beat="6" data-pop="true" cx="780" cy="242" r="10" />
                <path className="sk-check" data-beat="6" data-draw="true" d="M775.5 242 L778.8 245.5 L785 239" />

                {/* Two production pillar cards */}
                <rect x="364" y="328" width="226" height="68" rx="10" fill="var(--paper-2)" stroke="var(--line)" strokeWidth="1.2" />
                <circle cx="388" cy="362" r="10" fill="var(--accent)" />
                <text x="410" y="357" fill="var(--ink)" fontSize="13" fontWeight="600" fontFamily="var(--font-display), sans-serif">
                  Frontend · 120 fps
                </text>
                <text x="410" y="375" fill="var(--steel)" fontSize="10.5" fontFamily="var(--font-ibm-plex-mono), monospace">
                  React Flow · Konva · Next.js
                </text>

                <rect x="608" y="328" width="226" height="68" rx="10" fill="var(--paper-2)" stroke="var(--line)" strokeWidth="1.2" />
                <circle cx="632" cy="362" r="10" fill="var(--ink)" />
                <text x="654" y="357" fill="var(--ink)" fontSize="13" fontWeight="600" fontFamily="var(--font-display), sans-serif">
                  Backend · 7 K8s svcs
                </text>
                <text x="654" y="375" fill="var(--steel)" fontSize="10.5" fontFamily="var(--font-ibm-plex-mono), monospace">
                  NestJS · Postgres · Redis
                </text>
              </g>
            </g>
          </svg>
        </div>

        {/* Bottom beat caption & live CTA (padded away from floating DiscoveryDock pill) */}
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 border-t border-[var(--line)] pt-4 md:pe-36">
          <div className="min-w-0 max-w-[54ch]">
            <div className="measure tabular-nums text-[var(--accent-deep)]">
              {activeBeat.index}
            </div>
            <h3 className="display-4 mt-0.5 text-[var(--ink)]">{activeBeat.title}</h3>
            <p className="mt-1 text-sm leading-relaxed text-[var(--ink-2)]">{activeBeat.body}</p>
          </div>

          <div
            className={`transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transform-none ${
              isFinalBeat
                ? "translate-y-0 opacity-100"
                : "pointer-events-none translate-y-2 opacity-0"
            }`}
          >
            <PillButton
              href="/start-project"
              variant="primary"
              magnetic={false}
              tabIndex={isFinalBeat ? 0 : -1}
              aria-hidden={!isFinalBeat}
              data-x="Button"
            >
              Start a project
            </PillButton>
          </div>
        </div>
      </div>

      {/* Anchor target for "Skip the room" */}
      <div id="after-engineering-room" className="scroll-mt-[var(--nav-h)]" />
    </section>
  );
}
