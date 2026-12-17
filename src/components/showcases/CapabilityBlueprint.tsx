"use client";

import React from "react";
import type { CapabilitySlug } from "@/data/capabilities";

/**
 * Clean Swiss architectural schematic per capability.
 * Uses real shipped system names and metrics — zero gray skeleton bars,
 * zero fake terminal costumes, and zero looping status animations.
 */
export function CapabilityBlueprint({ slug }: { slug: CapabilitySlug }) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-[9.25rem] w-full items-center justify-center overflow-hidden rounded-[8px] border border-[var(--line)] bg-[var(--paper)] px-4 py-3"
    >
      {slug === "01-node-canvas" && (
        <svg viewBox="0 0 340 110" className="h-full w-full">
          <path d="M 96 42 C 122 42, 122 30, 146 30" fill="none" stroke="var(--ink)" strokeOpacity="0.35" strokeWidth="1.2" />
          <path d="M 226 30 C 246 30, 240 72, 258 72" fill="none" stroke="var(--accent)" strokeWidth="1.4" />
          <path d="M 96 48 C 142 82, 200 72, 258 72" fill="none" stroke="var(--ink)" strokeOpacity="0.22" strokeDasharray="3 3" strokeWidth="1.1" />
          <g transform="translate(8, 22)">
            <rect width="88" height="38" rx="6" fill="var(--paper-2)" stroke="var(--line)" />
            <circle cx="88" cy="20" r="2.8" fill="var(--accent)" />
            <text x="10" y="16" fill="var(--steel)" fontSize="7" fontFamily="var(--font-mono)">INPUT</text>
            <text x="10" y="30" fill="var(--ink)" fontSize="9.5" fontWeight="600" fontFamily="var(--font-sans)">Selection</text>
          </g>
          <g transform="translate(146, 10)">
            <rect width="80" height="40" rx="6" fill="#121214" />
            <circle cx="0" cy="20" r="2.8" fill="#f4f4f2" stroke="#ff3e3e" strokeWidth="1.2" />
            <circle cx="80" cy="20" r="2.8" fill="#ff3e3e" />
            <text x="10" y="16" fill="#ff6b6b" fontSize="7" fontFamily="var(--font-mono)">ELK · LOD</text>
            <text x="10" y="30" fill="#f4f4f2" fontSize="9.5" fontWeight="600" fontFamily="var(--font-sans)">120 fps</text>
          </g>
          <g transform="translate(258, 52)">
            <rect width="74" height="40" rx="6" fill="var(--paper)" stroke="var(--accent)" />
            <circle cx="0" cy="20" r="2.8" fill="var(--accent)" />
            <text x="9" y="16" fill="var(--accent-deep)" fontSize="7" fontFamily="var(--font-mono)">BUILD</text>
            <text x="9" y="30" fill="var(--ink)" fontSize="9.5" fontWeight="600" fontFamily="var(--font-sans)">App Flow</text>
          </g>
        </svg>
      )}

      {slug === "02-ai-products" && (
        <svg viewBox="0 0 340 110" className="h-full w-full">
          {["01 Retrieve", "02 Plan", "03 Draft", "04 Audit"].map((label, i) => {
            const x = 6 + i * 84;
            const active = i === 2;
            return (
              <g key={label} transform={`translate(${x}, 28)`}>
                {i < 3 && (
                  <line
                    x1="74"
                    y1="24"
                    x2="84"
                    y2="24"
                    stroke={active ? "var(--accent)" : "var(--line)"}
                    strokeWidth="1.3"
                  />
                )}
                <rect
                  width="74"
                  height="48"
                  rx="6"
                  fill={active ? "#121214" : "var(--paper-2)"}
                  stroke={active ? "#ff3e3e" : "var(--line)"}
                />
                <text x="8" y="18" fill={active ? "#ff6b6b" : "var(--steel)"} fontSize="7" fontFamily="var(--font-mono)">
                  {label.slice(0, 2)} SSE
                </text>
                <text x="8" y="34" fill={active ? "#f4f4f2" : "var(--ink)"} fontSize="9.5" fontWeight="600" fontFamily="var(--font-sans)">
                  {label.slice(3)}
                </text>
              </g>
            );
          })}
          <text x="6" y="96" fill="var(--steel)" fontSize="7.5" fontFamily="var(--font-mono)">
            6-STAGE RAG · 23 TASK NODES · STREAMING TIMELINE
          </text>
        </svg>
      )}

      {slug === "03-full-stack" && (
        <svg viewBox="0 0 340 110" className="h-full w-full">
          {/* App Router + Locale Matrix (real labels, zero gray skeleton bars) */}
          <rect x="8" y="10" width="204" height="90" rx="7" fill="var(--paper-2)" stroke="var(--line)" />
          <text x="18" y="28" fill="var(--steel)" fontSize="7" fontFamily="var(--font-mono)">APP ROUTER · NEXT-INTL</text>
          <text x="18" y="48" fill="var(--ink)" fontSize="13" fontWeight="600" fontFamily="var(--font-display)">Next.js · TypeScript</text>
          {["en", "fr", "de", "ja", "es", "+11"].map((loc, idx) => (
            <g key={loc} transform={`translate(${18 + idx * 30}, 64)`}>
              <rect width="25" height="20" rx="4" fill={idx === 0 ? "#121214" : "var(--paper)"} stroke="var(--line)" />
              <text x="12.5" y="13" textAnchor="middle" fill={idx === 0 ? "#f4f4f2" : "var(--ink)"} fontSize="7.5" fontFamily="var(--font-mono)">
                {loc}
              </text>
            </g>
          ))}
          <g transform="translate(224, 10)">
            <rect width="108" height="40" rx="6" fill="#121214" />
            <text x="10" y="17" fill="#ff6b6b" fontSize="7" fontFamily="var(--font-mono)">WEB PERF</text>
            <text x="10" y="32" fill="#f4f4f2" fontSize="11" fontWeight="600" fontFamily="var(--font-mono)">+80% gain</text>
          </g>
          <g transform="translate(224, 60)">
            <rect width="108" height="40" rx="6" fill="var(--paper-2)" stroke="var(--line)" />
            <text x="10" y="17" fill="var(--steel)" fontSize="7" fontFamily="var(--font-mono)">LOCALES</text>
            <text x="10" y="32" fill="var(--ink)" fontSize="10.5" fontWeight="600" fontFamily="var(--font-mono)">16 langs</text>
          </g>
        </svg>
      )}

      {slug === "04-multi-tenant" && (
        <svg viewBox="0 0 340 110" className="h-full w-full">
          <path d="M 102 55 H 148 M 148 22 V 88 M 148 22 H 196 M 148 55 H 196 M 148 88 H 196" fill="none" stroke="var(--accent)" strokeWidth="1.2" />
          <g transform="translate(8, 32)">
            <rect width="94" height="46" rx="6" fill="#121214" />
            <text x="10" y="18" fill="#ff6b6b" fontSize="7" fontFamily="var(--font-mono)">NESTJS</text>
            <text x="10" y="34" fill="#f4f4f2" fontSize="9.5" fontWeight="600" fontFamily="var(--font-sans)">Tenant Guard</text>
          </g>
          {["pg_tenant_sg", "pg_tenant_uk", "pg_tenant_th"].map((db, i) => (
            <g key={db} transform={`translate(196, ${8 + i * 33})`}>
              <rect width="136" height="26" rx="5" fill="var(--paper-2)" stroke={i === 0 ? "var(--accent)" : "var(--line)"} />
              <circle cx="12" cy="13" r="3" fill={i === 0 ? "var(--accent)" : "var(--steel)"} />
              <text x="22" y="16" fill="var(--ink)" fontSize="8.5" fontFamily="var(--font-mono)">{db}</text>
            </g>
          ))}
        </svg>
      )}

      {slug === "05-payments" && (
        <svg viewBox="0 0 340 110" className="h-full w-full">
          <path d="M 98 55 H 136 M 220 55 H 254" fill="none" stroke="var(--accent)" strokeWidth="1.35" />
          <g transform="translate(8, 12)">
            {["Stripe", "PayNow", "Omise"].map((p, i) => (
              <g key={p} transform={`translate(0, ${i * 30})`}>
                <rect width="90" height="24" rx="5" fill="var(--paper-2)" stroke="var(--line)" />
                <text x="10" y="15" fill="var(--ink)" fontSize="8.5" fontFamily="var(--font-mono)">{p}</text>
              </g>
            ))}
          </g>
          <g transform="translate(136, 30)">
            <rect width="84" height="50" rx="6" fill="#121214" stroke="#ff3e3e" />
            <text x="10" y="20" fill="#ff6b6b" fontSize="7" fontFamily="var(--font-mono)">HMAC-256</text>
            <text x="10" y="36" fill="#f4f4f2" fontSize="9.5" fontWeight="600" fontFamily="var(--font-sans)">BullMQ</text>
          </g>
          <g transform="translate(254, 30)">
            <rect width="78" height="50" rx="6" fill="var(--paper-2)" stroke="var(--line)" />
            <text x="10" y="20" fill="var(--steel)" fontSize="7" fontFamily="var(--font-mono)">LEDGER</text>
            <text x="10" y="36" fill="var(--ink)" fontSize="9.5" fontWeight="600" fontFamily="var(--font-sans)">Settled</text>
          </g>
        </svg>
      )}

      {slug === "06-realtime-ides" && (
        <svg viewBox="0 0 340 110" className="h-full w-full">
          {/* Clean 3-surface IDE architecture diagram (zero skeleton bars, zero fake $ terminal) */}
          <path d="M 104 38 H 126 M 214 38 H 236" fill="none" stroke="var(--accent)" strokeWidth="1.25" />
          <g transform="translate(8, 12)">
            <rect width="96" height="54" rx="6" fill="#121214" />
            <text x="10" y="21" fill="#ff6b6b" fontSize="7" fontFamily="var(--font-mono)">EDITOR</text>
            <text x="10" y="37" fill="#f4f4f2" fontSize="10" fontWeight="600" fontFamily="var(--font-sans)">Monaco AST</text>
            <text x="10" y="49" fill="#9c9ca6" fontSize="6.8" fontFamily="var(--font-mono)">SSE diffs</text>
          </g>
          <g transform="translate(126, 12)">
            <rect width="88" height="54" rx="6" fill="var(--paper-2)" stroke="var(--line)" />
            <text x="10" y="21" fill="var(--accent-deep)" fontSize="7" fontFamily="var(--font-mono)">SCHEMA</text>
            <text x="10" y="37" fill="var(--ink)" fontSize="10" fontWeight="600" fontFamily="var(--font-sans)">ELK.js ER</text>
            <text x="10" y="49" fill="var(--steel)" fontSize="6.8" fontFamily="var(--font-mono)">auto-layout</text>
          </g>
          <g transform="translate(236, 12)">
            <rect width="96" height="54" rx="6" fill="var(--paper-2)" stroke="var(--accent)" />
            <text x="10" y="21" fill="var(--steel)" fontSize="7" fontFamily="var(--font-mono)">RUNTIME</text>
            <text x="10" y="37" fill="var(--ink)" fontSize="10" fontWeight="600" fontFamily="var(--font-sans)">xterm.js</text>
            <text x="10" y="49" fill="var(--steel)" fontSize="6.8" fontFamily="var(--font-mono)">K8s pod WS</text>
          </g>
          <text x="8" y="92" fill="var(--steel)" fontSize="7.5" fontFamily="var(--font-mono)">
            4 WS CHANNELS · TOKEN REFRESH · TAB-FOCUS RECOVERY
          </text>
        </svg>
      )}

      {slug === "07-cloud-leadership" && (
        <svg viewBox="0 0 340 110" className="h-full w-full">
          <rect x="8" y="10" width="324" height="56" rx="8" fill="var(--paper-2)" stroke="var(--line)" strokeDasharray="3 3" />
          <text x="18" y="25" fill="var(--steel)" fontSize="7.5" fontFamily="var(--font-mono)">KUBERNETES · HELMFILE · SOPS · TRAEFIK</text>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <g key={i} transform={`translate(${18 + i * 44}, 34)`}>
              <rect width="36" height="22" rx="4" fill={i === 3 ? "#121214" : "var(--paper)"} stroke={i === 3 ? "#ff3e3e" : "var(--line)"} />
              <circle cx="8" cy="11" r="2.2" fill="var(--accent)" />
              <text x="14" y="14" fill={i === 3 ? "#f4f4f2" : "var(--ink)"} fontSize="7.5" fontFamily="var(--font-mono)">s{i + 1}</text>
            </g>
          ))}
          <text x="10" y="92" fill="var(--ink)" fontSize="8" fontFamily="var(--font-mono)">
            7 NestJS microservices · 7 engineers mentored across 5 products
          </text>
        </svg>
      )}

      {slug === "08-mobile-apps" && (
        <svg viewBox="0 0 340 110" className="h-full w-full">
          {/* Clean architectural mobile bridge diagram (no gray skeleton blocks) */}
          <g transform="translate(8, 12)">
            <rect width="94" height="86" rx="10" fill="#121214" stroke="#2a2a30" strokeWidth="1.2" />
            <text x="12" y="24" fill="#ff6b6b" fontSize="7" fontFamily="var(--font-mono)">IOS · ANDROID</text>
            <text x="12" y="42" fill="#f4f4f2" fontSize="10.5" fontWeight="600" fontFamily="var(--font-sans)">Expo Router</text>
            <text x="12" y="57" fill="#c8c8ce" fontSize="8" fontFamily="var(--font-mono)">Reanimated</text>
            <text x="12" y="71" fill="#9c9ca6" fontSize="7.5" fontFamily="var(--font-mono)">120Hz gestures</text>
          </g>
          <path d="M 102 36 H 136 M 102 74 H 136" fill="none" stroke="var(--accent)" strokeWidth="1.3" />
          <g transform="translate(136, 14)">
            <rect width="196" height="36" rx="6" fill="var(--paper-2)" stroke="var(--accent)" />
            <text x="10" y="15" fill="var(--accent-deep)" fontSize="7" fontFamily="var(--font-mono)">NITRO MODULES · JSI</text>
            <text x="10" y="29" fill="var(--ink)" fontSize="9.5" fontWeight="600" fontFamily="var(--font-sans)">Zero-serialization native bridge</text>
          </g>
          <g transform="translate(136, 60)">
            <rect width="196" height="36" rx="6" fill="var(--paper-2)" stroke="var(--line)" />
            <text x="10" y="15" fill="var(--steel)" fontSize="7" fontFamily="var(--font-mono)">PUBLISHED PACKAGE</text>
            <text x="10" y="29" fill="var(--ink)" fontSize="9.5" fontWeight="600" fontFamily="var(--font-mono)">@igot.ai/react-native</text>
          </g>
        </svg>
      )}
    </div>
  );
}
