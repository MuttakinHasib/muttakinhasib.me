"use client";

import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { principles } from "@/data/profile";
import { usePortfolio } from "@/components/providers/PortfolioProvider";
import { ScrollReveal } from "@/components/motion/ScrollReveal";

gsap.registerPlugin(ScrollTrigger);

const STANCE_STATEMENT =
  "I build AI products and interactive systems that land in the first moment and hold up in the second. Craft on the outside, clean architecture underneath.";

export function StanceSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const { prefersReducedMotion } = usePortfolio();

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    const words = Array.from(section.querySelectorAll<HTMLSpanElement>(".scrub-word"));
    if (words.length === 0) return;

    if (prefersReducedMotion) {
      words.forEach((w) => w.classList.add("is-on"));
      return;
    }

    const trigger = ScrollTrigger.create({
      trigger: section,
      start: "top 72%",
      end: "center 45%",
      scrub: true,
      onUpdate: (self) => {
        const lit = Math.round(self.progress * words.length);
        words.forEach((word, idx) => {
          word.classList.toggle("is-on", idx < lit);
        });
      },
    });

    return () => {
      trigger.kill();
    };
  }, [prefersReducedMotion]);

  const words = STANCE_STATEMENT.split(" ");

  return (
    <section
      id="stance"
      ref={sectionRef}
      data-chapter="Stance"
      className="border-t border-[var(--line)] py-24 md:py-40"
    >
      <div className="shell space-y-16 md:space-y-24">
        <div>
          <div className="label mb-6 text-[var(--steel)]">Stance</div>
          <h2
            aria-label={STANCE_STATEMENT}
            data-x="Stance"
            data-x-font="true"
            data-note="Word-by-word contrast scrub anchored to ScrollTrigger."
            className="display-2 max-w-[24ch]"
          >
            {words.map((word, idx) => (
              <React.Fragment key={`${word}-${idx}`}>
                <span className={`scrub-word ${prefersReducedMotion ? "is-on" : ""}`}>{word}</span>
                {idx < words.length - 1 ? " " : ""}
              </React.Fragment>
            ))}
          </h2>
        </div>

        {/* 4-column principle grid with top 1px hairlines & 70ms stagger */}
        <ul className="grid gap-x-12 gap-y-10 md:grid-cols-2 lg:grid-cols-4">
          {principles.map((item, idx) => (
            <li
              key={item.index}
              data-x={`Principle ${item.index}`}
              data-note={item.title}
              className="group"
            >
              <ScrollReveal
                variant="up"
                delayIndex={idx}
                className="rule pt-5 transition-colors duration-200 group-hover:border-[var(--accent)]"
              >
                <div className="measure text-[var(--accent-deep)]">{item.index}</div>
                <h3
                  data-x="Heading"
                  data-x-font="true"
                  className="display-4 mt-3 text-[var(--ink)]"
                >
                  {item.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-2)]">{item.body}</p>
              </ScrollReveal>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
