"use client";

import React, { useId, useState } from "react";
import { HandNudge } from "@/components/ui/HandNudge";
import { CheckIcon, PlusIcon } from "@/components/ui/Icons";
import { playSound } from "@/lib/sound";

type PaymentAdapter = "Stripe" | "Omise" | "PayNow QR" | "In-house";
type DeliveryPartner = "Deliveroo" | "Grab" | "Delivery Hero";

function wire(x1: number, y1: number, x2: number, y2: number) {
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

export function HashmatoShowcase({ mode = "compact" }: { mode?: "compact" | "expanded" }) {
  const gridId = useId();
  const [tenant, setTenant] = useState<"A" | "B">("B");
  const [payment, setPayment] = useState<PaymentAdapter>("PayNow QR");
  const [delivery, setDelivery] = useState<DeliveryPartner>("Grab");
  const [queueNo, setQueueNo] = useState(17);
  const [batched, setBatched] = useState(true);
  const [webhookPulsed, setWebhookPulsed] = useState(false);

  const selectTenant = (t: "A" | "B") => {
    setTenant(t);
    setPayment(t === "A" ? "Stripe" : "PayNow QR");
    setDelivery(t === "A" ? "Deliveroo" : "Grab");
    playSound("tick");
  };

  const paymentsList: PaymentAdapter[] = ["Stripe", "Omise", "PayNow QR", "In-house"];
  const deliveryList: DeliveryPartner[] = ["Deliveroo", "Grab", "Delivery Hero"];
  const zigzag = Array.from({ length: 18 }, (_, i) => {
    const step = i + 1;
    return `L ${204 - step * 8.5} ${step % 2 === 1 ? 626 : 618}`;
  }).join(" ");

  const activeColor = "#e69f28";

  return (
    <div
      data-no-lens="true"
      className="relative flex h-full w-full min-w-0 flex-col justify-between gap-2.5 overflow-hidden rounded-[12px] border border-[var(--line)] bg-[var(--paper)] p-3 text-[var(--ink)] select-none"
    >
      <HandNudge label="Try the toggles" arrow="right" className="top-[9px] right-[250px] !hidden lg:!flex" />

      {/* Top interactive strip */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] text-[var(--steel)]">
          Click tenants, providers, or receipt to inspect routing
        </span>
        <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10px]">
          <button
            type="button"
            aria-pressed={batched}
            onClick={() => {
              setBatched((v) => !v);
              playSound("burst");
            }}
            className={`pressable cursor-pointer rounded-full border px-2.5 py-0.5 ${
              batched
                ? "border-[var(--accent-fill)] bg-[var(--accent-fill)] text-white [@media(hover:hover)_and_(pointer:fine)]:hover:opacity-90"
                : "border-[var(--line)] text-[var(--steel)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/45 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--ink)]"
            }`}
          >
            {batched ? "1 query/page" : "N+1 (24 queries)"}
          </button>
          <button
            type="button"
            onClick={() => {
              setWebhookPulsed(true);
              setQueueNo((q) => q + 1);
              playSound("found");
            }}
            className="pressable inline-flex cursor-pointer items-center gap-1 rounded-full border border-[var(--line)] bg-[var(--paper-2)] px-2.5 py-0.5 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent-deep)]"
          >
            {webhookPulsed ? (
              <>
                <span>HMAC Verified</span>
                <CheckIcon size={10} />
              </>
            ) : (
              <>
                <PlusIcon size={10} />
                <span>Issue Order</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* True Architectural SVG Schematic matching Screenshot 4 */}
      <svg
        viewBox="0 0 1160 660"
        className="h-auto w-full"
        aria-label="Hashmato multi-tenant cloud POS architecture"
      >
        <defs>
          <pattern id={gridId} width="38" height="38" patternUnits="userSpaceOnUse">
            <path d="M 38 0 H 0 V 38" fill="none" stroke="var(--line)" strokeWidth="0.7" />
          </pattern>
        </defs>
        <rect width="1160" height="660" fill={`url(#${gridId})`} />

        {/* Wires: Tenants -> Services */}
        <path
          d={wire(215, 112, 310, 142)}
          fill="none"
          stroke={tenant === "A" ? activeColor : "var(--ink)"}
          strokeWidth={tenant === "A" ? 2.6 : 1.3}
          opacity={tenant === "A" ? 1 : 0.45}
        />
        <path
          d={wire(215, 224, 310, 142)}
          fill="none"
          stroke={tenant === "B" ? activeColor : "var(--ink)"}
          strokeWidth={tenant === "B" ? 2.6 : 1.3}
          opacity={tenant === "B" ? 1 : 0.45}
        />
        <path
          d={wire(215, 224, 310, 424)}
          fill="none"
          stroke="var(--ink)"
          strokeWidth="1.2"
          opacity="0.45"
        />

        {/* Wires: Services -> Interfaces */}
        <path d={wire(540, 142, 640, 142)} fill="none" stroke={activeColor} strokeWidth="2.6" />
        <path d={wire(540, 236, 640, 342)} fill="none" stroke="var(--ink)" strokeWidth="1.3" opacity="0.5" />

        {/* Wires: PaymentProvider -> Providers */}
        {paymentsList.map((p, idx) => {
          const active = payment === p;
          return (
            <path
              key={p}
              d={wire(830, 142, 920, 64 + idx * 50)}
              fill="none"
              stroke={active ? activeColor : "var(--ink)"}
              strokeWidth={active ? 2.6 : 1.2}
              opacity={active ? 1 : 0.45}
            />
          );
        })}

        {/* Wires: DeliveryPartner -> Delivery APIs */}
        {deliveryList.map((d, idx) => {
          const active = delivery === d;
          return (
            <path
              key={d}
              d={wire(830, 342, 920, 294 + idx * 50)}
              fill="none"
              stroke={active ? activeColor : "var(--ink)"}
              strokeWidth={active ? 2.4 : 1.2}
              opacity={active ? 1 : 0.45}
            />
          );
        })}

        {/* Vertical wires: Cluster -> Shared Layer -> DB Cylinders */}
        <line x1="425" y1="490" x2="425" y2="524" stroke="var(--ink)" strokeWidth="1.4" opacity="0.55" />
        <line x1="355" y1="572" x2="355" y2="602" stroke={tenant === "A" ? activeColor : "var(--ink)"} strokeWidth={tenant === "A" ? 2.5 : 1.2} opacity={tenant === "A" ? 1 : 0.45} />
        <line x1="490" y1="572" x2="490" y2="602" stroke={tenant === "B" ? activeColor : "var(--ink)"} strokeWidth={tenant === "B" ? 2.5 : 1.2} opacity={tenant === "B" ? 1 : 0.45} />
        <line x1="625" y1="572" x2="625" y2="602" stroke="var(--ink)" strokeWidth="1.2" opacity="0.45" />
        <line x1="780" y1="572" x2="780" y2="602" stroke={webhookPulsed ? "var(--accent)" : "var(--ink)"} strokeWidth={webhookPulsed ? 2.4 : 1.2} opacity={webhookPulsed ? 1 : 0.45} />

        {/* Dashed Webhook Return Loop */}
        <path
          d="M 1095 236 C 1135 236, 1142 430, 1065 456 C 975 488, 675 478, 585 430"
          fill="none"
          stroke={webhookPulsed ? "var(--accent)" : "var(--ink)"}
          strokeWidth={webhookPulsed ? 2 : 1.2}
          strokeDasharray="5 5"
          opacity={webhookPulsed ? 1 : 0.65}
        />
        <path d="M 592 422 L 583 430 L 595 434" fill="none" stroke="var(--ink)" />
        <text x="740" y="492" fontSize="11" fontFamily="var(--font-ibm-plex-mono), monospace" fill="var(--ink)">
          HMAC-verified webhooks, BullMQ retries
        </text>

        {/* Clickable Tenant A & Tenant B */}
        {(
          [
            { id: "A" as const, name: "Café", y: 78 },
            { id: "B" as const, name: "Retail", y: 190 },
          ] as const
        ).map((t) => {
          const active = tenant === t.id;
          return (
            <g
              key={t.id}
              onClick={() => selectTenant(t.id)}
              role="button"
              tabIndex={0}
              aria-pressed={active}
              aria-label={`Select tenant ${t.id}, ${t.name}`}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  selectTenant(t.id);
                }
              }}
              style={{ cursor: "pointer" }}
            >
              <rect
                x="45"
                y={t.y}
                width="170"
                height="68"
                rx="6"
                fill="var(--paper)"
                stroke={active ? activeColor : "var(--ink)"}
                strokeWidth={active ? 2.2 : 1.2}
              />
              <text x="60" y={t.y + 24} fontSize="10" fontFamily="var(--font-ibm-plex-mono), monospace" fill="var(--steel)">
                tenant {t.id}
              </text>
              <text x="60" y={t.y + 48} fontSize="16" fontWeight="600" fill="var(--ink)">
                {t.name}
              </text>
              <circle cx="215" cy={t.y + 34} r="5" fill={active ? activeColor : "var(--paper)"} stroke="var(--ink)" strokeWidth="1.5" />
            </g>
          );
        })}

        <rect x="45" y="274" width="114" height="22" rx="4" fill={activeColor} />
        <text x="102" y="289" textAnchor="middle" fontSize="10" fontFamily="var(--font-ibm-plex-mono), monospace" fill="#121214">
          tenant {tenant} route
        </text>

        {/* Serrated POS Order Ticket Receipt */}
        <g
          role="button"
          tabIndex={0}
          aria-label={`Increment POS order ticket queue number (currently ${queueNo})`}
          onClick={() => {
            setQueueNo((q) => q + 1);
            playSound("tick");
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setQueueNo((q) => q + 1);
              playSound("tick");
            }
          }}
          style={{ cursor: "pointer" }}
        >
          <path d={`M 52 340 H 204 V 618 ${zigzag} Z`} fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.25" />
          <text x="68" y="368" fontSize="10" fontFamily="var(--font-ibm-plex-mono), monospace" fill="var(--steel)">
            order ticket
          </text>
          <text x="68" y="396" fontSize="20" fontWeight="700" fill="var(--ink)">
            A-0{142 + (queueNo - 17)}
          </text>
          <line x1="68" y1="412" x2="188" y2="412" stroke="var(--ink)" strokeDasharray="2 3" />
          <text x="68" y="436" fontSize="11.5" fill="var(--ink)">Latte ×2</text>
          <text x="188" y="436" textAnchor="end" fontSize="11.5" fill="var(--ink)">8.40</text>
          <text x="68" y="460" fontSize="11.5" fill="var(--ink)">Bagel combo</text>
          <text x="188" y="460" textAnchor="end" fontSize="11.5" fill="var(--ink)">6.90</text>
          <text x="68" y="484" fontSize="11.5" fill="var(--accent)">Refund, 1 item</text>
          <text x="188" y="484" textAnchor="end" fontSize="11.5" fill="var(--accent)">−3.20</text>
          <line x1="68" y1="502" x2="188" y2="502" stroke="var(--ink)" strokeDasharray="2 3" />
          <text x="68" y="526" fontSize="11.5" fill="var(--ink)">Paid from wallet</text>
          <text x="68" y="548" fontSize="11" fill="var(--steel)">Auto-recharge on</text>
          <text x="68" y="584" fontSize="10" fontFamily="var(--font-ibm-plex-mono), monospace" fill="var(--steel)">
            queue no. {queueNo}
          </text>
        </g>

        {/* Dashed Kubernetes, NestJS Services Container */}
        <rect
          x="280"
          y="66"
          width="290"
          height="424"
          rx="10"
          fill="var(--paper-2)"
          fillOpacity="0.55"
          stroke="var(--ink)"
          strokeDasharray="6 5"
        />
        <text x="298" y="92" fontSize="10.5" fontFamily="var(--font-ibm-plex-mono), monospace" fill="var(--steel)">
          kubernetes, nestjs services
        </text>
        {["Payments", "Delivery", "Pricing", "Ordering"].map((svc, idx) => (
          <g key={svc} transform={`translate(310, ${108 + idx * 94})`}>
            <rect width="230" height="68" rx="6" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.2" />
            <text x="16" y="24" fontSize="9.5" fontFamily="var(--font-ibm-plex-mono), monospace" fill="var(--steel)">
              nestjs
            </text>
            <text x="16" y="48" fontSize="15" fontWeight="600" fill="var(--ink)">
              {svc}
            </text>
            <circle cx="0" cy="34" r="4.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" />
            {idx < 2 && (
              <circle cx="230" cy="34" r="4.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" />
            )}
          </g>
        ))}

        {/* Interfaces */}
        <g transform="translate(640, 110)">
          <rect width="190" height="64" rx="6" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.25" />
          <text x="14" y="22" fontSize="9.5" fontFamily="var(--font-ibm-plex-mono), monospace" fill="var(--steel)">
            interface
          </text>
          <text x="14" y="44" fontSize="14" fontWeight="600" fill="var(--ink)">
            PaymentProvider
          </text>
          <circle cx="0" cy="32" r="4.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" />
          <circle cx="190" cy="32" r="4.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" />
        </g>

        <g transform="translate(640, 310)">
          <rect width="190" height="64" rx="6" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.25" />
          <text x="14" y="22" fontSize="9.5" fontFamily="var(--font-ibm-plex-mono), monospace" fill="var(--steel)">
            interface
          </text>
          <text x="14" y="44" fontSize="14" fontWeight="600" fill="var(--ink)">
            DeliveryPartner
          </text>
          <circle cx="0" cy="32" r="4.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" />
          <circle cx="190" cy="32" r="4.5" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.5" />
        </g>

        {/* Clickable Payment Adapter Pills */}
        {paymentsList.map((p, idx) => {
          const active = payment === p;
          const y = 46 + idx * 50;
          return (
            <g
              key={p}
              role="button"
              tabIndex={0}
              aria-pressed={active}
              aria-label={`Select ${p} payment adapter`}
              onClick={() => {
                setPayment(p);
                playSound("tick");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setPayment(p);
                  playSound("tick");
                }
              }}
              style={{ cursor: "pointer" }}
            >
              <rect
                x="920"
                y={y}
                width="175"
                height="36"
                rx="5"
                fill={active ? activeColor : "var(--paper)"}
                stroke="var(--ink)"
                strokeWidth="1.2"
              />
              <text x="936" y={y + 23} fontSize="13" fontWeight="500" fill={active ? "#121214" : "var(--ink)"}>
                {p}
              </text>
              <circle cx="920" cy={y + 18} r="4.5" fill={active ? activeColor : "var(--paper)"} stroke="var(--ink)" strokeWidth="1.5" />
            </g>
          );
        })}

        {/* Clickable Delivery Pills */}
        {deliveryList.map((d, idx) => {
          const active = delivery === d;
          const y = 276 + idx * 50;
          return (
            <g
              key={d}
              role="button"
              tabIndex={0}
              aria-pressed={active}
              aria-label={`Select ${d} delivery partner`}
              onClick={() => {
                setDelivery(d);
                playSound("tick");
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setDelivery(d);
                  playSound("tick");
                }
              }}
              style={{ cursor: "pointer" }}
            >
              <rect
                x="920"
                y={y}
                width="175"
                height="36"
                rx="5"
                fill={active ? activeColor : "var(--paper)"}
                stroke="var(--ink)"
                strokeWidth="1.2"
              />
              <text x="936" y={y + 23} fontSize="13" fontWeight="500" fill={active ? "#121214" : "var(--ink)"}>
                {d}
              </text>
              <circle cx="920" cy={y + 18} r="4.5" fill={active ? activeColor : "var(--paper)"} stroke="var(--ink)" strokeWidth="1.5" />
            </g>
          );
        })}

        {/* Shared Data-Access Layer Bar */}
        <rect x="280" y="524" width="585" height="48" rx="6" fill="var(--ink)" />
        <text x="300" y="553" fontSize="13.5" fontWeight="600" fill="var(--paper)">
          Shared data-access layer
        </text>
        <text x="845" y="553" textAnchor="end" fontSize="10.5" fontFamily="var(--font-ibm-plex-mono), monospace" fill="var(--paper)" opacity="0.72">
          30+ domain modules · {batched ? "1 query/page" : "N+1"}
        </text>

        {/* Isometric SVG DB Cylinders */}
        {[
          { x: 295, label: "tenant_a", active: tenant === "A" },
          { x: 430, label: "tenant_b", active: tenant === "B" },
          { x: 565, label: "tenant_n", active: false },
          { x: 710, label: "redis", active: webhookPulsed, w: 140 },
        ].map((cyl) => {
          const w = cyl.w ?? 120;
          const rx = w / 2;
          return (
            <g key={cyl.label}>
              <path
                d={`M ${cyl.x} 604 V 642 A ${rx} 9 0 0 0 ${cyl.x + w} 642 V 604`}
                fill={cyl.active ? activeColor : "var(--paper)"}
                stroke="var(--ink)"
                strokeWidth="1.25"
              />
              <ellipse
                cx={cyl.x + rx}
                cy="604"
                rx={rx}
                ry="9"
                fill={cyl.active ? "#f0bd6e" : "var(--paper-2)"}
                stroke="var(--ink)"
                strokeWidth="1.25"
              />
              <text
                x={cyl.x + rx}
                y="634"
                textAnchor="middle"
                fontSize="10.5"
                fontFamily="var(--font-ibm-plex-mono), monospace"
                fill={cyl.active ? "#121214" : "var(--ink)"}
              >
                {cyl.label}
              </text>
            </g>
          );
        })}

        {/* Architectural System Sketch Title Block */}
        <rect x="910" y="524" width="215" height="122" fill="var(--paper)" stroke="var(--ink)" strokeWidth="1.2" />
        <line x1="910" y1="554" x2="1125" y2="554" stroke="var(--ink)" strokeWidth="1" />
        <text x="924" y="544" fontSize="10" fontFamily="var(--font-ibm-plex-mono), monospace" fill="var(--steel)">
          system sketch
        </text>
        <text x="924" y="582" fontSize="13.5" fontWeight="600" fill="var(--ink)">
          Hashmato cloud POS
        </text>
        <text x="924" y="606" fontSize="11" fill="var(--steel)">
          One tenant’s path shown.
        </text>
        <text x="924" y="626" fontSize="11" fill="var(--steel)">
          Simplified, not exhaustive.
        </text>
      </svg>

      {mode === "expanded" && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-2 font-mono text-[10px] text-[var(--steel)]">
          <span>
            Active path: <strong className="text-[var(--ink)]">Tenant {tenant}</strong> → {payment}{" "}
            · {delivery}
          </span>
          <span>Database-per-tenant PostgreSQL · 7 NestJS Kubernetes services</span>
        </div>
      )}
    </div>
  );
}
