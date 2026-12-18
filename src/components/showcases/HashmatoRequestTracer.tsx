"use client";

import React, { useId, useState } from "react";
import { playSound } from "@/lib/sound";
import { HandNudge } from "@/components/ui/HandNudge";
import { ArrowRightIcon } from "@/components/ui/Icons";

const TenantId = {
  A: "a",
  B: "b",
  C: "c",
} as const;
type TenantId = (typeof TenantId)[keyof typeof TenantId];

const RequestKind = {
  PAYMENT: "payment",
  DELIVERY: "delivery",
  PRICE: "price",
  WALLET: "wallet",
} as const;
type RequestKind = (typeof RequestKind)[keyof typeof RequestKind];

interface TenantConfig {
  id: TenantId;
  name: string;
  kind: string;
  label: string;
  db: string;
  paymentProvider: string;
  deliveryPartner: string;
  timezone: string;
}

const TENANTS: readonly TenantConfig[] = [
  {
    id: TenantId.A,
    name: "Tenant A",
    kind: "café",
    label: "Tenant A, café",
    db: "tenant_a",
    paymentProvider: "Stripe",
    deliveryPartner: "Deliveroo",
    timezone: "Asia/Singapore",
  },
  {
    id: TenantId.B,
    name: "Tenant B",
    kind: "retail",
    label: "Tenant B, retail",
    db: "tenant_b",
    paymentProvider: "PayNow QR",
    deliveryPartner: "Grab",
    timezone: "Asia/Singapore",
  },
  {
    id: TenantId.C,
    name: "Tenant C",
    kind: "bakery",
    label: "Tenant C, bakery",
    db: "tenant_c",
    paymentProvider: "Omise",
    deliveryPartner: "Delivery Hero",
    timezone: "Asia/Bangkok",
  },
];

const REQUESTS: readonly { id: RequestKind; label: string }[] = [
  { id: RequestKind.PAYMENT, label: "Card payment" },
  { id: RequestKind.DELIVERY, label: "Delivery order" },
  { id: RequestKind.PRICE, label: "Price lookup" },
  { id: RequestKind.WALLET, label: "Wallet top-up" },
];

interface Hop {
  kicker: string;
  label: string;
}

interface TraceResult {
  serviceId: RequestKind;
  hops: Hop[];
  steps: string[];
}

function buildTrace(tenant: TenantConfig, kind: RequestKind): TraceResult {
  switch (kind) {
    case RequestKind.PAYMENT:
      return {
        serviceId: RequestKind.PAYMENT,
        hops: [
          { kicker: tenant.kind, label: tenant.name },
          { kicker: "nestjs", label: "Payments" },
          { kicker: "interface", label: "PaymentProvider" },
          { kicker: "provider", label: tenant.paymentProvider },
          { kicker: "retries", label: "BullMQ" },
          { kicker: "postgresql", label: tenant.db },
        ],
        steps: [
          `${tenant.name}’s POS calls the Payments service.`,
          `Payments resolves this tenant’s provider through the PaymentProvider interface: ${tenant.paymentProvider}.`,
          `${tenant.paymentProvider} confirms by webhook, and its HMAC signature is verified.`,
          "If processing fails, BullMQ retries the job.",
          `The result is written to ${tenant.db}, this tenant’s own database.`,
        ],
      };

    case RequestKind.DELIVERY:
      return {
        serviceId: RequestKind.DELIVERY,
        hops: [
          { kicker: tenant.kind, label: tenant.name },
          { kicker: "nestjs", label: "Delivery" },
          { kicker: "interface", label: "DeliveryPartner" },
          { kicker: "partner", label: tenant.deliveryPartner },
          { kicker: "retries", label: "BullMQ" },
          { kicker: "postgresql", label: tenant.db },
        ],
        steps: [
          `${tenant.deliveryPartner} sends an order webhook for ${tenant.name}.`,
          "The Delivery service verifies the partner’s OAuth2 / HMAC signature and normalizes the payload through DeliveryPartner.",
          "Menu items, modifiers, and store status are mapped to the POS schema.",
          "Transient failures are queued for replay through BullMQ.",
          `The ingested order is committed to ${tenant.db}.`,
        ],
      };

    case RequestKind.PRICE:
      return {
        serviceId: RequestKind.PRICE,
        hops: [
          { kicker: tenant.kind, label: tenant.name },
          { kicker: "nestjs", label: "Pricing" },
          { kicker: "engine", label: "Context rules" },
          { kicker: "query", label: "1-query batch" },
          { kicker: "postgresql", label: tenant.db },
        ],
        steps: [
          `${tenant.name} requests catalog prices for a brand, location, channel, and schedule in ${tenant.timezone}.`,
          "The Pricing service evaluates active context rules across the whole page of items.",
          "Per-item overrides are fetched in a single batched PostgreSQL query—no N+1 lookups.",
          `Resolved prices are read directly from ${tenant.db}.`,
        ],
      };

    case RequestKind.WALLET:
      return {
        serviceId: RequestKind.WALLET,
        hops: [
          { kicker: tenant.kind, label: tenant.name },
          { kicker: "nestjs", label: "Ordering" },
          { kicker: "tx", label: "Wallet ledger" },
          { kicker: "atomic", label: "Redis Lua" },
          { kicker: "postgresql", label: tenant.db },
        ],
        steps: [
          `${tenant.name}’s customer tops up a prepaid wallet or places a stored-value order.`,
          "The Ordering service opens a PostgreSQL transaction to credit the balance and append an immutable ledger entry.",
          "Auto-recharge rules, refunds, and partial cancellations reconcile inside the same transaction.",
          "A Redis Lua script issues the next atomic queue number without race conditions.",
          `Balances and order state commit to ${tenant.db}.`,
        ],
      };
  }
}

interface WireCoords {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

function bezier({ x1, y1, x2, y2 }: WireCoords) {
  const mx = (x1 + x2) / 2;
  return `M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}`;
}

const TENANT_Y: Record<TenantId, number> = { a: 60, b: 170, c: 280 };
const SERVICE_Y: Record<RequestKind, number> = {
  payment: 28,
  delivery: 120,
  price: 212,
  wallet: 304,
};

export function HashmatoRequestTracer() {
  const groupId = useId();
  const [tenantId, setTenantId] = useState<TenantId>(TenantId.B);
  const [requestKind, setRequestKind] = useState<RequestKind>(RequestKind.PAYMENT);

  const tenant = TENANTS.find((t) => t.id === tenantId) ?? TENANTS[1];
  const trace = buildTrace(tenant, requestKind);

  const activeTenantY = TENANT_Y[tenantId] + 28;
  const activeServiceY = SERVICE_Y[requestKind] + 28;
  const middleY = 170 + 28;
  const dbY = TENANT_Y[tenantId] + 28;

  const adapterHop = trace.hops[2];
  const providerHop = trace.hops[3];
  const extraHop = trace.hops.length === 6 ? trace.hops[4] : null;

  return (
    <figure className="space-y-3">
      <div className="overflow-hidden rounded-[12px] border border-[var(--line)] bg-[var(--paper)]">
        {/* Header + segmented selectors */}
        <div className="relative flex flex-col gap-5 border-b border-[var(--line)] bg-[var(--paper-2)]/50 p-4 md:p-5">
          <HandNudge
            label="Switch tenant or request"
            arrow="down-left"
            className="top-4 right-5 !hidden lg:!flex"
          />
          <div className="space-y-1">
            <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.1em] text-[var(--ink)]">
              <span
                aria-hidden="true"
                className="h-2 w-2 rounded-full bg-[var(--accent)]"
              />
              <span>Follow a request</span>
            </p>
            <p className="max-w-[62ch] text-[13px] leading-relaxed text-[var(--ink-2)]">
              Pick an example tenant and a request type. The highlighted path shows which interface,
              provider, and database that tenant’s request uses.
            </p>
          </div>

          <div className="flex flex-wrap items-start gap-x-6 gap-y-3">
            <fieldset className="space-y-1.5">
              <legend className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[var(--steel)]">
                Tenant
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {TENANTS.map((t) => {
                  const checked = t.id === tenantId;
                  return (
                    <label
                      key={t.id}
                      className={`tab-pill inline-flex min-h-[36px] cursor-pointer select-none items-center rounded-full border px-3 py-1 font-mono text-[11px] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:active:scale-100 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--accent-deep)] ${
                        checked
                          ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                          : "border-[var(--line)] bg-[var(--paper)] text-[var(--ink-2)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/45 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--ink)]"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`${groupId}-tenant`}
                        value={t.id}
                        checked={checked}
                        onChange={() => {
                          setTenantId(t.id);
                          playSound("tick");
                        }}
                        className="sr-only"
                      />
                      <span>{t.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="space-y-1.5">
              <legend className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[var(--steel)]">
                Request
              </legend>
              <div className="flex flex-wrap gap-1.5">
                {REQUESTS.map((r) => {
                  const checked = r.id === requestKind;
                  return (
                    <label
                      key={r.id}
                      className={`tab-pill inline-flex min-h-[36px] cursor-pointer select-none items-center rounded-full border px-3 py-1 font-mono text-[11px] transition-[background-color,border-color,color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.96] motion-reduce:active:scale-100 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--accent-deep)] ${
                        checked
                          ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                          : "border-[var(--line)] bg-[var(--paper)] text-[var(--ink-2)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/45 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--ink)]"
                      }`}
                    >
                      <input
                        type="radio"
                        name={`${groupId}-request`}
                        value={r.id}
                        checked={checked}
                        onChange={() => {
                          setRequestKind(r.id);
                          playSound("tick");
                        }}
                        className="sr-only"
                      />
                      <span>{r.label}</span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          </div>
        </div>

        {/* Desktop interactive 5-column SVG pipeline */}
        <div className="hidden border-b border-[var(--line)] bg-[var(--paper)] px-4 py-5 md:block">
          <svg
            viewBox="0 0 1000 390"
            className="h-auto w-full select-none"
            aria-hidden="true"
          >
            {/* Inactive background wires */}
            {TENANTS.map((t) =>
              REQUESTS.map((r) => (
                <path
                  key={`${t.id}-${r.id}`}
                  d={bezier({
                    x1: 164,
                    y1: TENANT_Y[t.id] + 28,
                    x2: 228,
                    y2: SERVICE_Y[r.id] + 28,
                  })}
                  fill="none"
                  stroke="var(--line)"
                  strokeWidth="1.2"
                  opacity="0.55"
                />
              ))
            )}

            {/* Active wire: Tenant -> Service */}
            <path
              d={bezier({ x1: 164, y1: activeTenantY, x2: 228, y2: activeServiceY })}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.2"
            />
            {/* Active wire: Service -> Interface */}
            <path
              d={bezier({ x1: 382, y1: activeServiceY, x2: 438, y2: middleY })}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.2"
            />
            {/* Active wire: Interface -> Provider/Engine */}
            <path
              d={bezier({ x1: 598, y1: middleY, x2: 644, y2: extraHop ? 140 : middleY })}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="2.2"
            />
            {extraHop ? (
              <>
                <path
                  d={bezier({ x1: 718, y1: 168, x2: 718, y2: 234 })}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.8"
                  strokeDasharray="4 4"
                />
                <path
                  d={bezier({ x1: 794, y1: 140, x2: 844, y2: dbY })}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.2"
                />
                <path
                  d={bezier({ x1: 794, y1: 262, x2: 844, y2: dbY })}
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="1.5"
                  strokeDasharray="4 4"
                  opacity="0.7"
                />
              </>
            ) : (
              <path
                d={bezier({ x1: 794, y1: middleY, x2: 844, y2: dbY })}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2.2"
              />
            )}

            {/* Col 1: Tenants */}
            {TENANTS.map((t) => {
              const active = t.id === tenantId;
              const y = TENANT_Y[t.id];
              return (
                <g
                  key={t.id}
                  onClick={() => {
                    setTenantId(t.id);
                    playSound("tick");
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <rect
                    x="14"
                    y={y}
                    width="150"
                    height="56"
                    rx="8"
                    fill={active ? "var(--ink)" : "var(--paper)"}
                    stroke={active ? "var(--ink)" : "var(--line)"}
                    strokeWidth={active ? "1.6" : "1.2"}
                  />
                  <text
                    x="28"
                    y={y + 21}
                    fontSize="10"
                    fontFamily="var(--font-ibm-plex-mono), monospace"
                    fill={active ? "var(--accent)" : "var(--steel)"}
                  >
                    {t.kind}
                  </text>
                  <text
                    x="28"
                    y={y + 40}
                    fontSize="13.5"
                    fontWeight="600"
                    fill={active ? "var(--paper)" : "var(--ink)"}
                  >
                    {t.name}
                  </text>
                </g>
              );
            })}

            {/* Col 2: NestJS Services */}
            {(
              [
                { id: RequestKind.PAYMENT, label: "Payments" },
                { id: RequestKind.DELIVERY, label: "Delivery" },
                { id: RequestKind.PRICE, label: "Pricing" },
                { id: RequestKind.WALLET, label: "Ordering" },
              ] as const
            ).map((svc) => {
              const active = svc.id === requestKind;
              const y = SERVICE_Y[svc.id];
              return (
                <g
                  key={svc.id}
                  onClick={() => {
                    setRequestKind(svc.id);
                    playSound("tick");
                  }}
                  style={{ cursor: "pointer" }}
                >
                  <rect
                    x="228"
                    y={y}
                    width="154"
                    height="56"
                    rx="8"
                    fill={active ? "var(--paper-2)" : "var(--paper)"}
                    stroke={active ? "var(--accent)" : "var(--line)"}
                    strokeWidth={active ? "1.8" : "1.2"}
                    opacity={active ? 1 : 0.65}
                  />
                  <text
                    x="242"
                    y={y + 21}
                    fontSize="10"
                    fontFamily="var(--font-ibm-plex-mono), monospace"
                    fill={active ? "var(--accent)" : "var(--steel)"}
                  >
                    nestjs
                  </text>
                  <text
                    x="242"
                    y={y + 40}
                    fontSize="13.5"
                    fontWeight="600"
                    fill="var(--ink)"
                  >
                    {svc.label}
                  </text>
                </g>
              );
            })}

            {/* Col 3: Active interface / engine */}
            <g>
              <rect
                x="438"
                y="170"
                width="160"
                height="56"
                rx="8"
                fill="var(--paper-2)"
                stroke="var(--accent)"
                strokeWidth="1.8"
              />
              <text
                x="452"
                y="191"
                fontSize="10"
                fontFamily="var(--font-ibm-plex-mono), monospace"
                fill="var(--accent)"
              >
                {adapterHop.kicker}
              </text>
              <text x="452" y="210" fontSize="13.5" fontWeight="600" fill="var(--ink)">
                {adapterHop.label}
              </text>
            </g>

            {/* Col 4: Resolved provider + optional BullMQ retries */}
            <g>
              <rect
                x="644"
                y={extraHop ? 112 : 170}
                width="150"
                height="56"
                rx="8"
                fill="var(--ink)"
                stroke="var(--ink)"
                strokeWidth="1.6"
              />
              <text
                x="658"
                y={(extraHop ? 112 : 170) + 21}
                fontSize="10"
                fontFamily="var(--font-ibm-plex-mono), monospace"
                fill="var(--accent)"
              >
                {providerHop.kicker}
              </text>
              <text
                x="658"
                y={(extraHop ? 112 : 170) + 40}
                fontSize="13.5"
                fontWeight="600"
                fill="var(--paper)"
              >
                {providerHop.label}
              </text>
            </g>

            {extraHop && (
              <g>
                <rect
                  x="644"
                  y="234"
                  width="150"
                  height="56"
                  rx="8"
                  fill="var(--paper-2)"
                  stroke="var(--accent)"
                  strokeWidth="1.4"
                  strokeDasharray="4 3"
                />
                <text
                  x="658"
                  y="255"
                  fontSize="10"
                  fontFamily="var(--font-ibm-plex-mono), monospace"
                  fill="var(--steel)"
                >
                  {extraHop.kicker}
                </text>
                <text x="658" y="274" fontSize="13.5" fontWeight="600" fill="var(--ink)">
                  {extraHop.label}
                </text>
              </g>
            )}

            {/* Col 5: Per-tenant PostgreSQL databases */}
            {TENANTS.map((t) => {
              const active = t.id === tenantId;
              const y = TENANT_Y[t.id];
              return (
                <g key={t.db}>
                  <rect
                    x="844"
                    y={y}
                    width="142"
                    height="56"
                    rx="8"
                    fill={active ? "var(--paper-2)" : "var(--paper)"}
                    stroke={active ? "var(--accent)" : "var(--line)"}
                    strokeWidth={active ? "1.8" : "1.2"}
                    opacity={active ? 1 : 0.55}
                  />
                  <text
                    x="858"
                    y={y + 21}
                    fontSize="10"
                    fontFamily="var(--font-ibm-plex-mono), monospace"
                    fill={active ? "var(--accent)" : "var(--steel)"}
                  >
                    postgresql
                  </text>
                  <text
                    x="858"
                    y={y + 40}
                    fontSize="13.5"
                    fontWeight="600"
                    fontFamily="var(--font-ibm-plex-mono), monospace"
                    fill="var(--ink)"
                  >
                    {t.db}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>

        {/* Mobile compact hop chain */}
        <ol className="flex flex-wrap items-center gap-2 border-b border-[var(--line)] bg-[var(--paper)] p-4 md:hidden">
          {trace.hops.map((hop, idx) => (
            <React.Fragment key={`${hop.kicker}-${hop.label}`}>
              <li className="rounded-[7px] border border-[var(--line)] bg-[var(--paper-2)]/70 px-2.5 py-1.5">
                <span className="block font-mono text-[9.5px] text-[var(--steel)]">
                  {hop.kicker}
                </span>
                <span className="text-xs font-semibold text-[var(--ink)]">{hop.label}</span>
              </li>
              {idx < trace.hops.length - 1 && (
                <ArrowRightIcon size={11} className="text-[var(--accent-deep)]" />
              )}
            </React.Fragment>
          ))}
        </ol>

        {/* Live step-by-step trace */}
        <ol aria-live="polite" className="space-y-2 p-4 md:p-5">
          {trace.steps.map((step, idx) => (
            <li
              key={step}
              className="flex items-baseline gap-3 text-[13.5px] leading-relaxed text-[var(--ink-2)]"
            >
              <span className="font-mono text-[11px] tabular-nums text-[var(--accent-deep)]">
                0{idx + 1}
              </span>
              <span>{step}</span>
            </li>
          ))}
        </ol>
      </div>

      <figcaption className="font-mono text-[11px] text-[var(--steel)]">
        Example tenants and a simplified map of the services described in this case study.
      </figcaption>
    </figure>
  );
}
