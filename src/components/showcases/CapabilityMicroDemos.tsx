"use client";

import React, { useState } from "react";
import type { CapabilitySlug } from "@/data/capabilities";

export function CapabilityMicroDemo({ slug }: { slug: CapabilitySlug }) {
  const [step, setStep] = useState(0);

  const btnCls =
    "pressable shrink-0 cursor-pointer rounded-full border border-[var(--line)] px-3 py-1 text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--accent-deep)] [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--paper-2)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-deep)]";

  switch (slug) {
    case "01-node-canvas": {
      const tier = (step % 6) + 1;
      return (
        <div className="flex items-center justify-between gap-3 rounded-[8px] border border-[var(--line)] bg-[var(--paper)] px-3 py-2 font-mono text-[11px] tabular-nums">
          <div className="flex items-center gap-2.5" aria-live="polite">
            <span>LOD Tier: {tier}/6</span>
            <span aria-hidden="true" className="inline-flex items-center gap-0.5">
              {Array.from({ length: 6 }, (_, i) => (
                <span
                  key={i}
                  className={`h-2.5 w-1 rounded-[1px] transition-colors duration-150 ${
                    i < tier ? "bg-[var(--accent)]" : "bg-[var(--line)]"
                  }`}
                />
              ))}
            </span>
          </div>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStep((s) => s + 1);
            }}
            className={btnCls}
          >
            Next tier
          </button>
        </div>
      );
    }
    case "02-ai-products": {
      const stages = ["Retrieve", "Plan", "Draft", "Audit"];
      return (
        <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--paper)] px-3 py-2 font-mono text-[11px]">
          <span className="text-[var(--accent-deep)]">SSE: {stages[step % stages.length]}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStep((s) => s + 1);
            }}
            className={btnCls}
          >
            Next stage
          </button>
        </div>
      );
    }
    case "03-full-stack": {
      const locales = ["EN", "FR", "DE", "JA", "ES"];
      return (
        <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--paper)] px-3 py-2 font-mono text-[11px]">
          <span>Locale: {locales[step % locales.length]} · next-intl</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStep((s) => s + 1);
            }}
            className={btnCls}
          >
            Switch
          </button>
        </div>
      );
    }
    case "04-multi-tenant": {
      const tenants = ["tenant_sg_04", "tenant_uk_19", "tenant_th_08"];
      return (
        <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--paper)] px-3 py-2 font-mono text-[11px]">
          <span>DB: {tenants[step % tenants.length]}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStep((s) => s + 1);
            }}
            className={btnCls}
          >
            Next tenant
          </button>
        </div>
      );
    }
    case "05-payments": {
      const providers = ["Stripe", "PayNow QR", "Omise", "In-house"];
      return (
        <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--paper)] px-3 py-2 font-mono text-[11px]">
          <span>Adapter: {providers[step % providers.length]}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStep((s) => s + 1);
            }}
            className={btnCls}
          >
            Next adapter
          </button>
        </div>
      );
    }
    case "06-realtime-ides": {
      const channels = ["chat", "codegen", "files", "terminal"];
      return (
        <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--paper)] px-3 py-2 font-mono text-[11px]">
          <span>WS[{channels[step % channels.length]}]: OK</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStep((s) => s + 1);
            }}
            className={btnCls}
          >
            Next channel
          </button>
        </div>
      );
    }
    case "07-cloud-leadership": {
      const svcs = ["gateway", "payments", "pricing", "orders", "delivery", "auth", "webhooks"];
      return (
        <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--paper)] px-3 py-2 font-mono text-[11px]">
          <span>Pod: {svcs[step % svcs.length]} (7/7 healthy)</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStep((s) => s + 1);
            }}
            className={btnCls}
          >
            Inspect pod
          </button>
        </div>
      );
    }
    case "08-mobile-apps": {
      const targets = ["iOS · Nitro JSI 120Hz", "Android · Expo Fabric", "SDK · @igot.ai/rn"];
      return (
        <div className="flex items-center justify-between gap-2 rounded-[8px] border border-[var(--line)] bg-[var(--paper)] px-3 py-2 font-mono text-[11px]">
          <span className="truncate">{targets[step % targets.length]}</span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setStep((s) => s + 1);
            }}
            className={btnCls}
          >
            Switch target
          </button>
        </div>
      );
    }
  }
}
