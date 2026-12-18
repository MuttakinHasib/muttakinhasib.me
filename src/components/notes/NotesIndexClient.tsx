"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { notes, type NoteSlug } from "@/data/notes";
import { NoteDiagram } from "@/components/showcases/NoteDiagrams";
import { MeasureFrame } from "@/components/motion/MeasureFrame";
import { HoverLens } from "@/components/motion/HoverLens";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { usePortfolio } from "@/components/providers/PortfolioProvider";

export function NotesIndexClient() {
  const { prefersReducedMotion } = usePortfolio();
  const listRef = useRef<HTMLDivElement | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);
  const [hoveredSlug, setHoveredSlug] = useState<NoteSlug | null>(null);

  useEffect(() => {
    const list = listRef.current;
    const preview = previewRef.current;
    if (!list || !preview || prefersReducedMotion) return;

    const finePointer = window.matchMedia?.("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer) return;

    let raf = 0;
    let x = 0;
    let y = 0;

    const paint = () => {
      raf = 0;
      preview.style.transform = `translate3d(${(x - 100).toFixed(1)}px, ${(y - 100).toFixed(1)}px, 0)`;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x = e.clientX;
      y = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    };

    list.addEventListener("pointermove", onPointerMove, { passive: true });
    return () => {
      list.removeEventListener("pointermove", onPointerMove);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [prefersReducedMotion]);

  return (
    <>
      {/* Metic .jidx-guide vertical red rule index list with floating circular preview */}
      <section data-chapter="Index" className="border-t border-[var(--line)] py-16">
        <div className="shell">
          <div className="mb-8 flex items-center justify-between">
            <span className="label text-[var(--steel)]">Index</span>
            <span className="measure tabular-nums text-[var(--steel)]">
              {String(notes.length).padStart(2, "0")} {notes.length === 1 ? "note" : "notes"}
            </span>
          </div>

          {notes.length === 0 ? (
            <p className="border-y border-[var(--line)] py-10 text-sm text-[var(--ink-2)]">
              No notes published yet.
            </p>
          ) : (
            <div
              ref={listRef}
              onPointerLeave={() => setHoveredSlug(null)}
              className="relative divide-y divide-[var(--line)] border-y border-[var(--line)] pl-5 md:pl-8"
            >
              {/* Vertical red guide rule */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-0 bottom-0 left-0 w-[2px] bg-[var(--accent)]"
              />

              {notes.map((note) => (
                <Link
                  key={note.slug}
                  href={`/notes/${note.slug}`}
                  onPointerEnter={(e) => {
                    if (e.pointerType === "mouse") setHoveredSlug(note.slug);
                  }}
                  className="group pressable grid items-baseline gap-3 py-6 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-deep)] md:grid-cols-12"
                >
                  <span className="measure text-[var(--accent-deep)] md:col-span-2">{note.index}</span>
                  <span className="display-4 text-[var(--ink)] transition-colors group-hover:text-[var(--accent-deep)] md:col-span-6">
                    {note.title}
                  </span>
                  <span className="measure text-[var(--steel)] md:col-span-2">{note.category}</span>
                  <span className="measure inline-flex items-center justify-end gap-1 text-right text-[var(--steel)] md:col-span-2">
                    <span>{note.readTime}</span>
                    <ArrowUpRightIcon
                      size={12}
                      className="transition-transform duration-200 ease-[var(--ease-lens)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-0.5 motion-reduce:transform-none"
                    />
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Floating circular 200x200 .journal-preview */}
        <div
          ref={previewRef}
          aria-hidden="true"
          className={`pointer-events-none fixed top-0 left-0 z-[75] hidden h-[200px] w-[200px] overflow-hidden rounded-full border-2 border-[var(--accent)] bg-[var(--paper)] shadow-2xl transition-opacity duration-200 md:block ${
            hoveredSlug ? "opacity-100" : "opacity-0"
          }`}
        >
          {hoveredSlug && <NoteDiagram slug={hoveredSlug} />}
        </div>
      </section>

      {/* 3-col 4:3 Crop-Marked Grid */}
      <section data-chapter="Notes" className="border-t border-[var(--line)] py-20">
        <div className="shell">
          <ul className="grid gap-10 md:grid-cols-3 md:gap-6">
            {notes.map((note, idx) => (
              <li key={note.slug} className="group">
                <ScrollReveal assemble delayMs={idx * 90}>
                  <MeasureFrame>
                    <div className="block">
                      <div className="relative aspect-[4/3] overflow-visible rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper)]">
                        <span aria-hidden="true" className="cx-v pointer-events-none absolute -top-5 left-0 h-5 w-[1px] bg-[var(--accent)]" />
                        <span aria-hidden="true" className="cx-h pointer-events-none absolute top-0 -left-3 h-[1px] w-3 bg-[var(--accent)] sm:-left-5 sm:w-5" />
                        <span aria-hidden="true" className="cx-v pointer-events-none absolute -top-5 right-0 h-5 w-[1px] bg-[var(--accent)]" />
                        <span aria-hidden="true" className="cx-h pointer-events-none absolute top-0 -right-3 h-[1px] w-3 bg-[var(--accent)] sm:-right-5 sm:w-5" />
                        <span aria-hidden="true" className="cx-v pointer-events-none absolute right-0 -bottom-5 h-5 w-[1px] bg-[var(--accent)]" />
                        <span aria-hidden="true" className="cx-h pointer-events-none absolute -right-3 bottom-0 h-[1px] w-3 bg-[var(--accent)] sm:-right-5 sm:w-5" />

                        <span className="cx-label measure absolute -top-5 right-0 text-[10px] text-[var(--steel)]">
                          {note.cropLabel}
                        </span>

                        <div className="cx-body-clip h-full w-full overflow-hidden rounded-[var(--radius-media)]">
                          <HoverLens className="h-full w-full">
                            <div className="hover-lens-zoom h-full w-full">
                              <NoteDiagram slug={note.slug} />
                            </div>
                          </HoverLens>
                        </div>
                      </div>

                      <Link
                        href={`/notes/${note.slug}`}
                        className="cx-rise mt-4 block space-y-2 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-deep)]"
                      >
                        <div className="measure flex items-center gap-3 text-[var(--steel)]">
                          <span className="text-[var(--accent-deep)]">{note.category}</span>
                          <span>{note.dateLabel}</span>
                          <span>· {note.readTime}</span>
                        </div>
                        <h2 className="display-4 text-[var(--ink)] transition-colors group-hover:text-[var(--accent-deep)]">
                          {note.title}
                        </h2>
                        <p className="text-sm leading-relaxed text-[var(--ink-2)]">{note.summary}</p>
                      </Link>
                    </div>
                  </MeasureFrame>
                </ScrollReveal>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
