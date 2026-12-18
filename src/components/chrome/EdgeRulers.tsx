"use client";

import React, { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { playSound } from "@/lib/sound";

const LEFT_MARKERS = [64, 128, 192, 256, 320, 384, 448, 512, 576, 640, 704, 768];
const RIGHT_TICKS = Array.from({ length: 65 }, (_, i) => i);

export function EdgeRulers() {
  const pathname = usePathname();
  const {
    chapters,
    activeChapter,
    setActiveChapter,
    unlockDiscovery,
    prefersReducedMotion,
  } = usePortfolio();

  const dotRef = useRef<HTMLDivElement | null>(null);
  const labelRef = useRef<HTMLDivElement | null>(null);
  const scaleRef = useRef<HTMLDivElement | null>(null);
  const prevChapterRef = useRef<string>("Intro");

  // Track active chapter & right-edge dot position via rAF
  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));

      const scaleEl = scaleRef.current;
      if (scaleEl && dotRef.current && labelRef.current) {
        const trackH = scaleEl.clientHeight - 24;
        const y = 12 + ratio * Math.max(1, trackH);
        dotRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
        labelRef.current.style.transform = `translate3d(0, ${(y - 10).toFixed(1)}px, 0)`;
        scaleEl.setAttribute("aria-valuenow", String(Math.round(ratio * 100)));
      }

      // Compute active chapter from registered section elements
      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-chapter]"));
      if (sections.length > 0) {
        const triggerY = window.innerHeight * 0.36;
        let current = sections[0].dataset.chapter || "Intro";
        for (const section of sections) {
          const rect = section.getBoundingClientRect();
          if (rect.top <= triggerY) {
            current = section.dataset.chapter || current;
          }
        }
        if (current !== prevChapterRef.current) {
          prevChapterRef.current = current;
          setActiveChapter(current);
          if (window.scrollY > 40) {
            playSound("chapter");
          }
        }
      } else if (chapters[0]?.label && chapters[0].label !== prevChapterRef.current) {
        prevChapterRef.current = chapters[0].label;
        setActiveChapter(chapters[0].label);
      }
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
  }, [chapters, pathname, setActiveChapter]);

  // Draggable right-edge scale scrubbing
  useEffect(() => {
    const scaleEl = scaleRef.current;
    if (!scaleEl) return;

    let dragging = false;

    const scrubToClientY = (clientY: number) => {
      const rect = scaleEl.getBoundingClientRect();
      const ratio = Math.min(1, Math.max(0, (clientY - rect.top) / Math.max(1, rect.height)));
      const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
      window.scrollTo({ top: ratio * maxScroll, behavior: "auto" });
    };

    const onPointerDown = (e: PointerEvent) => {
      dragging = true;
      scaleEl.dataset.dragging = "true";
      scaleEl.setPointerCapture(e.pointerId);
      playSound("grab");
      unlockDiscovery("scale");
      scrubToClientY(e.clientY);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging) return;
      scrubToClientY(e.clientY);
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      delete scaleEl.dataset.dragging;
      try {
        scaleEl.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore if not captured
      }
    };

    scaleEl.addEventListener("pointerdown", onPointerDown);
    scaleEl.addEventListener("pointermove", onPointerMove);
    scaleEl.addEventListener("pointerup", onPointerUp);
    scaleEl.addEventListener("pointercancel", onPointerUp);

    return () => {
      scaleEl.removeEventListener("pointerdown", onPointerDown);
      scaleEl.removeEventListener("pointermove", onPointerMove);
      scaleEl.removeEventListener("pointerup", onPointerUp);
      scaleEl.removeEventListener("pointercancel", onPointerUp);
    };
  }, [unlockDiscovery]);

  return (
    <>
      {/* Left-edge pixel ruler (hero vertical scale, desktop) */}
      <aside
        aria-hidden="true"
        className="menu-chrome-fade pointer-events-none fixed top-0 left-0 z-30 hidden h-[100dvh] w-8 select-none lg:block"
      >
        <div className="relative h-full w-full">
          {Array.from({ length: 108 }, (_, idx) => {
            const px = idx * 8;
            if (px === 0 || px > 840) return null;
            const isMajor = px % 64 === 0;
            const isMid = !isMajor && px % 32 === 0;
            return (
              <div
                key={px}
                style={{ top: `${px}px` }}
                className="absolute left-0 flex items-center"
              >
                <span
                  className={`block h-[1px] bg-[var(--ink)] ${
                    isMajor ? "w-3.5 opacity-45" : isMid ? "w-2 opacity-25" : "w-1 opacity-15"
                  }`}
                />
                {isMajor && LEFT_MARKERS.includes(px) && (
                  <span className="ml-1 font-mono text-[9px] leading-none text-[var(--steel)]">
                    {px}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      </aside>

      {/* Right-edge draggable scroll scale (desktop & mobile) */}
      <aside
        aria-label="Scroll chapter scale"
        className="menu-chrome-fade fixed top-[calc(var(--nav-h)+env(safe-area-inset-top)+8px)] end-[max(0.25rem,env(safe-area-inset-right))] bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 w-7 select-none"
      >
        <div
          ref={scaleRef}
          role="slider"
          aria-label="Page scroll position"
          aria-orientation="vertical"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={0}
          aria-valuetext={activeChapter}
          tabIndex={0}
          onKeyDown={(e) => {
            const behavior: ScrollBehavior = prefersReducedMotion ? "auto" : "smooth";
            if (e.key === "ArrowDown" || e.key === "PageDown") {
              e.preventDefault();
              window.scrollBy({ top: window.innerHeight * 0.45, behavior });
              unlockDiscovery("scale");
            } else if (e.key === "ArrowUp" || e.key === "PageUp") {
              e.preventDefault();
              window.scrollBy({ top: -window.innerHeight * 0.45, behavior });
              unlockDiscovery("scale");
            } else if (e.key === "Home") {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior });
              unlockDiscovery("scale");
            } else if (e.key === "End") {
              e.preventDefault();
              window.scrollTo({ top: document.documentElement.scrollHeight, behavior });
              unlockDiscovery("scale");
            }
          }}
          className="has-scale relative flex h-full w-full touch-none cursor-ns-resize flex-col items-end justify-between py-3 pe-1.5"
        >
          {RIGHT_TICKS.map((tick) => {
            const isMajor = tick % 8 === 0;
            const isMid = !isMajor && tick % 4 === 0;
            return (
              <span
                key={tick}
                className={`block h-[1px] bg-[var(--ink)] ${
                  isMajor ? "w-3.5 opacity-45" : isMid ? "w-2 opacity-25" : "w-1 opacity-15"
                }`}
              />
            );
          })}

          {/* Active red tracking dot */}
          <div
            ref={dotRef}
            className="pointer-events-none absolute top-0 end-1 h-2 w-2 rounded-full bg-[var(--accent)]"
            style={{ transform: "translate3d(0, 12px, 0)" }}
          />

          {/* Floating mono chapter pill (reveals on scale hover/focus/drag) */}
          <div
            ref={labelRef}
            className="scale-label pointer-events-none absolute top-0 end-7 hidden rounded-[4px] border border-[var(--line)] bg-[var(--paper)]/92 px-1.5 py-0.5 font-mono text-[10px] whitespace-nowrap text-[var(--ink)] backdrop-blur-sm md:block"
            style={{ transform: "translate3d(0, 2px, 0)" }}
          >
            {activeChapter}
          </div>
        </div>
      </aside>
    </>
  );
}
