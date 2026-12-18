"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { DrawSVGPlugin } from "gsap/DrawSVGPlugin";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { KineticHeading } from "@/components/motion/KineticHeading";

gsap.registerPlugin(ScrollTrigger, DrawSVGPlugin);

interface StackLayerSpec {
  index: string;
  title: string;
  slabLabel: string;
  detail: string;
  calloutLines: readonly [string, string];
  y: number;
}

// True 30° isometric stack (RY / RX = 136 / 235 = 0.5787 ≈ tan(30°))
// 92px vertical pitch leaves a wide-open front-left corridor on every plate for razor-clear slab titles
const STACK_LAYERS: readonly StackLayerSpec[] = [
  {
    index: "01",
    title: "Canvas & Interaction",
    slabLabel: "Canvas & UI",
    detail: "React Flow, Konva, HTML Canvas, ELK.js, zoom-tiered LOD, and 120fps pointer physics.",
    calloutLines: ["React Flow · Konva · ELK.js", "6-tier LOD · 120 Hz"],
    y: 44,
  },
  {
    index: "02",
    title: "AI & Streaming",
    slabLabel: "AI & Streaming",
    detail: "Multi-agent RAG pipelines, SSE live timelines, CrewAI, Monaco + xterm.js browser IDEs.",
    calloutLines: ["Multi-Agent RAG · SSE", "Monaco · xterm.js · CrewAI"],
    y: 136,
  },
  {
    index: "03",
    title: "Multi-Tenant Backends",
    slabLabel: "Backends & Data",
    detail: "NestJS, FastAPI, database-per-tenant PostgreSQL, batched overrides, Redis Lua, BullMQ.",
    calloutLines: ["NestJS · FastAPI · Postgres", "Redis Lua · BullMQ · Stripe"],
    y: 228,
  },
  {
    index: "04",
    title: "Cloud & Delivery",
    slabLabel: "Cloud & Delivery",
    detail: "Multi-stage Docker, Kubernetes, Helm, helmfile, SOPS, Traefik, and GitHub Actions.",
    calloutLines: ["Docker · Kubernetes · Helm", "SOPS · Traefik · CI/CD"],
    y: 320,
  },
];

const CX = 415;
const RX = 228;
const RY = 132;
const SLAB_DEPTH = 13;

export function ArchitectureStackSection() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const [activeLayer, setActiveLayer] = useState(0);
  const userPinnedRef = useRef(false);
  const { prefersReducedMotion } = usePortfolio();

  useEffect(() => {
    const track = trackRef.current;
    const svg = svgRef.current;
    if (!track || !svg) return;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return;

      const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
      const tl = gsap.timeline({
        defaults: { ease: "power2.out" },
        scrollTrigger: {
          trigger: track,
          start: isDesktop ? "top top" : "top 78%",
          end: isDesktop ? "bottom bottom" : "center 35%",
          scrub: 0.65,
          onUpdate: (self) => {
            if (userPinnedRef.current) return;
            // Bottom-up architectural build order: 04 (idx 3) -> 03 -> 02 -> 01 (idx 0)
            const p = self.progress;
            const nextIdx = p >= 0.72 ? 0 : p >= 0.48 ? 1 : p >= 0.24 ? 2 : 3;
            setActiveLayer((prev) => (prev === nextIdx ? prev : nextIdx));
          },
        },
      });

      gsap.set(svg.querySelectorAll("[data-st-draw]"), { drawSVG: "0% 0%" });
      gsap.set(svg.querySelectorAll("[data-st-fade]"), { opacity: 0 });

      [3, 2, 1, 0].forEach((layerIdx, step) => {
        const start = step * 0.21;
        tl.to(
          svg.querySelectorAll(`[data-layer="${layerIdx}"][data-st-draw]`),
          {
            drawSVG: "0% 100%",
            duration: 0.22,
            stagger: 0.02,
          },
          start,
        );
        tl.to(
          svg.querySelectorAll(`[data-layer="${layerIdx}"][data-st-fade]`),
          {
            opacity: 1,
            duration: 0.14,
          },
          start + 0.08,
        );
      });

      // Vertical red projection threads + bottom dimension bracket
      tl.to(
        svg.querySelectorAll('[data-layer="meta"][data-st-draw]'),
        {
          drawSVG: "0% 100%",
          duration: 0.16,
          stagger: 0.02,
        },
        0.78,
      );
      tl.to(
        svg.querySelectorAll('[data-layer="meta"][data-st-fade]'),
        {
          opacity: 1,
          duration: 0.12,
        },
        0.86,
      );

      tl.to({}, { duration: 0.01 }, 1);
    }, svg);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  const handleSelectLayer = (idx: number) => {
    userPinnedRef.current = true;
    setActiveLayer(idx);
  };

  return (
    <section
      ref={trackRef}
      data-chapter="The stack"
      aria-label="Four-layer architecture stack"
      className={`relative border-t border-[var(--line)] ${
        prefersReducedMotion ? "py-20 md:py-28" : "py-20 lg:min-h-[190vh] lg:py-0"
      }`}
    >
      <div
        className={`${
          prefersReducedMotion
            ? ""
            : "lg:sticky lg:top-0 lg:flex lg:min-h-[100svh] lg:items-center lg:py-12"
        }`}
      >
        <div className="shell w-full">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Left 4 cols: Editorial title + 4 clean accessible layer selectors */}
            <div className="min-w-0 space-y-6 lg:col-span-4">
              <div>
                <div className="label mb-3 text-[var(--steel)]">The stack</div>
                <KineticHeading
                  as="h2"
                  text="Four layers, one owner."
                  data-x="Heading"
                  data-x-font="true"
                  className="display-2 max-w-[14ch] text-[var(--ink)]"
                />
                <p className="mt-3 max-w-[34ch] text-sm leading-relaxed text-[var(--ink-2)]">
                  Built bottom-up from Kubernetes and PostgreSQL to streaming AI and 120 fps canvas
                  interfaces. Select any layer to focus it.
                </p>
              </div>

              <div className="space-y-2" role="group" aria-label="Architecture stack layers">
                {STACK_LAYERS.map((layer, idx) => {
                  const selected = idx === activeLayer;
                  return (
                    <button
                      key={layer.index}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleSelectLayer(idx)}
                      className={`pressable block w-full cursor-pointer rounded-[10px] border px-4 py-3.5 text-start transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-deep)] ${
                        selected
                          ? "border-[var(--accent)] bg-[var(--paper-2)]"
                          : "border-[var(--line)] bg-transparent hover:border-[var(--ink)]/35"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`font-display text-base font-medium transition-colors ${
                            selected ? "text-[var(--ink)]" : "text-[var(--ink-2)]"
                          }`}
                        >
                          {layer.title}
                        </span>
                        <span
                          className={`measure tabular-nums ${
                            selected ? "text-[var(--accent-deep)]" : "text-[var(--steel)]"
                          }`}
                        >
                          {layer.index}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--steel)]">
                        {layer.detail}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right 8 cols: High-key metic.studio-clarity 30° isometric 4-layer SVG */}
            <div className="flex justify-center lg:col-span-8">
              <svg
                ref={svgRef}
                viewBox="0 0 960 660"
                className="sketch h-auto w-full max-w-[820px] overflow-visible"
                aria-hidden="true"
              >
                {/* Vertical red architectural projection threads connecting left, front, and right corners */}
                <path
                  data-layer="meta"
                  data-st-draw="true"
                  d={`M${CX - RX} ${STACK_LAYERS[0].y + RY + SLAB_DEPTH} V${STACK_LAYERS[3].y + RY}`}
                  fill="none"
                  stroke="var(--accent)"
                  strokeOpacity="0.4"
                  strokeWidth="1"
                />
                <path
                  data-layer="meta"
                  data-st-draw="true"
                  d={`M${CX + RX} ${STACK_LAYERS[0].y + RY + SLAB_DEPTH} V${STACK_LAYERS[3].y + RY}`}
                  fill="none"
                  stroke="var(--accent)"
                  strokeOpacity="0.4"
                  strokeWidth="1"
                />
                <path
                  data-layer="meta"
                  data-st-draw="true"
                  d={`M${CX} ${STACK_LAYERS[0].y + RY * 2 + SLAB_DEPTH} V${STACK_LAYERS[3].y + RY * 2}`}
                  fill="none"
                  stroke="var(--accent)"
                  strokeOpacity="0.4"
                  strokeWidth="1"
                />

                {/* Paint bottom-up (Layer 04 -> Layer 01) so upper plates cleanly overlap rear faces */}
                {[3, 2, 1, 0].map((layerIdx) => {
                  const layer = STACK_LAYERS[layerIdx];
                  const isSelected = activeLayer === layerIdx;
                  const y = layer.y;
                  const cy = y + RY;
                  const bottomY = y + RY * 2;

                  // Front-left edge midpoint anchor shifted neatly inward onto the unobstructed top-face bevel
                  const labelX = CX - RX + 44;
                  const labelY = cy + 6;

                  return (
                    <g
                      key={layer.index}
                      onClick={() => handleSelectLayer(layerIdx)}
                      style={{
                        cursor: "pointer",
                        transform: isSelected ? "translateY(-7px)" : "translateY(0)",
                        transition: prefersReducedMotion
                          ? "none"
                          : "transform 260ms cubic-bezier(0.2, 0, 0, 1)",
                      }}
                    >
                      {/* Left red hairline leader tick + Layer 0X */}
                      <path
                        data-layer={layerIdx}
                        data-st-draw="true"
                        d={`M132 ${cy} H${CX - RX - 14}`}
                        fill="none"
                        stroke="var(--accent)"
                        strokeOpacity={isSelected ? 1 : 0.45}
                        strokeWidth={isSelected ? 1.5 : 1}
                      />
                      <text
                        data-layer={layerIdx}
                        data-st-fade="true"
                        x="122"
                        y={cy + 4}
                        textAnchor="end"
                        fill={isSelected ? "var(--accent)" : "var(--steel)"}
                        fontSize="12"
                        fontWeight={isSelected ? "600" : "500"}
                        fontFamily="var(--font-ibm-plex-mono), monospace"
                      >
                        Layer {layer.index}
                      </text>

                      {/* Left extruded slab edge (clean architectural paper-2 bevel) */}
                      <polygon
                        data-layer={layerIdx}
                        data-st-fade="true"
                        points={`${CX - RX},${cy} ${CX},${bottomY} ${CX},${bottomY + SLAB_DEPTH} ${CX - RX},${cy + SLAB_DEPTH}`}
                        fill={
                          isSelected
                            ? "color-mix(in srgb, var(--accent) 14%, var(--paper-2))"
                            : "var(--paper-2)"
                        }
                        stroke="var(--ink)"
                        strokeOpacity={isSelected ? 0.9 : 0.65}
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />

                      {/* Right extruded slab edge (slightly deeper neutral shading for crisp 3D read) */}
                      <polygon
                        data-layer={layerIdx}
                        data-st-fade="true"
                        points={`${CX},${bottomY} ${CX + RX},${cy} ${CX + RX},${cy + SLAB_DEPTH} ${CX},${bottomY + SLAB_DEPTH}`}
                        fill={
                          isSelected
                            ? "color-mix(in srgb, var(--ink) 12%, var(--paper-2))"
                            : "color-mix(in srgb, var(--ink) 6%, var(--paper-2))"
                        }
                        stroke="var(--ink)"
                        strokeOpacity={isSelected ? 0.9 : 0.65}
                        strokeWidth="1.2"
                        strokeLinejoin="round"
                      />

                      {/* High-key crisp top diamond face (paper ground, subtle tint when active) */}
                      <polygon
                        data-layer={layerIdx}
                        data-st-fade="true"
                        points={`${CX},${y} ${CX + RX},${cy} ${CX},${bottomY} ${CX - RX},${cy}`}
                        fill={
                          isSelected
                            ? "color-mix(in srgb, var(--accent) 4%, var(--paper))"
                            : "var(--paper)"
                        }
                      />

                      {/* Razor-sharp signal-red diamond perimeter outline (DrawSVG target) */}
                      <path
                        data-layer={layerIdx}
                        data-st-draw="true"
                        d={`M${CX} ${y} L${CX + RX} ${cy} L${CX} ${bottomY} L${CX - RX} ${cy} Z`}
                        fill="none"
                        stroke="var(--accent)"
                        strokeOpacity={isSelected ? 1 : 0.68}
                        strokeWidth={isSelected ? 1.9 : 1.25}
                        strokeLinejoin="round"
                      />

                      {/* Front-left 30° isometric-projected bold display title (100% unobstructed on all 4 plates) */}
                      <text
                        data-layer={layerIdx}
                        data-st-fade="true"
                        transform={`matrix(0.866 0.5 -0.866 0.5 ${labelX} ${labelY})`}
                        textAnchor="start"
                        fill={isSelected ? "var(--accent-deep)" : "var(--ink)"}
                        fontSize="23"
                        fontWeight="600"
                        letterSpacing="-0.02em"
                        fontFamily="var(--font-display), sans-serif"
                      >
                        {layer.slabLabel}
                      </text>

                      {/* Right red hairline leader + clean technical callout */}
                      <path
                        data-layer={layerIdx}
                        data-st-draw="true"
                        d={`M${CX + RX + 14} ${cy} H692`}
                        fill="none"
                        stroke="var(--accent)"
                        strokeOpacity={isSelected ? 1 : 0.45}
                        strokeWidth={isSelected ? 1.5 : 1}
                      />
                      <circle
                        data-layer={layerIdx}
                        data-st-fade="true"
                        cx="692"
                        cy={cy}
                        r={isSelected ? 3.5 : 2.2}
                        fill="var(--accent)"
                        fillOpacity={isSelected ? 1 : 0.55}
                      />
                      <text
                        data-layer={layerIdx}
                        data-st-fade="true"
                        x="706"
                        y={cy - 2}
                        fill={isSelected ? "var(--ink)" : "var(--ink-2)"}
                        fontSize="12.5"
                        fontWeight={isSelected ? "600" : "500"}
                        fontFamily="var(--font-ibm-plex-mono), monospace"
                      >
                        {layer.calloutLines[0]}
                      </text>
                      <text
                        data-layer={layerIdx}
                        data-st-fade="true"
                        x="706"
                        y={cy + 16}
                        fill="var(--steel)"
                        fontSize="11.5"
                        fontFamily="var(--font-ibm-plex-mono), monospace"
                      >
                        {layer.calloutLines[1]}
                      </text>
                    </g>
                  );
                })}

                {/* Bottom red/hairline architectural dimension bar matching metic.studio */}
                <path
                  data-layer="meta"
                  data-st-draw="true"
                  d={`M${CX - RX} 622 H${CX + RX}`}
                  fill="none"
                  stroke="var(--line)"
                  strokeWidth="1.2"
                />
                <path
                  data-layer="meta"
                  data-st-draw="true"
                  d={`M${CX - RX} 614 V630 M${CX + RX} 614 V630`}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.4"
                />
                <text
                  data-layer="meta"
                  data-st-fade="true"
                  x={CX}
                  y="646"
                  textAnchor="middle"
                  fill="var(--steel)"
                  fontSize="12"
                  letterSpacing="0.12em"
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                >
                  4 LAYERS · 1 ENGINEER
                </text>
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
