"use client";

import React from "react";

/**
 * Unified React Flow Full-Stack System Plate rendered inside `.b-img.b-collapse`.
 * Connects all five Senior Full Stack pillars in a calm Swiss drafting schematic
 * (no decorative looping pulses or fake live animations).
 */
export function BuildVariantVisual() {
  return (
    <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[8px] border border-[var(--line)] bg-[var(--paper-2)]/75 p-3">
      {/* Top plate title */}
      <div className="relative z-10 flex items-center justify-between font-mono text-[8.5px] tracking-[0.04em] text-[var(--steel)]">
        <span className="text-[var(--ink)]">REACT FLOW · ARCHITECTURE</span>
        <span>4 TIERS</span>
      </div>

      {/* Unified 4-Node React Flow Architecture DAG */}
      <svg
        viewBox="0 0 280 212"
        className="relative z-10 my-auto h-[78%] w-full overflow-visible"
        aria-hidden="true"
      >
        {/* Bezier edges connecting Frontend -> Backend -> Data -> Cloud */}
        <path
          d="M 118 32 C 142 32, 134 52, 152 52"
          fill="none"
          stroke="var(--ink)"
          strokeOpacity="0.38"
          strokeWidth="1.25"
        />
        <path
          d="M 212 78 C 212 104, 86 94, 86 116"
          fill="none"
          stroke="var(--accent)"
          strokeWidth="1.45"
        />
        <path
          d="M 136 142 C 154 142, 150 166, 162 166"
          fill="none"
          stroke="var(--ink)"
          strokeOpacity="0.38"
          strokeWidth="1.25"
        />
        <path
          d="M 60 54 C 52 84, 52 96, 62 116"
          fill="none"
          stroke="var(--ink)"
          strokeOpacity="0.22"
          strokeDasharray="3 3"
          strokeWidth="1.1"
        />

        {/* Node 1: Frontend / React Flow */}
        <g transform="translate(6, 10)">
          <rect
            width="112"
            height="44"
            rx="6"
            fill="var(--paper)"
            stroke="var(--line)"
            strokeWidth="1"
          />
          <circle cx="112" cy="22" r="3" fill="var(--accent)" />
          <text x="9" y="17" fill="var(--steel)" fontSize="6.8" fontFamily="var(--font-mono)">
            01 FRONTEND · CANVAS
          </text>
          <text
            x="9"
            y="32"
            fill="var(--ink)"
            fontSize="9.8"
            fontWeight="600"
            fontFamily="var(--font-sans)"
          >
            React Flow · 120fps
          </text>
        </g>

        {/* Node 2: Backend / NestJS + SSE */}
        <g transform="translate(152, 26)">
          <rect
            width="122"
            height="52"
            rx="6"
            fill="var(--ink)"
            stroke="var(--line)"
            strokeWidth="1"
          />
          <circle cx="0" cy="26" r="3" fill="var(--paper)" stroke="var(--accent)" strokeWidth="1.2" />
          <circle cx="60" cy="52" r="3" fill="var(--accent)" />
          <text x="10" y="18" fill="var(--accent)" fontSize="6.8" fontFamily="var(--font-mono)">
            02 BACKEND · API
          </text>
          <text
            x="10"
            y="34"
            fill="var(--paper)"
            fontSize="10"
            fontWeight="600"
            fontFamily="var(--font-sans)"
          >
            NestJS · SSE · BullMQ
          </text>
          <text
            x="10"
            y="45"
            fill="var(--paper)"
            fillOpacity="0.68"
            fontSize="6.5"
            fontFamily="var(--font-mono)"
          >
            HMAC · TypeORM
          </text>
        </g>

        {/* Node 3: System / Multi-Tenant Data */}
        <g transform="translate(10, 116)">
          <rect
            width="126"
            height="48"
            rx="6"
            fill="var(--paper)"
            stroke="var(--accent)"
            strokeWidth="1.15"
          />
          <circle cx="76" cy="0" r="3" fill="var(--accent)" />
          <circle cx="126" cy="26" r="3" fill="var(--accent)" />
          <text
            x="9"
            y="18"
            fill="var(--accent-deep)"
            fontSize="6.8"
            fontFamily="var(--font-mono)"
          >
            03 SYSTEM · DATA
          </text>
          <text
            x="9"
            y="33"
            fill="var(--ink)"
            fontSize="9.8"
            fontWeight="600"
            fontFamily="var(--font-sans)"
          >
            Tenant PG · Redis
          </text>
        </g>

        {/* Node 4: Cloud / K8s Delivery */}
        <g transform="translate(162, 144)">
          <rect
            width="112"
            height="46"
            rx="6"
            fill="var(--ink)"
            stroke="var(--line)"
            strokeWidth="1"
          />
          <circle cx="0" cy="22" r="3" fill="var(--accent)" />
          <text
            x="9"
            y="17"
            fill="var(--paper)"
            fillOpacity="0.72"
            fontSize="6.8"
            fontFamily="var(--font-mono)"
          >
            04 CLOUD · K8S
          </text>
          <text
            x="9"
            y="33"
            fill="var(--paper)"
            fontSize="9.8"
            fontWeight="600"
            fontFamily="var(--font-sans)"
          >
            Helm · SOPS · 200
          </text>
        </g>
      </svg>

      {/* Bottom telemetry bar */}
      <div className="relative z-10 flex items-center justify-between border-t border-[var(--line)] pt-2 font-mono text-[8.5px] text-[var(--steel)]">
        <span>30+ MODULES · ELK</span>
        <span className="text-[var(--accent-deep)]">8.3 ms frame</span>
      </div>
    </div>
  );
}
