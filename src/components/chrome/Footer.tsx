import React from "react";
import Link from "next/link";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { milestoneStamps, profile } from "@/data/profile";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-[var(--line)] bg-[var(--paper)] pt-16 pb-10 text-[var(--ink)]">
      <div className="shell">
        <div className="grid gap-12 md:grid-cols-12">
          {/* Left col: wordmark, bio, real milestone stamps */}
          <div className="space-y-5 md:col-span-5">
            <Link
              href="/"
              data-x="Wordmark"
              data-x-font="true"
              className="display-1 inline-flex items-center font-sans font-semibold tracking-[-0.03em] text-[var(--ink)]"
            >
              <span>hasib</span>
              <span className="text-[var(--accent)]">.</span>
            </Link>
            <p className="max-w-[38ch] text-sm leading-relaxed text-[var(--ink-2)]">
              {profile.title} in {profile.location}. Building interactive canvas software, AI
              products, and multi-tenant backend systems end to end.
            </p>
            <p className="font-mono text-xs text-[var(--steel)]">precise to the frame.</p>

            {/* Circular technical milestone stamps (real data only) */}
            <div className="pt-2">
              <div className="mb-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--steel)]">
                Milestones
              </div>
              <div data-x="Badges" className="inline-flex flex-wrap gap-2.5">
                {milestoneStamps.map((stamp) => (
                  <div
                    key={stamp.value}
                    title={stamp.context}
                    className="award-badge flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full bg-[var(--paper-2)]/70 text-center"
                  >
                    <span className="font-mono text-[9px] leading-none font-medium text-[var(--ink)]">
                      {stamp.value}
                    </span>
                    <span className="mt-0.5 font-mono text-[8px] leading-none uppercase text-[var(--steel)]">
                      {stamp.label}
                    </span>
                    <span className="sr-only"> — {stamp.context}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Middle col: Chapters */}
          <div className="md:col-span-3 md:col-start-7">
            <div className="mb-4 font-mono text-xs uppercase tracking-[0.12em] text-[var(--steel)]">
              Chapters
            </div>
            <ul className="space-y-2.5 text-sm">
              {[
                { label: "Work", href: "/work" },
                { label: "Capabilities", href: "/capabilities" },
                { label: "About", href: "/about" },
                { label: "Notes", href: "/notes" },
                { label: "Contact", href: "/contact" },
                { label: "Start a project", href: "/start-project" },
              ].map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="link pressable py-1 text-[var(--ink)] hover:text-[var(--accent-deep)]"
                  >
                    <span>{item.label}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Right col: Contact */}
          <div className="md:col-span-3">
            <div className="mb-4 font-mono text-xs uppercase tracking-[0.12em] text-[var(--steel)]">
              Contact
            </div>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a
                  href={`mailto:${profile.email}`}
                  className="link pressable py-1 break-all text-[var(--ink)] hover:text-[var(--accent-deep)]"
                >
                  {profile.email}
                </a>
              </li>
              <li>
                <a
                  href={profile.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link pressable py-1 text-[var(--ink)] hover:text-[var(--accent-deep)]"
                >
                  GitHub <ArrowUpRightIcon size={12} />
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
              </li>
              <li>
                <a
                  href={profile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link pressable py-1 text-[var(--ink)] hover:text-[var(--accent-deep)]"
                >
                  LinkedIn <ArrowUpRightIcon size={12} />
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
              </li>
              <li>
                <a
                  href={profile.resume}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link pressable py-1 text-[var(--ink)] hover:text-[var(--accent-deep)]"
                >
                  Resume (PDF) <ArrowUpRightIcon size={12} />
                  <span className="sr-only"> (opens in new tab)</span>
                </a>
              </li>
              <li className="pt-1 font-mono text-xs text-[var(--steel)]">
                {profile.location} ({profile.timezone})
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom hairline bar + mandatory metic.studio attribution + loupe footer target */}
        <div
          data-loupe-target="footer"
          className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-6 font-mono text-xs text-[var(--steel)]"
        >
          <span>© {year} {profile.name}</span>
          <span className="text-[var(--steel)]/55">Design inspired by Manuel.</span>
          <span>Built with Next.js, React &amp; TypeScript</span>
        </div>
      </div>
    </footer>
  );
}
