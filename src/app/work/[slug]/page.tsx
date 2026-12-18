import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { caseStudies, getCaseStudy, getNextCaseStudy } from "@/data/case-studies";
import { getCanonicalOrigin } from "@/lib/origin";
import { profile } from "@/data/profile";
import { CaseStudyShowcase } from "@/components/showcases/CaseStudyShowcase";
import { ArchitectureBlueprintGrid } from "@/components/showcases/ArchitectureBlueprintGrid";
import { AppBuilderDeepDives } from "@/components/showcases/AppBuilderShowcase";
import { CocodingDatabaseStudio } from "@/components/showcases/CocodingDatabaseStudio";
import { HashmatoRequestTracer } from "@/components/showcases/HashmatoRequestTracer";
import { IgotAgentRewirer } from "@/components/showcases/IgotAgentRewirer";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { PillButton } from "@/components/ui/PillButton";
import { ArrowUpRightIcon } from "@/components/ui/Icons";
import { BrowserBar } from "@/components/ui/BrowserBar";

export function generateStaticParams() {
  return caseStudies.map((study) => ({ slug: study.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) return { title: "Case Study" };

  return {
    title: study.title,
    description: study.seoDescription,
    alternates: {
      canonical: `/work/${study.slug}`,
    },
    openGraph: {
      type: "article",
      url: `/work/${study.slug}`,
      title: `${study.title} · Hasib`,
      description: study.seoDescription,
    },
  };
}

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const study = getCaseStudy(slug);
  if (!study) {
    notFound();
  }

  const nextStudy = getNextCaseStudy(study.slug);
  const origin = getCanonicalOrigin();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: study.title,
        description: study.seoDescription,
        url: `${origin}/work/${study.slug}`,
        author: {
          "@type": "Person",
          name: profile.name,
          url: origin,
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: origin },
          { "@type": "ListItem", position: 2, name: "Work", item: `${origin}/work` },
          { "@type": "ListItem", position: 3, name: study.title, item: `${origin}/work/${study.slug}` },
        ],
      },
    ],
  };

  return (
    <article className="pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* 1. Hero: Eyebrow + Kinetic H1 + 12-col Summary & Visit Site CTA (metic.studio structure) */}
      <section
        data-chapter={study.shortTitle}
        className="shell pb-10 pt-[calc(var(--nav-h)+3rem)] md:pt-[calc(var(--nav-h)+5rem)]"
      >
        <nav aria-label="Breadcrumb" className="measure">
          <ol className="flex flex-wrap items-center gap-2.5 text-[var(--steel)]">
            <li>
              <Link
                href="/work"
                className="pressable group inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[var(--line)] bg-[var(--paper-2)]/60 py-1 pr-3.5 pl-2.5 font-mono text-[11px] leading-none text-[var(--ink)] transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/35 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent-deep)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-deep)]"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 16 16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="shrink-0 transition-transform duration-200 ease-[var(--ease-lens)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-x-0.5 motion-reduce:transform-none"
                >
                  <path d="M12.5 8H3.5M7 4.5L3.5 8 7 11.5" />
                </svg>
                <span>Work</span>
              </Link>
            </li>
            <li aria-hidden="true" className="text-[var(--line)]">
              /
            </li>
            <li aria-current="page" className="flex items-center gap-2">
              <span className="tabular-nums text-[var(--accent-deep)]">{study.index}</span>
              <span className="text-[var(--ink)]">{study.company}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{study.period}</span>
            </li>
          </ol>
        </nav>

        <KineticHeading
          as="h1"
          text={study.title}
          entrance
          data-x="Heading"
          data-x-font="true"
          data-x-color="true"
          data-note={`${study.company} — ${study.role}`}
          className="display-1 mt-4 max-w-[16ch] text-[var(--ink)]"
        />

        <div className="mt-8 grid gap-8 md:grid-cols-12 md:items-end">
          <p className="lead max-w-[44ch] text-[var(--ink-2)] md:col-span-7">
            {study.summary}
          </p>

          <div className="md:col-span-5 md:justify-self-end">
            <PillButton
              href={study.liveUrl}
              external
              variant="secondary"
              data-x="Button"
              data-note="At least 44 pixels tall. Opens the live shipped product."
            >
              Visit the site
            </PillButton>
          </div>
        </div>
      </section>

      {/* 2. Lead Browser Frame (metic.studio edge-to-edge presentation) */}
      <div className="shell">
        {study.slug === "generative-fill" ? (
          <CaseStudyShowcase slug={study.slug} mode="expanded" />
        ) : (
          <div
            data-x="Cover"
            data-note="Interactive reconstruction of the shipped product."
            className="overflow-hidden rounded-[12px] border border-[var(--line)] bg-[var(--paper-2)]"
          >
            <BrowserBar label={study.liveLabel} href={study.liveUrl} />

            <div className="frame-bleed">
              <CaseStudyShowcase slug={study.slug} mode="expanded" />
            </div>
          </div>
        )}
      </div>

      {/* 3. 12-Col Sticky Metadata Sidebar + KPI Figures + Editorial Narrative */}
      <section
        data-chapter="Overview"
        className="shell mt-14 grid gap-12 md:mt-24 md:grid-cols-12"
      >
        {/* Left 4 columns: sticky <dl> metadata matching metic.studio */}
        <aside className="md:col-span-4">
          <dl className="grid gap-5 md:sticky md:top-[calc(var(--nav-h)+1.5rem)]">
            <div className="rule pt-3">
              <dt className="label text-[var(--steel)]">Client / Company</dt>
              <dd className="mt-1 text-[0.98rem] text-[var(--ink)]">{study.company}</dd>
            </div>

            <div className="rule pt-3">
              <dt className="label text-[var(--steel)]">Role</dt>
              <dd className="mt-1 text-[0.98rem] text-[var(--ink)]">{study.role}</dd>
            </div>

            <div className="rule pt-3">
              <dt className="label text-[var(--steel)]">Period</dt>
              <dd className="mt-1 font-mono text-xs tabular-nums text-[var(--ink)]">
                {study.period}
              </dd>
            </div>

            <div className="rule pt-3">
              <dt className="label text-[var(--steel)]">Location</dt>
              <dd className="mt-1 text-[0.98rem] text-[var(--ink)]">{study.location}</dd>
            </div>

            <div className="rule pt-3">
              <dt className="label text-[var(--steel)]">Website</dt>
              <dd className="mt-1">
                <a
                  href={study.liveUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 text-[0.98rem] text-[var(--ink)] underline decoration-[var(--line)] underline-offset-4 transition-colors [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--accent-deep)] [@media(hover:hover)_and_(pointer:fine)]:hover:decoration-[var(--accent-deep)]"
                >
                  <span>{study.liveLabel}</span>
                  <ArrowUpRightIcon size={13} />
                </a>
              </dd>
            </div>

            <div className="rule pt-3">
              <dt className="label text-[var(--steel)]">Scope</dt>
              <dd className="mt-1 text-[0.95rem] leading-relaxed text-[var(--ink-2)]">
                {study.disciplines.join(", ")}
              </dd>
            </div>

            <div className="rule pt-3">
              <dt className="label text-[var(--steel)]">Technology</dt>
              <dd className="mt-2 flex flex-wrap gap-1.5">
                {study.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-full border border-[var(--line)] px-2.5 py-0.5 text-xs text-[var(--ink)]"
                  >
                    {tech}
                  </span>
                ))}
              </dd>
            </div>

            <div className="rule pt-3">
              <dt className="label text-[var(--steel)]">Scale context</dt>
              <dd className="mt-1 text-xs leading-relaxed text-[var(--steel)]">
                {study.companyContext}
              </dd>
            </div>
          </dl>
        </aside>

        {/* Right 8 columns: 3 KPI Figures + Flowing Editorial Narrative */}
        <div className="md:col-span-8">
          <ul className="mb-12 grid grid-cols-2 gap-6 md:grid-cols-3">
            {study.heroMetrics.map((metric) => (
              <li
                key={metric.label}
                data-x="Figure"
                data-note={metric.context}
                className="rule pt-4"
              >
                <div className="display-2 tabular-nums text-[var(--ink)]">
                  {metric.value}
                </div>
                <div className="measure mt-2 text-[var(--steel)]">{metric.label}</div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--steel)]">
                  {metric.context}
                </p>
              </li>
            ))}
          </ul>

          <div className="max-w-[68ch] space-y-12 text-[1.0625rem] leading-[1.65] text-[var(--ink)]">
            <section className="space-y-4">
              <h2 className="font-display text-[clamp(1.5rem,2.2vw,2rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink)]">
                Overview
              </h2>
              {study.overview.map((p) => (
                <p key={p} className="text-[var(--ink-2)]">
                  {p}
                </p>
              ))}
            </section>

            <section className="space-y-4">
              <h2 className="font-display text-[clamp(1.5rem,2.2vw,2rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink)]">
                The starting point
              </h2>
              {study.context.map((p) => (
                <p key={p} className="text-[var(--ink-2)]">
                  {p}
                </p>
              ))}
            </section>

            <section className="space-y-4">
              <h2 className="font-display text-[clamp(1.5rem,2.2vw,2rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink)]">
                What I built
              </h2>
              <ul className="space-y-3">
                {study.built.map((item) => (
                  <li key={item} className="flex gap-3 text-[0.98rem] leading-[1.6] text-[var(--ink-2)]">
                    <span
                      aria-hidden="true"
                      className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            {study.led && (
              <section className="space-y-4">
                <h2 className="font-display text-[clamp(1.5rem,2.2vw,2rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink)]">
                  What I led
                </h2>
                <ul className="space-y-3">
                  {study.led.map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 text-[0.98rem] leading-[1.6] text-[var(--ink-2)]"
                    >
                      <span
                        aria-hidden="true"
                        className="mt-2.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--ink)]"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </div>

          {study.slug === "app-builder" && (
            <section className="rule mt-16 space-y-10 pt-10 md:mt-24">
              <div className="max-w-[68ch] space-y-3">
                <p className="label text-[var(--steel)]">Inside the canvas</p>
                <h2 className="font-display text-[clamp(1.5rem,2.2vw,2rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink)]">Interaction deep dives</h2>
                <p className="text-[var(--ink-2)]">
                  Select nodes and hover Build App in the cover above, then try the three interactions below. Everything is live: drag, zoom and click.
                </p>
              </div>
              <AppBuilderDeepDives />
            </section>
          )}

          {study.slug === "cocoding" && (
            <section className="rule mt-16 space-y-8 pt-10 md:mt-24">
              <div className="max-w-[68ch] space-y-3">
                <p className="label text-[var(--steel)]">Inside the IDE</p>
                <h2 className="font-display text-[clamp(1.5rem,2.2vw,2rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink)]">Database Explorer</h2>
                <p className="text-[var(--ink-2)]">
                  The Database Explorer lets people look inside their app&apos;s database without
                  leaving the IDE. It connects over its own WebSocket and opens each view as an
                  editor tab: a filterable, paginated table with a record editor, a SQL editor that
                  runs on Cmd/Ctrl + Enter and keeps a query history, and a schema diagram that ELK
                  lays out top-down, with search, reset, and PNG or SVG export. I wrote all of it.
                </p>
              </div>
              <CocodingDatabaseStudio />
            </section>
          )}

          {study.slug === "hashmato" && (
            <section className="rule mt-16 space-y-8 pt-10 md:mt-24">
              <div className="max-w-[68ch] space-y-3">
                <p className="label text-[var(--steel)]">Inside the backend</p>
                <h2 className="font-display text-[clamp(1.5rem,2.2vw,2rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink)]">
                  Multi-tenant request routing
                </h2>
                <p className="text-[var(--ink-2)]">
                  Every tenant resolves its own payment adapter, delivery partner, pricing schedule,
                  and PostgreSQL database through the same NestJS service interfaces.
                </p>
              </div>
              <HashmatoRequestTracer />
            </section>
          )}

          {study.slug === "igot" && (
            <section className="rule mt-16 space-y-8 pt-10 md:mt-24">
              <div className="max-w-[68ch] space-y-3">
                <p className="label text-[var(--steel)]">Inside the graph engine</p>
                <h2 className="font-display text-[clamp(1.5rem,2.2vw,2rem)] font-medium leading-[1.15] tracking-[-0.02em] text-[var(--ink)]">
                  Edge-to-execution sync
                </h2>
                <p className="text-[var(--ink-2)]">
                  In iGOT.ai Studio, the canvas is the program. Rewiring edges recomputes the
                  topological run order immediately, refuses cycles, and reconciles optimistic nodes
                  with the backend.
                </p>
              </div>
              <IgotAgentRewirer />
            </section>
          )}
        </div>
      </section>

      {/* 4. Architecture Blueprints + Challenges + Decisions + Measured Outcomes */}
      <section data-chapter="Decisions" className="shell mt-16 space-y-20 md:mt-28">
        <div className="rule pt-12">
          <ArchitectureBlueprintGrid slug={study.slug} />
        </div>

        <div className="rule pt-12">
          <p className="label mb-3 text-[var(--steel)]">Problem space</p>
          <KineticHeading
            as="h2"
            text="Challenges"
            className="display-2 mb-10 text-[var(--ink)]"
          />
          <div className="grid gap-8 md:grid-cols-3">
            {study.challenges.map((ch) => (
              <div key={ch.title} className="rule pt-4">
                <h3 className="font-display text-xl font-medium tracking-[-0.015em] text-[var(--ink)]">
                  {ch.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[var(--ink-2)]">{ch.body}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rule pt-12">
          <p className="label mb-3 text-[var(--steel)]">Architecture</p>
          <KineticHeading
            as="h2"
            text="Decisions & implementation"
            className="display-2 mb-10 text-[var(--ink)]"
          />
          <div className="grid gap-8 md:grid-cols-2">
            {study.decisions.map((dec) => (
              <div key={dec.title} className="rule pt-4">
                <h3 className="font-display text-xl font-medium tracking-[-0.015em] text-[var(--ink)]">
                  {dec.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--ink-2)]">{dec.body}</p>
              </div>
            ))}
          </div>

          {study.implementation.length > 0 && (
            <div className="mt-14">
              <p className="label mb-6 text-[var(--steel)]">Selected implementation details</p>
              <div className="grid gap-8 md:grid-cols-3">
                {study.implementation.map((impl) => (
                  <div key={impl.title} className="rule pt-4">
                    <h3 className="font-display text-lg font-medium tracking-[-0.015em] text-[var(--ink)]">
                      {impl.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--ink-2)]">{impl.body}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="rule pt-12">
          <p className="label mb-8 text-[var(--steel)]">Measured outcomes &amp; honest context</p>
          <ul className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {study.outcomes.map((out) => (
              <li key={out.label} data-x="Figure" className="rule pt-4">
                <div className="display-3 tabular-nums text-[var(--ink)]">{out.value}</div>
                <div className="mt-1.5 text-sm font-medium text-[var(--ink)]">{out.label}</div>
                <p className="mt-2 text-xs leading-relaxed text-[var(--steel)]">{out.context}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* 5. Next Case Study Full-Width Editorial Link (exact metic.studio pattern) */}
      <section data-chapter="Next" className="shell mt-24 md:mt-40">
        <Link
          href={`/work/${nextStudy.slug}`}
          data-x="Next case study"
          className="pressable group rule flex items-end justify-between gap-6 pt-8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-deep)]"
        >
          <div className="min-w-0">
            <p className="measure text-[var(--steel)]">Next case study</p>
            <KineticHeading
              as="span"
              text={nextStudy.title}
              className="display-2 mt-2 block text-[var(--ink)] transition-colors duration-300 group-hover:text-[var(--accent-deep)] group-focus-visible:text-[var(--accent-deep)]"
            />
          </div>

          <span
            aria-hidden="true"
            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--ink)] text-[var(--paper)] transition-transform duration-240 ease-[var(--ease-lens)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:scale-105 group-focus-visible:scale-105 motion-reduce:transform-none"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="transition-transform duration-240 ease-[var(--ease-lens)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:rotate-45 group-focus-visible:rotate-45 motion-reduce:transform-none"
            >
              <path d="M4.5 11.5L11.5 4.5M5.5 4.5h6v6" />
            </svg>
          </span>
        </Link>
      </section>
    </article>
  );
}
