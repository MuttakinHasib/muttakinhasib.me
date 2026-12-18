"use client";

import React, { useState } from "react";
import { playSound } from "@/lib/sound";
import { RetroTunerArt } from "./KindredArtwork";

interface CreativePreset {
  id: "tuner" | "airwave" | "retro";
  chip: string;
  app: string;
  ace: number;
  band: "red" | "amber" | "green";
  summary: string;
  metrics: {
    label: string;
    value: number | null;
    icon: "eye" | "palette" | "bulb" | "heart" | "shield" | "tag";
  }[];
}

const PRESETS: CreativePreset[] = [
  {
    id: "tuner",
    chip: "TUNER · 80",
    app: "Social media post",
    ace: 80,
    band: "green",
    summary: "Strong center fixation (54% AOI share) with high brand recall.",
    metrics: [
      { label: "Attention", value: 90, icon: "eye" },
      { label: "Branding", value: 92, icon: "palette" },
      { label: "Processing Ease", value: 88, icon: "bulb" },
      { label: "Emotional Engagement", value: 73, icon: "heart" },
      { label: "Persuasion", value: null, icon: "shield" },
      { label: "Additional Metrics", value: 81, icon: "tag" },
    ],
  },
  {
    id: "airwave",
    chip: "AIRWAVE · 58",
    app: "Social media post",
    ace: 58,
    band: "amber",
    summary: "Moderate stopping power; increase headline contrast to lift ACE.",
    metrics: [
      { label: "Attention", value: 60, icon: "eye" },
      { label: "Branding", value: 63, icon: "palette" },
      { label: "Processing Ease", value: 60, icon: "bulb" },
      { label: "Emotional Engagement", value: 49, icon: "heart" },
      { label: "Persuasion", value: null, icon: "shield" },
      { label: "Additional Metrics", value: 54, icon: "tag" },
    ],
  },
  {
    id: "retro",
    chip: "RETRO · 29",
    app: "Social media post",
    ace: 29,
    band: "red",
    summary: "Low visual clarity on dark background; focal subject competes with copy.",
    metrics: [
      { label: "Attention", value: 29, icon: "eye" },
      { label: "Branding", value: 26, icon: "palette" },
      { label: "Processing Ease", value: 32, icon: "bulb" },
      { label: "Emotional Engagement", value: 25, icon: "heart" },
      { label: "Persuasion", value: null, icon: "shield" },
      { label: "Additional Metrics", value: 32, icon: "tag" },
    ],
  },
];

const BAND_HEX = {
  red: "#FDAEB7",
  amber: "#FDDE37",
  green: "#91D292",
} as const;

const DOT_BG: React.CSSProperties = {
  backgroundColor: "#0c0c0f",
  backgroundImage: "radial-gradient(rgba(255,255,255,0.09) 1px, transparent 1px)",
  backgroundSize: "18px 18px",
};

function MetricIcon({
  kind,
}: {
  kind: "eye" | "palette" | "bulb" | "heart" | "shield" | "tag";
}) {
  const props = {
    width: 15,
    height: 15,
    viewBox: "0 0 16 16",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.4,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  switch (kind) {
    case "eye":
      return (
        <svg {...props}>
          <path d="M1.5 8s2.5-4 6.5-4 6.5 4 6.5 4-2.5 4-6.5 4-6.5-4-6.5-4z" />
          <circle cx="8" cy="8" r="1.8" />
        </svg>
      );
    case "palette":
      return (
        <svg {...props}>
          <path d="M8 2a6 6 0 1 0 0 12h1a1.5 1.5 0 0 0 1.2-2.4A1.5 1.5 0 0 1 11.4 9H12a2 2 0 0 0 2-2 5 5 0 0 0-6-5z" />
        </svg>
      );
    case "bulb":
      return (
        <svg {...props}>
          <path d="M6 12h4M6.5 14h3M5.5 9.5C4.5 8.6 4 7.4 4 6a4 4 0 1 1 8 0c0 1.4-.5 2.6-1.5 3.5-.5.5-.8 1-.8 1.5H6.3c0-.5-.3-1-.8-1.5z" />
        </svg>
      );
    case "heart":
      return (
        <svg {...props}>
          <path d="M8 13.5S2.2 10 2.2 5.8A3.2 3.2 0 0 1 8 4a3.2 3.2 0 0 1 5.8 1.8C13.8 10 8 13.5 8 13.5z" />
        </svg>
      );
    case "shield":
      return (
        <svg {...props}>
          <path d="M8 2l5 2v4c0 3.2-2.2 5.2-5 6-2.8-.8-5-2.8-5-6V4l5-2z" />
          <path d="M6 8l1.4 1.4L10.2 6.6" />
        </svg>
      );
    case "tag":
      return (
        <svg {...props}>
          <path d="M2.5 8.5V3.5a1 1 0 0 1 1-1h5l5 5-5.5 5.5-5.5-4.5z" />
          <circle cx="5.8" cy="5.8" r="0.9" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

function ScoreRing({
  value,
  color,
  size = 64,
}: {
  value: number | null;
  color: string;
  size?: number;
}) {
  const r = size / 2 - 5;
  const circ = 2 * Math.PI * r;
  const pct = value === null ? 0 : value / 100;
  return (
    <div
      className="relative flex items-center justify-center"
      style={{ width: size, height: size }}
    >
      {value !== null ? (
        <>
          <svg width={size} height={size} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke="rgba(255,255,255,0.1)"
              strokeWidth="4.5"
            />
            <circle
              cx={size / 2}
              cy={size / 2}
              r={r}
              fill="none"
              stroke={color}
              strokeWidth="4.5"
              strokeLinecap="round"
              strokeDasharray={circ}
              strokeDashoffset={circ * (1 - pct)}
              className="transition-[stroke-dashoffset,stroke] duration-250 ease-out motion-reduce:transition-none"
            />
          </svg>
          <span className="absolute font-mono text-[16px] font-semibold tabular-nums text-[#f4f4f5]">
            {value}
          </span>
        </>
      ) : (
        <span className="font-mono text-[13px] font-medium text-[#a1a1aa]">
          N/A
        </span>
      )}
    </div>
  );
}

export function CreativeAnalyzerPlate({ compact = false }: { compact?: boolean }) {
  const [presetIdx, setPresetIdx] = useState(0);
  const [showReport, setShowReport] = useState(false);

  const preset = PRESETS[presetIdx] ?? PRESETS[0];
  const color = BAND_HEX[preset.band];

  return (
    <div
      style={DOT_BG}
      className={`relative flex w-full items-center justify-center overflow-hidden text-[#f4f4f5] select-none ${
        compact
          ? "h-[370px] p-3.5"
          : "min-h-[520px] p-5 sm:p-8 md:aspect-[16/9]"
      }`}
    >
      {/* Incoming amber Bézier wire from left edge */}
      <svg
        viewBox="0 0 120 120"
        aria-hidden="true"
        className="pointer-events-none absolute top-[34%] left-0 hidden h-28 w-28 lg:block"
      >
        <path
          d="M 0 84 C 48 84, 72 34, 120 34"
          fill="none"
          stroke="#FCB84A"
          strokeWidth="2"
          opacity="0.78"
        />
      </svg>

      <div
        className={`relative z-10 flex w-full flex-col items-center justify-center md:flex-row md:items-center ${
          compact ? "max-w-[600px] gap-3.5" : "max-w-[840px] gap-5 md:gap-8"
        }`}
      >
        {/* Left: Exact Creative Analyzer Node Card */}
        <div
          className={`relative w-full shrink-0 ${
            compact ? "max-w-[232px]" : "max-w-[276px]"
          }`}
        >
          <div className="mb-1.5 flex items-center justify-between px-1 text-[12px] text-[#e4e4e7]">
            <span className="flex items-center gap-1.5 font-medium">
              <span className="font-mono text-[11px] text-[#a1a1aa]">[·]</span>
              Creative Analyzer
            </span>
            <span className="font-mono text-[10px] text-[#a1a1aa]">
              Brainsuite
            </span>
          </div>

          {/* Left amber input port */}
          <span
            aria-hidden="true"
            className="absolute top-[74px] -left-[9px] z-20 hidden size-[18px] items-center justify-center rounded-full border-2 border-[#0c0c0f] bg-[#FCB84A] md:flex"
          >
            <span className="size-1.5 rounded-full bg-[#0c0c0f]" />
          </span>

          <div className="overflow-hidden rounded-[16px] border border-white/12 bg-[#16161a] shadow-[0_24px_60px_rgba(0,0,0,0.6)]">
            <div className="flex flex-col items-center gap-3 px-4 pt-4 pb-3.5">
              <span className="text-[12.5px] font-medium text-[#e4e4e7]">
                ACE Score
              </span>

              <ScoreRing value={preset.ace} color={color} size={compact ? 56 : 72} />

              {/* Exact 3-segment bar with responsive percentage needle */}
              <div className="w-full space-y-1.5">
                <div className="relative h-1.5 w-full rounded-full bg-white/10">
                  <div className="grid h-full w-full grid-cols-3 gap-0.5 overflow-hidden rounded-full">
                    <div style={{ backgroundColor: BAND_HEX.red }} />
                    <div style={{ backgroundColor: BAND_HEX.amber }} />
                    <div style={{ backgroundColor: BAND_HEX.green }} />
                  </div>
                  <span
                    className="absolute inset-y-[-4px] left-0 w-full pointer-events-none transition-transform duration-250 ease-out motion-reduce:transition-none"
                    style={{ transform: `translateX(${preset.ace}%)` }}
                  >
                    <span className="block h-full w-[3px] -translate-x-1/2 rounded-full bg-white shadow" />
                  </span>
                </div>
                <div className="grid grid-cols-3 text-center font-mono text-[9.5px]">
                  <span style={{ color: BAND_HEX.red }}>&lt; 33</span>
                  <span style={{ color: BAND_HEX.amber }}>33 - 66</span>
                  <span style={{ color: BAND_HEX.green }}>&gt; 66</span>
                </div>
              </div>

              {/* View Detailed Report Toggle (width-locked via inline-grid) */}
              <button
                type="button"
                aria-pressed={showReport}
                onClick={() => {
                  playSound("tick");
                  setShowReport((v) => !v);
                }}
                className={`pressable inline-grid cursor-pointer place-items-center rounded-full border px-3 py-1 text-[11px] font-medium ${
                  showReport
                    ? "border-white/30 bg-white/[0.15] text-white"
                    : "border-white/12 bg-white/[0.06] text-[#e4e4e7] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.12]"
                }`}
              >
                <span
                  aria-hidden={showReport}
                  className={`col-start-1 row-start-1 transition-opacity duration-150 ${
                    showReport ? "opacity-0" : "opacity-100"
                  }`}
                >
                  View Detailed Report
                </span>
                <span
                  aria-hidden={!showReport}
                  className={`col-start-1 row-start-1 transition-opacity duration-150 ${
                    showReport ? "opacity-100" : "opacity-0"
                  }`}
                >
                  Show KPI Gauges
                </span>
              </button>

              {/* Thumbnail + Switchable Asset Chips */}
              <div className="flex w-full items-center gap-2 pt-0.5">
                <div className="size-9 shrink-0 overflow-hidden rounded-[6px] border border-white/15">
                  <RetroTunerArt variant={preset.id} className="h-full w-full" />
                </div>
                <div className="grid flex-1 grid-cols-3 gap-1">
                  {PRESETS.map((p, idx) => {
                    const active = idx === presetIdx;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          playSound("tick");
                          setPresetIdx(idx);
                        }}
                        className={`pressable min-h-[24px] cursor-pointer rounded-[7px] border px-1 py-1 font-mono text-[9px] font-medium ${
                          active
                            ? "border-white/30 bg-white/[0.14] text-white"
                            : "border-white/[0.08] bg-white/[0.03] text-[#a1a1aa] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white/[0.08] [@media(hover:hover)_and_(pointer:fine)]:hover:text-white"
                        }`}
                      >
                        {p.chip}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-white/[0.08] bg-[#131317] px-3.5 py-2.5">
              <span className="font-mono text-[10.5px] text-[#a1a1aa]">
                {preset.app}
              </span>
              <button
                type="button"
                onClick={() => {
                  playSound("found");
                  setPresetIdx((i) => (i + 1) % PRESETS.length);
                }}
                className="cursor-pointer rounded-[8px] bg-[#f4f4f5] px-2.5 py-1 text-[11px] font-medium text-[#111111] transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-white active:scale-[0.96] motion-reduce:active:scale-100"
              >
                Rerun Test
              </button>
            </div>
          </div>
        </div>

        {/* Right: 6-Gauge Metrics Panel OR Attention Heatmap Report View */}
        {showReport ? (
          <div className="flex w-full max-w-[464px] flex-col gap-3 rounded-[18px] border border-white/10 bg-[#16161a]/95 p-4 shadow-[0_24px_60px_rgba(0,0,0,0.6)] sm:p-5">
            <div className="flex items-center justify-between">
              <span className="text-[12.5px] font-medium text-[#f4f4f5]">
                Attention Heatmap &amp; AOI
              </span>
              <span
                className="rounded-full px-2 py-0.5 font-mono text-[10px] font-medium text-[#0c0c0f]"
                style={{ backgroundColor: color }}
              >
                ACE {preset.ace}
              </span>
            </div>
            <div className="aspect-[3/2] w-full overflow-hidden rounded-[10px] border border-white/10">
              <RetroTunerArt
                variant={preset.id}
                showHeatmap
                className="h-full w-full"
              />
            </div>
            <p className="text-[12px] leading-[1.45] text-[#a1a1aa]">
              {preset.summary}
            </p>
          </div>
        ) : (
          <div
            className={`grid w-full rounded-[18px] border border-white/10 bg-[#16161a]/95 shadow-[0_24px_60px_rgba(0,0,0,0.6)] ${
              compact
                ? "max-w-[340px] grid-cols-3 gap-2.5 p-3.5"
                : "max-w-[464px] grid-cols-2 gap-4 p-5 sm:grid-cols-4 sm:gap-5 sm:p-6"
            }`}
          >
            {preset.metrics.map((m) => (
              <div
                key={m.label}
                className="flex flex-col items-center justify-between gap-2 text-center"
              >
                <div className="flex flex-col items-center gap-1 text-[#a1a1aa]">
                  <MetricIcon kind={m.icon} />
                  <span
                    className={`leading-[1.2] font-medium text-[#d4d4d8] ${
                      compact ? "min-h-[22px] text-[9.5px]" : "min-h-[28px] text-[11px]"
                    }`}
                  >
                    {m.label}
                  </span>
                </div>
                <ScoreRing value={m.value} color={color} size={compact ? 46 : 60} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
