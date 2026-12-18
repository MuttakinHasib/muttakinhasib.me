import React from "react";
import Link from "next/link";
import { notes } from "@/data/notes";
import { NoteDiagram } from "@/components/showcases/NoteDiagrams";
import { ScrollReveal } from "@/components/motion/ScrollReveal";
import { MeasureFrame } from "@/components/motion/MeasureFrame";
import { HoverLens } from "@/components/motion/HoverLens";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { Magnetic } from "@/components/motion/Magnetic";
import { ArrowUpRightIcon } from "@/components/ui/Icons";

export function NotesPreviewSection() {
  return (
    <section data-chapter="Notes" className="border-t border-[var(--line)] py-24 md:py-32">
      <div className="shell">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="label mb-3 text-[var(--steel)]">Notes</div>
            <KineticHeading
              as="h2"
              text="From the notes."
              data-x="Heading"
              data-x-font="true"
              className="display-2 text-[var(--ink)]"
            />
          </div>

          <Magnetic strength={0.18}>
            <Link
              href="/notes"
              data-x="Button"
              className="nav-item pressable group inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[var(--line)] px-4 font-mono text-xs text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/45 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--paper-2)]/60"
            >
              <span>All notes</span>
              <ArrowUpRightIcon
                size={12}
                className="transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-y-0.5 motion-reduce:transform-none"
              />
            </Link>
          </Magnetic>
        </div>

        <ul className="grid gap-8 md:grid-cols-3 md:gap-6">
          {notes.map((note, idx) => (
            <li key={note.slug} className="group" data-x="Note" data-note={note.summary}>
              <ScrollReveal assemble delayMs={idx * 90}>
                <MeasureFrame>
                  <Link
                    href={`/notes/${note.slug}`}
                    className="block rounded-[var(--radius-media)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-deep)]"
                  >
                    {/* 4:3 card with animated registration/crop lines + HoverLens */}
                    <div className="relative aspect-[4/3] overflow-visible rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper)]">
                      {/* Animated red registration crop marks */}
                      <span
                        aria-hidden="true"
                        className="cx-v pointer-events-none absolute -top-5 left-0 h-5 w-[1px] bg-[var(--accent)]"
                      />
                      <span
                        aria-hidden="true"
                        className="cx-h pointer-events-none absolute top-0 -left-5 h-[1px] w-5 bg-[var(--accent)]"
                      />
                      <span
                        aria-hidden="true"
                        className="cx-v pointer-events-none absolute -top-5 right-0 h-5 w-[1px] bg-[var(--accent)]"
                      />
                      <span
                        aria-hidden="true"
                        className="cx-h pointer-events-none absolute top-0 -right-5 h-[1px] w-5 bg-[var(--accent)]"
                      />
                      <span
                        aria-hidden="true"
                        className="cx-v pointer-events-none absolute -bottom-5 left-0 h-5 w-[1px] bg-[var(--accent)]"
                      />
                      <span
                        aria-hidden="true"
                        className="cx-h pointer-events-none absolute bottom-0 -left-5 h-[1px] w-5 bg-[var(--accent)]"
                      />
                      <span
                        aria-hidden="true"
                        className="cx-v pointer-events-none absolute right-0 -bottom-5 h-5 w-[1px] bg-[var(--accent)]"
                      />
                      <span
                        aria-hidden="true"
                        className="cx-h pointer-events-none absolute -right-5 bottom-0 h-[1px] w-5 bg-[var(--accent)]"
                      />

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

                    <div className="cx-rise mt-4 space-y-2">
                      <div className="measure flex items-center gap-3 text-[var(--steel)]">
                        <span className="text-[var(--accent-deep)]">{note.category}</span>
                        <span>{note.dateLabel}</span>
                      </div>
                      <h3 className="display-4 text-[var(--ink)] transition-colors duration-300 ease-[var(--ease-lens)] group-hover:text-[var(--accent-deep)]">
                        {note.title}
                      </h3>
                      <p className="line-clamp-3 text-sm leading-relaxed text-[var(--ink-2)]">
                        {note.summary}
                      </p>
                    </div>
                  </Link>
                </MeasureFrame>
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
