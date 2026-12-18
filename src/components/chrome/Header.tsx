"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { Magnetic } from "@/components/motion/Magnetic";

export function Header() {
  const pathname = usePathname();
  const {
    soundEnabled,
    toggleSound,
    xray,
    toggleXray,
    menuOpen,
    setMenuOpen,
    activeChapter,
  } = usePortfolio();

  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, y / maxScroll));

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${ratio.toFixed(4)})`;
      }

      setScrolled(y > 96);

      if (menuOpen || y < 80) {
        setHidden(false);
      } else if (y > lastScrollYRef.current + 8) {
        setHidden(true);
      } else if (y < lastScrollYRef.current - 6) {
        setHidden(false);
      }

      lastScrollYRef.current = y;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [menuOpen, pathname]);

  const headerStateClasses = [
    "nav fixed inset-x-0 top-0 z-[120] pt-[env(safe-area-inset-top)]",
    scrolled ? "is-scrolled" : "",
    hidden && !menuOpen ? "is-hidden" : "",
    menuOpen ? "is-open" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <header className={headerStateClasses}>
      <div className="shell relative flex h-[var(--nav-h)] items-center justify-between gap-2 sm:gap-4">
        {/* Left .nav-pill island: Wordmark + 4-bar Equalizer */}
        <div className="nav-pill relative z-[121]">
          <Link
            href="/"
            onClick={() => {
              if (menuOpen) setMenuOpen(false);
            }}
            aria-label="hasib. Home"
            data-x="Wordmark"
            data-note="hasib. — Space Grotesk with signal-red period."
            className={`pressable inline-flex h-11 items-center px-2.5 font-sans text-[1.2rem] leading-none font-semibold tracking-[-0.03em] transition-colors duration-300 ease-[var(--ease-lens)] sm:px-3 sm:text-[1.375rem] ${
              menuOpen ? "text-[var(--paper)]" : "text-[var(--ink)]"
            }`}
          >
            <span>hasib</span>
            <span className="text-[var(--accent)]">.</span>
          </Link>

          <Magnetic strength={0.18}>
            <button
              type="button"
              onClick={toggleSound}
              aria-pressed={soundEnabled}
              aria-label={soundEnabled ? "Turn sound off" : "Turn sound on"}
              title={soundEnabled ? "Sound is on" : "Sound is off"}
              data-x="Sound"
              data-note="Zero audio files: 16 procedural Web Audio presets synthesized on demand."
              className={`nav-item pressable w-11 justify-center !px-0 ${
                menuOpen ? "text-[var(--paper)]" : "text-[var(--ink)]"
              }`}
            >
              <span
                className={`sound-bars ${soundEnabled ? "is-on" : ""}`}
                aria-hidden="true"
              >
                <i />
                <i />
                <i />
                <i />
              </span>
            </button>
          </Magnetic>
        </div>

        {/* Center chapter readout + 72x1px progress track (always mounted, zero layout shift) */}
        <div
          aria-hidden="true"
          className="nav-readout pointer-events-none absolute left-1/2 hidden items-center gap-3 md:flex"
        >
          <span className="nav-progress">
            <span ref={progressBarRef} />
          </span>
          <span className="measure text-[var(--ink)]">{activeChapter}</span>
        </div>

        {/* Right .nav-pill island: X-ray toggle, Start a project link, morphing Menu circle */}
        <div className="nav-pill relative z-[121]">
          <Magnetic strength={0.18}>
            <button
              type="button"
              onClick={toggleXray}
              aria-pressed={xray}
              aria-label={xray ? "Turn X-Ray Mode off" : "Turn X-Ray Mode on"}
              title="X-Ray Mode: inspect the layout geometry"
              data-x="X-Ray"
              className={`nav-item pressable gap-2 max-sm:w-11 max-sm:justify-center max-sm:!px-0 ${
                xray
                  ? "is-on"
                  : menuOpen
                  ? "text-[var(--paper)]"
                  : "text-[var(--ink)]"
              }`}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
                className="shrink-0"
              >
                <circle cx="7" cy="7" r="4.75" stroke="currentColor" strokeWidth="1.5" />
                <path
                  d="M10.5 10.5L14 14"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
              <span className="max-sm:sr-only">X-Ray</span>
            </button>
          </Magnetic>

          <div className="hidden md:inline-block">
            <Magnetic strength={0.18}>
              <Link
                href="/start-project"
                onClick={() => {
                  if (menuOpen) setMenuOpen(false);
                }}
                aria-current={pathname === "/start-project" ? "page" : undefined}
                data-x="Button"
                className={`nav-item pressable ${
                  pathname === "/start-project" && !menuOpen
                    ? "is-on"
                    : menuOpen
                    ? "text-[var(--paper)]"
                    : "text-[var(--ink)]"
                }`}
              >
                Start a project
              </Link>
            </Magnetic>
          </div>

          <Magnetic strength={0.18}>
            <button
              type="button"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-expanded={menuOpen}
              aria-controls="main-menu-drawer"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              data-x="Menu"
              className={`nav-item pressable w-11 justify-center !px-0 ${
                menuOpen ? "text-[var(--paper)]" : "text-[var(--ink)]"
              }`}
            >
              <span
                aria-hidden="true"
                className={`relative grid h-7 w-7 shrink-0 place-items-center rounded-full transition-colors duration-300 ease-[var(--ease-lens)] motion-reduce:transition-none ${
                  menuOpen
                    ? "bg-[var(--paper)]/15 text-[var(--paper)]"
                    : "bg-[var(--ink)] text-[var(--paper)]"
                }`}
              >
                <span
                  className={`absolute h-[1.5px] w-3 bg-current transition-transform duration-250 ease-[var(--ease-lens)] motion-reduce:transition-none ${
                    menuOpen ? "translate-y-0 rotate-45" : "-translate-y-[2.5px] rotate-0"
                  }`}
                />
                <span
                  className={`absolute h-[1.5px] w-3 bg-current transition-transform duration-250 ease-[var(--ease-lens)] motion-reduce:transition-none ${
                    menuOpen ? "translate-y-0 -rotate-45" : "translate-y-[2.5px] rotate-0"
                  }`}
                />
              </span>
            </button>
          </Magnetic>
        </div>
      </div>
    </header>
  );
}
