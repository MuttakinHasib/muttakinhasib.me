"use client";

import React, { useEffect, useState } from "react";
import { contactLinks, profile } from "@/data/profile";
import { PillButton } from "@/components/ui/PillButton";
import { ArrowUpRightIcon, CheckIcon } from "@/components/ui/Icons";
import { Magnetic } from "@/components/motion/Magnetic";
import { playSound } from "@/lib/sound";

export function ContactHubClient() {
  const [copied, setCopied] = useState(false);
  const [dhakaTime, setDhakaTime] = useState("--:--:--");

  useEffect(() => {
    const update = () => {
      setDhakaTime(
        new Intl.DateTimeFormat("en-GB", {
          timeZone: "Asia/Dhaka",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        }).format(new Date())
      );
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => window.clearInterval(id);
  }, []);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      playSound("found");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard error
    }
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12">
      <div className="space-y-6 lg:col-span-7">
        <div className="divide-y divide-[var(--line)] border-y border-[var(--line)]">
          {contactLinks.map((item) => (
            <div
              key={item.label}
              className="flex flex-wrap items-center justify-between gap-4 py-5"
            >
              <span className="label text-[var(--steel)]">{item.label}</span>
              <a
                href={item.href}
                target={
                  item.href.startsWith("http") || item.href.endsWith(".pdf") ? "_blank" : undefined
                }
                rel={
                  item.href.startsWith("http") || item.href.endsWith(".pdf")
                    ? "noopener noreferrer"
                    : undefined
                }
                className="link pressable min-h-11 max-w-full font-display text-base font-medium break-all text-[var(--ink)] hover:text-[var(--accent-deep)] sm:text-xl sm:break-normal"
              >
                <span>{item.value}</span>
                <ArrowUpRightIcon size={14} />
                {(item.href.startsWith("http") || item.href.endsWith(".pdf")) && (
                  <span className="sr-only"> (opens in new tab)</span>
                )}
              </a>
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2">
          <Magnetic strength={0.18}>
            <button
              type="button"
              onClick={copyEmail}
              data-x="Button"
              className="nav-item pressable inline-flex min-h-[52px] cursor-pointer items-center rounded-full border border-[var(--line)] bg-[var(--paper-2)] px-5 font-mono text-xs text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/45 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--paper)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-deep)]"
            >
              <span role="status" className="sr-only">
                {copied ? "Email address copied" : ""}
              </span>
              <span className="inline-grid">
                <span
                  aria-hidden={copied}
                  className={`col-start-1 row-start-1 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                    copied ? "opacity-0" : "opacity-100"
                  }`}
                >
                  Copy email address
                </span>
                <span
                  aria-hidden={!copied}
                  className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                    copied ? "opacity-100" : "opacity-0"
                  }`}
                >
                  <span>Email copied</span>
                  <CheckIcon size={12} />
                </span>
              </span>
            </button>
          </Magnetic>

          <PillButton href="/start-project" variant="primary" data-x="Button">
            Open 3-step Brief
          </PillButton>
        </div>
      </div>

      {/* Metic-style "A project in mind?" sketch + Dhaka telemetry card */}
      <aside className="flex flex-col justify-between gap-6 rounded-[20px] border border-[var(--line)] bg-[var(--paper-2)]/70 p-6 lg:col-span-5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 font-mono text-xs text-[var(--accent-deep)]">
            <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-[var(--accent)]" />
            <span>{profile.availability}</span>
          </div>
          <span className="measure text-[var(--steel)]">{dhakaTime}</span>
        </div>

        {/* Architectural wireframe brief sketch */}
        <svg
          viewBox="0 0 360 120"
          className="w-full rounded-[8px] border border-[var(--line)] bg-[var(--paper)] p-2"
          aria-hidden="true"
        >
          <rect
            x="14"
            y="14"
            width="332"
            height="92"
            rx="6"
            fill="none"
            stroke="var(--line)"
            strokeDasharray="4 4"
          />
          <line x1="30" y1="40" x2="170" y2="40" stroke="var(--ink)" strokeWidth="2" />
          <line x1="30" y1="58" x2="260" y2="58" stroke="var(--steel)" strokeOpacity="0.45" />
          <line x1="30" y1="74" x2="220" y2="74" stroke="var(--steel)" strokeOpacity="0.45" />
          <circle cx="310" cy="60" r="18" fill="var(--accent)" fillOpacity="0.16" stroke="var(--accent)" />
          <path d="M 304 66 L 316 54 M 316 54 H 307 M 316 54 V 63" stroke="var(--accent)" strokeWidth="1.6" />
        </svg>

        <div className="space-y-2 border-t border-[var(--line)] pt-4">
          <h2 className="display-4 text-[var(--ink)]">A project or role in mind?</h2>
          <p className="text-sm leading-relaxed text-[var(--ink-2)]">
            Experienced collaborating async and overlapping hours with teams across San Francisco,
            Singapore, Paris, and Hanoi from {profile.location} ({profile.timezone}).
          </p>
        </div>
      </aside>
    </div>
  );
}
