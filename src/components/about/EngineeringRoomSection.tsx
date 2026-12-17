"use client";

import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

gsap.registerPlugin(ScrollTrigger);

const ROOM_BEATS = [
  "01/05 Desk & isometric rig.",
  "02/05 Node canvas engine (120 fps).",
  "03/05 Multi-agent & SSE pipeline.",
  "04/05 Database-per-tenant pods.",
  "05/05 Dhaka GMT+6 — live in production.",
] as const;

export function EngineeringRoomSection() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [progress, setProgress] = useState(0);
  const { prefersReducedMotion } = usePortfolio();

  useEffect(() => {
    if (prefersReducedMotion) return;
    const track = trackRef.current;
    if (!track) return;

    const trigger = ScrollTrigger.create({
      trigger: track,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => setProgress(self.progress),
    });

    return () => trigger.kill();
  }, [prefersReducedMotion]);

  const p = prefersReducedMotion ? 1 : progress;
  const beatIdx = Math.min(4, Math.floor(p * 5));
  const showDesk = p >= 0.04;
  const showLeftMonitor = p >= 0.22;
  const showRightMonitor = p >= 0.44;
  const showTelemetry = p >= 0.68;

  return (
    <section
      ref={trackRef}
      data-chapter="The room"
      className={`dot-grid relative border-t border-[var(--line)] ${
        prefersReducedMotion ? "py-20" : "min-h-[260vh]"
      }`}
    >
      <div
        className={`${
          prefersReducedMotion ? "relative" : "sticky top-0 flex h-[100svh] flex-col justify-between"
        } shell py-8 md:py-10`}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-4 pt-[calc(var(--nav-h)-1.5rem)]">
          <div>
            <div className="label text-[var(--accent)]">The room</div>
            <h2 className="display-3 mt-1 text-[var(--ink)]">Where both sides meet.</h2>
          </div>
          <div className="measure text-[var(--steel)]">
            23.810° N, 90.413° E · {String(Math.round(p * 100)).padStart(3, "0")}%
          </div>
        </div>

        {/* Isometric Dual-Monitor Engineering Desk SVG */}
        <div className="my-auto flex items-center justify-center py-4">
          <svg
            viewBox="0 0 1200 720"
            className="h-auto max-h-[62vh] w-full max-w-[920px]"
            aria-label="Isometric engineering workstation diagram"
          >
            {/* Isometric floor grid */}
            <polygon
              points="600,120 1080,360 600,600 120,360"
              fill="var(--paper-2)"
              fillOpacity="0.65"
              stroke="var(--line)"
              strokeWidth="1.5"
            />

            {/* Isometric desk surface */}
            <g
              style={{
                opacity: showDesk ? 1 : 0.25,
                transition: "opacity 400ms var(--ease-lens)",
              }}
            >
              <polygon
                points="600,220 920,380 600,540 280,380"
                fill="var(--paper)"
                stroke="var(--ink)"
                strokeWidth="2"
              />
              <polygon
                points="280,380 600,540 600,564 280,404"
                fill="var(--paper-2)"
                stroke="var(--ink)"
                strokeWidth="1.5"
              />
              <polygon
                points="600,540 920,380 920,404 600,564"
                fill="var(--paper-2)"
                stroke="var(--ink)"
                strokeWidth="1.5"
              />
            </g>

            {/* Left monitor: React Flow Node Graph */}
            <g
              style={{
                opacity: showLeftMonitor ? 1 : 0.12,
                transform: showLeftMonitor ? "translateY(0)" : "translateY(16px)",
                transition: "opacity 450ms var(--ease-lens), transform 450ms var(--ease-lens)",
              }}
            >
              <polygon
                points="350,230 570,120 570,280 350,390"
                fill="#121214"
                stroke="var(--accent)"
                strokeWidth="2"
              />
              {/* Node graph inside left monitor */}
              <line x1="395" y1="290" x2="465" y2="235" stroke="#ff3e3e" strokeWidth="2" />
              <line x1="465" y1="235" x2="525" y2="215" stroke="#f1f1ee" strokeWidth="1.5" />
              <circle cx="395" cy="290" r="10" fill="#ff3e3e" />
              <circle cx="465" cy="235" r="10" fill="#f1f1ee" />
              <circle cx="525" cy="215" r="10" fill="#ff3e3e" />
              <text
                x="375"
                y="348"
                fill="#f1f1ee"
                fontSize="14"
                fontFamily="var(--font-ibm-plex-mono), monospace"
              >
                CANVAS // 120 FPS
              </text>
            </g>

            {/* Right monitor: NestJS / Kubernetes Pod Telemetry */}
            <g
              style={{
                opacity: showRightMonitor ? 1 : 0.12,
                transform: showRightMonitor ? "translateY(0)" : "translateY(16px)",
                transition: "opacity 450ms var(--ease-lens), transform 450ms var(--ease-lens)",
              }}
            >
              <polygon
                points="615,120 845,235 845,395 615,280"
                fill="#121214"
                stroke="var(--ink)"
                strokeWidth="2"
              />
              <rect x="650" y="185" width="75" height="14" rx="3" fill="#ff3e3e" />
              <rect x="650" y="212" width="120" height="10" rx="3" fill="#f1f1ee" opacity="0.7" />
              <rect x="650" y="234" width="95" height="10" rx="3" fill="#f1f1ee" opacity="0.5" />
              <rect x="650" y="256" width="135" height="10" rx="3" fill="#ff3e3e" opacity="0.75" />
              <text
                x="650"
                y="305"
                fill="#f1f1ee"
                fontSize="14"
                fontFamily="var(--font-ibm-plex-mono), monospace"
              >
                K8S // 7 PODS OK
              </text>
            </g>

            {/* Oscilloscope / Frame budget callout */}
            <g
              style={{
                opacity: showTelemetry ? 1 : 0,
                transition: "opacity 450ms var(--ease-lens)",
              }}
            >
              <rect
                x="475"
                y="405"
                width="250"
                height="62"
                rx="8"
                fill="var(--paper)"
                stroke="var(--accent)"
                strokeWidth="1.5"
              />
              <path
                d="M 495 445 L 520 445 L 532 422 L 544 452 L 558 435 L 590 435"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2"
              />
              <text
                x="604"
                y="441"
                fill="var(--ink)"
                fontSize="14"
                fontFamily="var(--font-ibm-plex-mono), monospace"
              >
                8.3 ms · GMT+6
              </text>
            </g>
          </svg>
        </div>

        <div className="flex items-center justify-between border-t border-[var(--line)] pt-4 font-mono text-xs">
          <span className="text-[var(--ink)]">{ROOM_BEATS[beatIdx]}</span>
          <span className="text-[var(--steel)]">0{beatIdx + 1}/05</span>
        </div>
      </div>
    </section>
  );
}
