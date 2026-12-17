"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { playSound } from "@/lib/sound";

interface DisciplineCard {
  index: string;
  discipline: string;
  project: string;
  company: string;
  metric: string;
  metricSub: string;
  summary: string;
  tags: string[];
  href: string;
  accent: string;
  bars: number[];
}

const DISCIPLINES: DisciplineCard[] = [
  {
    index: "01",
    discipline: "AI products",
    project: "App Builder",
    company: "ImagineArt",
    metric: "100M+ users",
    metricSub: "Platform scale across web and mobile",
    summary: "Turns any node selection on the workflow canvas into a publishable AI app.",
    tags: ["React Flow", "Graph Planner", "TypeScript"],
    href: "/work/app-builder",
    accent: "#7ccf4d",
    bars: [54, 72, 88, 66, 94, 86],
  },
  {
    index: "02",
    discipline: "SaaS platforms",
    project: "Hashmato Cloud POS",
    company: "Singapore",
    metric: "30+ modules",
    metricSub: "Database-per-tenant PostgreSQL architecture",
    summary: "Multi-provider payments, delivery sync, and batched pricing for hospitality operators.",
    tags: ["NestJS", "PostgreSQL", "Kubernetes"],
    href: "/work/hashmato",
    accent: "#e89a3c",
    bars: [62, 78, 70, 92, 84, 96],
  },
  {
    index: "03",
    discipline: "Workflow editors",
    project: "Workflows and Compositor",
    company: "ImagineArt",
    metric: "~20% faster",
    metricSub: "6 zoom-tiered resolution levels at 120 fps",
    summary: "Shared canvas toolbar for 45 node types, Konva multi-layer editing, and smart guides.",
    tags: ["xyflow", "Konva", "Canvas 120fps"],
    href: "/work/generative-fill",
    accent: "#ec5b93",
    bars: [48, 84, 92, 78, 96, 90],
  },
  {
    index: "04",
    discipline: "Backend systems",
    project: "Pricing and Payment Engine",
    company: "Hashmato",
    metric: "1 query / page",
    metricSub: "Replaced N+1 lookups with batched SQL",
    summary: "Stripe, Omise, PayNow QR, HMAC webhooks, BullMQ retries, and atomic Redis Lua queues.",
    tags: ["Node.js", "Redis Lua", "BullMQ"],
    href: "/work/hashmato",
    accent: "#8b6cf6",
    bars: [70, 64, 88, 94, 82, 95],
  },
  {
    index: "05",
    discipline: "Browser IDEs",
    project: "cocoding.ai",
    company: "France",
    metric: "+80% web perf",
    metricSub: "100 Lighthouse SEO and Accessibility",
    summary: "Monaco Editor, multi-tab xterm.js on Kubernetes pods, SSE agent timeline, and 16 locales.",
    tags: ["Monaco", "WebSockets", "ELK.js"],
    href: "/work/cocoding",
    accent: "#4d8bf5",
    bars: [58, 86, 94, 88, 96, 98],
  },
];

interface HeroVariantWireProps {
  activeIndex: number;
  onSelectIndex?: (idx: number) => void;
}

/**
 * Variant 01: Headline-Synced Live Preview + 1 Draggable Bezier Wire.
 * Zero box clutter. One curved wire links the rolling headline to a single tactile preview card.
 */
export function HeroVariantWire({ activeIndex, onSelectIndex }: HeroVariantWireProps) {
  const { prefersReducedMotion, unlockDiscovery } = usePortfolio();
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const startRef = useRef({ px: 0, py: 0, ox: 0, oy: 0 });

  const item = DISCIPLINES[activeIndex % DISCIPLINES.length];

  // Dynamic bezier curve from left anchor (0, 175) to draggable card port (110 + dx, 175 + dy)
  const endX = 112 + dragOffset.x;
  const endY = 175 + dragOffset.y;
  const c1x = 46;
  const c2x = endX - 48;
  const wirePath = `M 6 175 C ${c1x} 175, ${c2x} ${endY}, ${endX} ${endY}`;

  const onPointerDown = (e: React.PointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    startRef.current = {
      px: e.clientX,
      py: e.clientY,
      ox: dragOffset.x,
      oy: dragOffset.y,
    };
    playSound("grab");
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    const dx = Math.max(-36, Math.min(44, startRef.current.ox + (e.clientX - startRef.current.px)));
    const dy = Math.max(-64, Math.min(64, startRef.current.oy + (e.clientY - startRef.current.py)));
    setDragOffset({ x: dx, y: dy });
  };

  const onPointerUp = () => {
    if (!dragging) return;
    setDragging(false);
    setDragOffset({ x: 0, y: 0 });
    unlockDiscovery("loupe");
    playSound("tick");
  };

  return (
    <div className="relative flex min-h-[340px] w-full items-center justify-center lg:min-h-[440px]">
      {/* Single live SVG bezier wire linking headline side to the card */}
      <svg
        aria-hidden="true"
        viewBox="0 0 160 350"
        className="pointer-events-none hidden h-[350px] w-[140px] shrink-0 overflow-visible lg:block"
      >
        <path
          d={wirePath}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.6"
          strokeOpacity="0.75"
        />
        <circle cx="6" cy="175" r="4" fill="var(--accent)" />
        {!prefersReducedMotion && (
          <circle r="3.2" fill="var(--accent)">
            <animateMotion dur="1.8s" repeatCount="indefinite" path={wirePath} />
          </circle>
        )}
      </svg>

      {/* Single Sculptural Morphing Preview Card */}
      <div className="relative w-full max-w-[400px]">
        <div
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          style={{
            transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)`,
            transition: dragging ? "none" : "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
          }}
          className="relative cursor-grab touch-none rounded-[16px] border border-[var(--line)] bg-[var(--paper)] p-5 shadow-[0_2px_6px_rgba(18,18,20,0.05),0_20px_44px_-22px_rgba(18,18,20,0.22)] active:cursor-grabbing"
        >
          {/* Left connection port dot */}
          <span
            aria-hidden="true"
            className="absolute top-1/2 -left-[6px] hidden h-3 w-3 -translate-y-1/2 rounded-full border-2 border-[var(--paper)] bg-[var(--accent)] lg:block"
          />

          {/* Top color hairline */}
          <div className="flex items-center justify-between font-mono text-[10.5px] text-[var(--steel)]">
            <span className="inline-flex items-center gap-2">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: item.accent }}
              />
              <span>
                {item.index} · {item.discipline}
              </span>
            </span>
            <span>{item.company}</span>
          </div>

          {/* Morphing Content */}
          <div key={item.index} className="mt-4 space-y-3">
            <div className="font-display text-2xl font-semibold tracking-tight text-[var(--ink)]">
              {item.project}
            </div>

            <p className="font-sans text-sm leading-relaxed text-[var(--ink-2)]">{item.summary}</p>

            {/* Minimal live telemetry bar strip */}
            <div className="flex items-end justify-between gap-4 rounded-[10px] border border-[var(--line)] bg-[var(--paper-2)]/65 px-3.5 py-3">
              <div>
                <div className="font-display text-xl font-semibold leading-none text-[var(--ink)] tabular-nums">
                  {item.metric}
                </div>
                <div className="mt-1 font-mono text-[10px] text-[var(--steel)]">
                  {item.metricSub}
                </div>
              </div>
              <div className="flex h-8 w-20 shrink-0 items-end gap-1">
                {item.bars.map((pct, i) => (
                  <span
                    key={i}
                    style={{
                      height: `${pct}%`,
                      backgroundColor: item.accent,
                      opacity: 0.45 + i * 0.1,
                    }}
                    className="flex-1 rounded-[2px] transition-[height] duration-300 ease-out"
                  />
                ))}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {item.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-[6px] border border-[var(--line)] bg-[var(--paper)] px-2 py-0.5 font-mono text-[10px] text-[var(--ink-2)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          {/* Card Footer */}
          <div className="mt-4 flex items-center justify-between border-t border-[var(--line)] pt-3.5">
            <Link
              href={item.href}
              onPointerDown={(e) => e.stopPropagation()}
              className="font-display text-xs font-semibold text-[var(--ink)] underline decoration-[var(--line)] underline-offset-4 transition-colors hover:text-[var(--accent)] hover:decoration-[var(--accent)]"
            >
              Open case study ↗
            </Link>

            <span className="font-hand text-sm font-semibold text-[var(--accent)]">
              Drag to pull wire
            </span>
          </div>
        </div>

        {/* Minimal Discipline Step Dots */}
        <div className="mt-3.5 flex items-center justify-center gap-1.5">
          {DISCIPLINES.map((d, idx) => {
            const active = idx === activeIndex % DISCIPLINES.length;
            return (
              <button
                key={d.index}
                type="button"
                aria-label={`Show ${d.discipline}`}
                onClick={() => {
                  onSelectIndex?.(idx);
                  playSound("tick");
                }}
                className={`pressable h-1.5 rounded-full transition-[width,background-color] duration-200 ${
                  active ? "w-6 bg-[var(--accent)]" : "w-1.5 bg-[var(--ink)]/20 hover:bg-[var(--ink)]/45"
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
