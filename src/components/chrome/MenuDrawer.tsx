"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { profile } from "@/data/profile";
import { discoveries } from "@/data/discoveries";

type NavKey = "work" | "capabilities" | "about" | "notes" | "contact";

const NAV_ITEMS: {
  key: NavKey;
  href: string;
  label: string;
  meta: string;
  previewCaption: string;
}[] = [
  {
    key: "work",
    href: "/work",
    label: "Work",
    meta: "5 case studies · 7 shipped",
    previewCaption: "Projects & case studies",
  },
  {
    key: "capabilities",
    href: "/capabilities",
    label: "Capabilities",
    meta: "7 disciplines",
    previewCaption: "Engineering scope & stack",
  },
  {
    key: "about",
    href: "/about",
    label: "About",
    meta: "The engineer behind it",
    previewCaption: "7+ years across US, SG, FR & VN",
  },
  {
    key: "notes",
    href: "/notes",
    label: "Notes",
    meta: "3 technical notes",
    previewCaption: "Deep dives & micro-diagrams",
  },
  {
    key: "contact",
    href: "/contact",
    label: "Contact",
    meta: "Say hello",
    previewCaption: "Direct channels & resume",
  },
];

function PreviewLayerContent({ routeKey }: { routeKey: NavKey }) {
  if (routeKey === "work") {
    return (
      <div className="grid w-full grid-cols-3 gap-2.5">
        {["01 App Builder", "02 Gen Fill", "03 cocoding", "04 Hashmato", "05 iGOT.ai", "+7 Ledger"].map(
          (item, idx) => (
            <div
              key={item}
              className={`rounded-[8px] border p-3 font-mono text-[11px] ${
                idx === 0
                  ? "border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--paper)]"
                  : "border-[var(--paper)]/15 bg-[var(--paper)]/5 text-[var(--paper)]/75"
              }`}
            >
              <div className="mb-2 h-1.5 w-8 rounded-full bg-[var(--accent)]/70" />
              {item}
            </div>
          )
        )}
      </div>
    );
  }

  if (routeKey === "capabilities") {
    return (
      <div className="flex h-36 w-full items-stretch gap-1.5">
        {[1, 2, 3, 4, 5, 6, 7].map((n) => (
          <div
            key={n}
            className={`flex flex-col justify-between rounded-[6px] border p-2 font-mono text-[10px] ${
              n === 1
                ? "flex-[2.8] border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--paper)]"
                : "flex-1 border-[var(--paper)]/15 bg-[var(--paper)]/5 text-[var(--paper)]/60"
            }`}
          >
            <span>0{n}</span>
            {n === 1 && <span className="text-[11px] font-medium">Canvas &amp; AI</span>}
          </div>
        ))}
      </div>
    );
  }

  if (routeKey === "about") {
    return (
      <div className="w-full space-y-2.5 font-mono text-[11px] text-[var(--paper)]/80">
        {[
          ["ImagineArt", "US · Senior FE"],
          ["Hashmato", "SG · SWE II"],
          ["cocoding.ai", "FR · Founding FE"],
          ["iGOT.ai", "VN · EM (7 eng)"],
        ].map(([co, role]) => (
          <div
            key={co}
            className="flex items-center justify-between rounded-[6px] border border-[var(--paper)]/15 px-3 py-2"
          >
            <span>{co}</span>
            <span className="text-[var(--accent)]">{role}</span>
          </div>
        ))}
      </div>
    );
  }

  if (routeKey === "notes") {
    return (
      <div className="grid w-full grid-cols-3 gap-3">
        {["8.3 ms", "1 query", "SSE live"].map((metric, i) => (
          <div
            key={metric}
            className="relative aspect-[4/3] rounded-[8px] border border-[var(--paper)]/20 p-2.5"
          >
            <span className="absolute -top-1 -left-1 h-2 w-2 border-t border-l border-[var(--accent)]" />
            <span className="absolute -right-1 -bottom-1 h-2 w-2 border-r border-b border-[var(--accent)]" />
            <div className="font-mono text-[10px] text-[var(--paper)]/50">0{i + 1} · 4:3</div>
            <div className="mt-3 font-display text-lg font-semibold text-[var(--paper)]">{metric}</div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="w-full rounded-[10px] border border-[var(--paper)]/20 p-4 font-mono text-[12px] text-[var(--paper)]/80">
      <div className="flex items-center gap-2 text-[var(--accent)]">
        <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
        <span>AVAILABLE · REMOTE / DHAKA GMT+6</span>
      </div>
      <div className="mt-3 text-sm text-[var(--paper)]">{profile.email}</div>
      <div className="mt-1 text-[11px] text-[var(--paper)]/55">
        GitHub · LinkedIn · Resume PDF
      </div>
    </div>
  );
}

function MenuPreviewCard({ activeKey, open }: { activeKey: NavKey; open: boolean }) {
  const activeItem = NAV_ITEMS.find((i) => i.key === activeKey) ?? NAV_ITEMS[0];

  return (
    <div
      style={{ transitionDelay: open ? "260ms" : "0ms" }}
      className={`menu-stagger relative aspect-[4/3] overflow-hidden rounded-[var(--radius-media)] border border-[var(--paper)]/10 bg-[var(--paper)]/5 transition-[opacity,transform] duration-700 ease-[var(--ease-lens)] ${
        open ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
    >
      {/* Stacked absolute rack-focus layers (outgoing scales to 1.04 & fades, incoming settles to 1.0) */}
      {NAV_ITEMS.map((item) => {
        const isCurrent = item.key === activeKey;
        return (
          <div
            key={item.key}
            className={`absolute inset-0 flex flex-col justify-between p-6 transition-[opacity,transform] duration-700 ease-[var(--ease-lens)] ${
              isCurrent
                ? "scale-100 opacity-100"
                : "pointer-events-none scale-[1.04] opacity-0"
            }`}
          >
            <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--paper)]/55">
              <span>Preview // {item.key}</span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent)]" />
                {item.meta}
              </span>
            </div>

            <div className="my-auto py-4">
              <PreviewLayerContent routeKey={item.key} />
            </div>

            <div className="h-6" />
          </div>
        );
      })}

      {/* Bottom-left frosted caption pill */}
      <span className="absolute start-4 bottom-4 z-10 rounded-full bg-[var(--ink)]/75 px-3 py-1 font-mono text-[11px] text-[var(--paper)] backdrop-blur-sm">
        {activeItem.previewCaption}
      </span>
    </div>
  );
}

export function MenuDrawer() {
  const {
    menuOpen,
    setMenuOpen,
    theme,
    setTheme,
    soundEnabled,
    setSoundEnabled,
    foundIds,
  } = usePortfolio();
  const [hovered, setHovered] = useState<NavKey>("work");
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;

    if (!menuOpen) {
      root.classList.remove("menu-open");
      root.style.removeProperty("--menu-sbw");
      if (previousFocusRef.current && document.contains(previousFocusRef.current)) {
        previousFocusRef.current.focus();
      }
      previousFocusRef.current = null;
      return;
    }

    previousFocusRef.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    // Measure live scrollbar width BEFORE hiding overflow so fixed header & page stay locked at 0px shift
    const sbw = Math.max(0, window.innerWidth - root.clientWidth);
    root.style.setProperty("--menu-sbw", `${sbw}px`);
    root.classList.add("menu-open");

    // Move focus into the dialog container on open
    requestAnimationFrame(() => {
      dialogRef.current?.focus();
    });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      root.classList.remove("menu-open");
      root.style.removeProperty("--menu-sbw");
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen, setMenuOpen]);

  return (
    <div
      id="main-menu-drawer"
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label="Main navigation menu"
      aria-hidden={!menuOpen}
      tabIndex={-1}
      data-no-lens="true"
      className={`menu-drawer fixed inset-0 z-[110] overflow-y-auto overscroll-contain bg-[var(--ink)] text-[var(--paper)] outline-none ${
        menuOpen ? "is-open" : ""
      }`}
    >
      <div className="shell flex min-h-[100dvh] flex-col justify-between pt-[calc(var(--nav-h)+1.5rem)] pb-8">
        <div className="my-auto grid gap-10 md:grid-cols-12 md:items-center">
          {/* Left 7 cols: 5 staggered kinetic .display-1 chapter links */}
          <nav aria-label="Chapters" className="md:col-span-7">
            <ul className="grid gap-1 md:gap-2">
              {NAV_ITEMS.map((item, idx) => (
                <li key={item.key} className="overflow-hidden">
                  <Link
                    href={item.href}
                    tabIndex={menuOpen ? 0 : -1}
                    onMouseEnter={() => setHovered(item.key)}
                    onFocus={() => setHovered(item.key)}
                    onClick={() => setMenuOpen(false)}
                    style={{ transitionDelay: menuOpen ? `${120 + idx * 60}ms` : "0ms" }}
                    className={`menu-stagger group flex items-baseline gap-4 py-1 transition-transform duration-700 ease-[var(--ease-lens)] md:gap-6 ${
                      menuOpen ? "translate-y-0" : "translate-y-[105%]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="mb-[0.18em] h-2.5 w-2.5 shrink-0 self-end rounded-full bg-[var(--accent)] scale-0 transition-transform duration-500 ease-[var(--ease-lens)] group-hover:scale-100 group-focus-visible:scale-100"
                    />
                    <KineticHeading
                      as="span"
                      text={item.label}
                      className="font-display text-[clamp(2.35rem,5.2vw,4.75rem)] leading-[0.98] font-medium tracking-[-0.03em] text-[var(--paper)]/70 transition-colors duration-300 ease-[var(--ease-lens)] group-hover:text-[var(--paper)] group-focus-visible:text-[var(--paper)]"
                    />
                    <span className="measure hidden text-[var(--paper)]/70 md:inline">
                      {item.meta}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Right 5 cols: rack-focus 4:3 preview card */}
          <div className="hidden md:col-span-5 md:block" aria-hidden="true">
            <MenuPreviewCard activeKey={hovered} open={menuOpen} />
          </div>
        </div>

        {/* Bottom 3-column utility bar (420ms staggered fade) */}
        <div
          style={{ transitionDelay: menuOpen ? "420ms" : "0ms" }}
          className={`menu-stagger mt-12 grid gap-8 border-t border-[var(--paper)]/15 pt-6 transition-opacity duration-700 ease-[var(--ease-lens)] md:grid-cols-3 ${
            menuOpen ? "opacity-100" : "opacity-0"
          }`}
        >
          {/* Col 1: Primary CTA with 45deg rotating arrow circle */}
          <div className="flex items-start">
            <Link
              href="/start-project"
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
              className="group pressable inline-flex min-h-11 items-center gap-3 text-lg font-medium text-[var(--paper)]"
            >
              <span>Start a project</span>
              <span
                aria-hidden="true"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-white"
              >
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 14 14"
                  fill="none"
                  className="transition-transform duration-500 ease-[var(--ease-lens)] group-hover:rotate-45"
                >
                  <path
                    d="M3.5 10.5L10.5 3.5M10.5 3.5H4.5M10.5 3.5V9.5"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </Link>
          </div>

          {/* Col 2: Direct contact, location & discovery readout */}
          <div className="space-y-1.5 text-sm">
            <div>
              <a
                href={`mailto:${profile.email}`}
                tabIndex={menuOpen ? 0 : -1}
                className="link py-1 text-[var(--paper)]"
              >
                {profile.email}
              </a>
            </div>
            <p className="text-xs text-[var(--paper)]/70">
              {profile.location} ({profile.timezone})
            </p>
            <p className="font-mono text-xs text-[var(--paper)]/55">
              {foundIds.length}/{discoveries.length} found · Press and hold anywhere to inspect.
            </p>
          </div>

          {/* Col 3: Segmented native radio pills + Resume link */}
          <div className="flex flex-col items-start gap-4 md:items-end">
            <div className="flex flex-wrap items-center gap-3">
              {/* Colour scheme radio fieldset */}
              <fieldset className="flex items-center gap-1 rounded-full border border-[var(--paper)]/20 p-1">
                <legend className="sr-only">Colour scheme</legend>
                {(["light", "dark"] as const).map((mode) => {
                  const active = theme === mode;
                  return (
                    <label
                      key={mode}
                      className={`pressable cursor-pointer rounded-full px-3 py-1.5 font-mono text-xs capitalize transition-colors duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--accent)] ${
                        active
                          ? "bg-[var(--paper)] text-[var(--ink)]"
                          : "text-[var(--paper)]/70 hover:text-[var(--paper)]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="menu-theme"
                        value={mode}
                        checked={active}
                        tabIndex={menuOpen ? 0 : -1}
                        onChange={() => setTheme(mode)}
                        className="sr-only"
                      />
                      {mode}
                    </label>
                  );
                })}
              </fieldset>

              {/* Sound radio fieldset */}
              <fieldset className="flex items-center gap-1 rounded-full border border-[var(--paper)]/20 p-1">
                <legend className="sr-only">Sound</legend>
                {[
                  { label: "Sound on", value: true },
                  { label: "Off", value: false },
                ].map((opt) => {
                  const active = soundEnabled === opt.value;
                  return (
                    <label
                      key={opt.label}
                      className={`pressable cursor-pointer rounded-full px-3 py-1.5 font-mono text-xs transition-colors duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--accent)] ${
                        active
                          ? "bg-[var(--paper)] text-[var(--ink)]"
                          : "text-[var(--paper)]/70 hover:text-[var(--paper)]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="menu-sound"
                        value={opt.value ? "on" : "off"}
                        checked={active}
                        tabIndex={menuOpen ? 0 : -1}
                        onChange={() => setSoundEnabled(opt.value)}
                        className="sr-only"
                      />
                      {opt.label}
                    </label>
                  );
                })}
              </fieldset>
            </div>

            <div className="flex items-center gap-5 text-xs text-[var(--paper)]/75">
              <a
                href={profile.resume}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={menuOpen ? 0 : -1}
                className="link py-1 hover:text-[var(--paper)]"
              >
                Resume (PDF) ↗
              </a>
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={menuOpen ? 0 : -1}
                className="link py-1 hover:text-[var(--paper)]"
              >
                GitHub ↗
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={menuOpen ? 0 : -1}
                className="link py-1 hover:text-[var(--paper)]"
              >
                LinkedIn ↗
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
