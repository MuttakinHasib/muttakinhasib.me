"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { MenuChapterSketch, type MenuRouteKey } from "@/components/chrome/MenuChapterSketch";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { profile } from "@/data/profile";
import { discoveries } from "@/data/discoveries";

const NAV_ITEMS: {
  key: MenuRouteKey;
  index: string;
  href: string;
  label: string;
  meta: string;
  previewCaption: string;
}[] = [
  {
    key: "work",
    index: "01",
    href: "/work",
    label: "Work",
    meta: "5 case studies · 7 shipped",
    previewCaption: "Projects & case studies",
  },
  {
    key: "capabilities",
    index: "02",
    href: "/capabilities",
    label: "Capabilities",
    meta: "8 disciplines",
    previewCaption: "Engineering scope & stack",
  },
  {
    key: "about",
    index: "03",
    href: "/about",
    label: "About",
    meta: "The engineer behind it",
    previewCaption: "7+ years across US, SG, FR & VN",
  },
  {
    key: "notes",
    index: "04",
    href: "/notes",
    label: "Notes",
    meta: "3 technical notes",
    previewCaption: "Deep dives & micro-diagrams",
  },
  {
    key: "contact",
    index: "05",
    href: "/contact",
    label: "Contact",
    meta: "Say hello",
    previewCaption: "Direct channels & resume",
  },
];

function MenuPreviewCard({ activeKey, open }: { activeKey: MenuRouteKey; open: boolean }) {
  const activeItem = NAV_ITEMS.find((i) => i.key === activeKey) ?? NAV_ITEMS[0];

  return (
    <div
      style={{ transitionDelay: open ? "180ms" : "0ms" }}
      className={`menu-stagger menu-sheet relative aspect-[4/3] overflow-hidden transition-[opacity,transform] duration-250 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:translate-y-0 motion-reduce:scale-100 motion-reduce:transition-opacity ${
        open ? "translate-y-0 scale-100 opacity-100" : "translate-y-3 scale-[0.985] opacity-0"
      }`}
    >
      {/* Stacked architectural DrawSVG chapter sketches */}
      {NAV_ITEMS.map((item) => {
        const isCurrent = item.key === activeKey;
        return (
          <div
            key={item.key}
            className={`absolute inset-0 flex flex-col justify-between px-8 py-6 transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:scale-100 motion-reduce:transition-opacity ${
              isCurrent
                ? "scale-100 opacity-100"
                : "pointer-events-none scale-[0.985] opacity-0"
            }`}
          >
            <div className="flex items-center justify-between gap-3 font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--paper)]/60">
              <span className="min-w-0 truncate">
                Sketch {item.index} {"//"} {item.key}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 text-[var(--paper)]/70">
                <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                {item.meta}
              </span>
            </div>

            <div className="my-auto flex items-center justify-center py-2">
              <MenuChapterSketch
                routeKey={item.key}
                active={isCurrent}
                open={open}
                className="max-w-[320px]"
              />
            </div>

            <div className="h-6" />
          </div>
        );
      })}

      {/* Bottom bar aligned to sheet drafting brackets */}
      <div className="pointer-events-none absolute inset-x-8 bottom-4 z-10 flex items-center justify-between gap-3">
        <span className="rounded-full border border-[var(--paper)]/12 bg-[var(--ink)]/80 px-3 py-1 font-mono text-[11px] text-[var(--paper)] backdrop-blur-sm">
          {activeItem.previewCaption}
        </span>
        <span className="measure text-[var(--paper)]/55">1 : 1</span>
      </div>
    </div>
  );
}

export function MenuDrawer() {
  const pathname = usePathname();
  const {
    menuOpen,
    setMenuOpen,
    theme,
    setTheme,
    soundEnabled,
    setSoundEnabled,
    foundIds,
  } = usePortfolio();
  const [hovered, setHovered] = useState<MenuRouteKey>("work");
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const backgroundLandmarks = Array.from(
      document.querySelectorAll<HTMLElement>("main, footer, aside")
    );

    if (!menuOpen) {
      root.classList.remove("menu-open");
      root.style.removeProperty("--menu-sbw");
      backgroundLandmarks.forEach((el) => {
        el.inert = false;
      });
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
    backgroundLandmarks.forEach((el) => {
      el.inert = true;
    });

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
      const headerClose = document.querySelector<HTMLElement>(
        'header button[aria-controls="main-menu-drawer"]'
      );
      const innerFocusables = Array.from(
        dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      );
      const focusables = headerClose ? [headerClose, ...innerFocusables] : innerFocusables;
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (
        e.shiftKey &&
        (document.activeElement === first || document.activeElement === dialogRef.current)
      ) {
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
      backgroundLandmarks.forEach((el) => {
        el.inert = false;
      });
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
      <div className="shell flex min-h-[100dvh] flex-col justify-between pt-[calc(var(--nav-h)+env(safe-area-inset-top)+1.5rem)] pb-[max(2rem,env(safe-area-inset-bottom))]">
        <div className="my-auto grid gap-10 md:grid-cols-12 md:items-center">
          {/* Left 7 cols: 5 staggered kinetic .display-1 chapter links */}
          <nav aria-label="Chapters" className="md:col-span-7">
            <ul className="grid gap-1 md:gap-2">
              {NAV_ITEMS.map((item, idx) => {
                const isCurrentRoute =
                  pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                <li key={item.key} className="overflow-hidden">
                  <Link
                    href={item.href}
                    tabIndex={menuOpen ? 0 : -1}
                    aria-current={isCurrentRoute ? "page" : undefined}
                    onPointerEnter={(e) => {
                      if (e.pointerType === "mouse") setHovered(item.key);
                    }}
                    onFocus={() => setHovered(item.key)}
                    onClick={() => setMenuOpen(false)}
                    style={{ transitionDelay: menuOpen ? `${100 + idx * 50}ms` : "0ms" }}
                    className={`menu-stagger group flex items-baseline gap-4 py-1 transition-transform duration-500 ease-[var(--ease-lens)] md:gap-6 ${
                      menuOpen ? "translate-y-0" : "translate-y-[105%]"
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`mb-[0.18em] h-2.5 w-2.5 shrink-0 self-end rounded-full bg-[var(--accent)] transition-[transform,opacity] duration-200 ease-[var(--ease-lens)] motion-reduce:transition-opacity ${
                        isCurrentRoute
                          ? "scale-100 opacity-100"
                          : "scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
                      }`}
                    />
                    <KineticHeading
                      as="span"
                      text={item.label}
                      className={`font-display text-[clamp(2.35rem,5.2vw,4.75rem)] leading-[0.98] font-medium tracking-[-0.03em] transition-colors duration-300 ease-[var(--ease-lens)] group-hover:text-[var(--paper)] group-focus-visible:text-[var(--paper)] ${
                        isCurrentRoute ? "text-[var(--paper)]" : "text-[var(--paper)]/70"
                      }`}
                    />
                    <span className="measure hidden text-[var(--paper)]/70 md:inline">
                      {item.meta}
                    </span>
                  </Link>
                </li>
                );
              })}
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
          {/* Col 1: Primary CTA with cursor-tracking glow, magnetic spring & 45deg arrow disc */}
          <div className="flex items-start">
            <Link
              href="/start-project"
              tabIndex={menuOpen ? 0 : -1}
              onClick={() => setMenuOpen(false)}
              data-x="Button"
              className="group inline-flex min-h-11 items-center gap-3 text-lg font-medium text-[var(--paper)]"
            >
              Start a project
              <span
                aria-hidden="true"
                className="grid size-9 place-items-center rounded-full bg-[var(--accent-fill)] text-white transition-transform duration-500 ease-[var(--ease-lens)] group-hover:rotate-45 group-focus-visible:rotate-45 motion-reduce:transition-none"
              >
                <ArrowUpRightIcon size={16} />
              </span>
            </Link>
          </div>

          {/* Col 2: Direct contact, location & discovery readout */}
          <div className="space-y-1.5 text-sm">
            <div>
              <a
                href={`mailto:${profile.email}`}
                tabIndex={menuOpen ? 0 : -1}
                className="link pressable py-1 text-[var(--paper)]"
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
                <legend className="sr-only">Color scheme</legend>
                {(["light", "dark"] as const).map((mode) => {
                  const active = theme === mode;
                  return (
                    <label
                      key={mode}
                      className={`pressable inline-flex min-h-8 cursor-pointer items-center rounded-full px-3 font-sans text-xs font-medium capitalize transition-colors duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--accent-deep)] ${
                        active
                          ? "bg-[var(--paper)] text-[var(--ink)]"
                          : "text-[var(--paper)]/70 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--paper)]/10 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--paper)]"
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
                      className={`pressable inline-flex min-h-8 cursor-pointer items-center rounded-full px-3 font-sans text-xs font-medium transition-colors duration-200 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[var(--accent-deep)] ${
                        active
                          ? "bg-[var(--paper)] text-[var(--ink)]"
                          : "text-[var(--paper)]/70 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--paper)]/10 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--paper)]"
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
                className="link pressable py-1 hover:text-[var(--paper)]"
              >
                Resume (PDF) <ArrowUpRightIcon size={11} />
                <span className="sr-only"> (opens in new tab)</span>
              </a>
              <a
                href={profile.github}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={menuOpen ? 0 : -1}
                className="link pressable py-1 hover:text-[var(--paper)]"
              >
                GitHub <ArrowUpRightIcon size={11} />
                <span className="sr-only"> (opens in new tab)</span>
              </a>
              <a
                href={profile.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                tabIndex={menuOpen ? 0 : -1}
                className="link pressable py-1 hover:text-[var(--paper)]"
              >
                LinkedIn <ArrowUpRightIcon size={11} />
                <span className="sr-only"> (opens in new tab)</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
