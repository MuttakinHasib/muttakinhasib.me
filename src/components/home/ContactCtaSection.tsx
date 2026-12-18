"use client";

import React, { useState } from "react";
import { profile } from "@/data/profile";
import { PillButton } from "@/components/ui/PillButton";
import { CheckIcon } from "@/components/ui/Icons";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { Magnetic } from "@/components/motion/Magnetic";
import { playSound } from "@/lib/sound";

export function ContactCtaSection() {
  const [copied, setCopied] = useState(false);

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      playSound("found");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <section data-chapter="Contact" className="border-t border-[var(--line)] py-20 md:py-28">
      <div className="shell">
        <div className="relative overflow-hidden rounded-[var(--radius-media)] bg-[var(--ink)] px-6 py-16 text-[var(--paper)] md:px-16 md:py-28">
          {/* Top-right clipped red circle with fade reveal */}
          <ScrollReveal
            variant="fade"
            className="pointer-events-none absolute -top-[45%] -right-[6%] h-[62vw] w-[62vw] md:h-[46vw] md:max-h-[600px] md:w-[46vw] md:max-w-[600px]"
          >
            <div className="h-full w-full rounded-full bg-[var(--accent)]" />
          </ScrollReveal>

          <div className="relative z-10 max-w-[44rem] space-y-6 md:space-y-7">
            <div className="label text-[var(--paper)]/65">
              {profile.location} · {profile.timezone}
            </div>
            <KineticHeading
              as="h2"
              text="Tell me about your project."
              data-x="Prompt"
              data-x-font="true"
              className="display-2 max-w-[13ch] text-balance text-[var(--paper)]"
            />
            <p className="max-w-[46ch] text-base leading-relaxed text-pretty text-[var(--paper)]/75 md:text-[1.0625rem]">
              Open to remote senior full-stack roles and select product builds, where interactive
              craft and backend architecture have to work together.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-3 sm:flex-nowrap">
              <PillButton href="/start-project" variant="dark-surface" data-x="Button">
                Start a project
              </PillButton>

              <Magnetic strength={0.18}>
                <button
                  type="button"
                  onClick={copyEmail}
                  data-x="Button"
                  className="nav-item pressable inline-flex min-h-[52px] cursor-pointer items-center gap-2 rounded-full border border-[var(--paper)]/20 px-5 font-mono text-xs text-[var(--paper)]/85 [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--paper)]/50 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--paper)]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-deep)]"
                >
                  {/* Both labels share one grid cell so the button keeps the wider width. */}
                  <span className="inline-grid">
                    <span role="status" className="sr-only">
                      {copied ? "Email copied" : ""}
                    </span>
                    <span
                      className={`col-start-1 row-start-1 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                        copied ? "opacity-0" : "opacity-100"
                      }`}
                      aria-hidden={copied}
                    >
                      Copy email
                    </span>
                    <span
                      className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${
                        copied ? "opacity-100" : "opacity-0"
                      }`}
                      aria-hidden={!copied}
                    >
                      <span>Copied email</span>
                      <CheckIcon size={12} />
                    </span>
                  </span>
                </button>
              </Magnetic>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
