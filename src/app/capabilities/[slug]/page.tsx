import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { capabilities, getCapabilityBySlug } from "@/data/capabilities";
import { getCaseStudy } from "@/data/case-studies";
import { CapabilitySketch } from "@/components/showcases/CapabilitySketch";
import { CapabilityMicroDemo } from "@/components/showcases/CapabilityMicroDemos";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { PillButton } from "@/components/ui/PillButton";
import { ArrowLeftIcon, ArrowRightIcon } from "@/components/ui/Icons";
import { ContactCtaSection } from "@/components/home/ContactCtaSection";

interface CapabilityDetailPageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return capabilities.map((cap) => ({ slug: cap.slug }));
}

export async function generateMetadata({
  params,
}: CapabilityDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const cap = getCapabilityBySlug(slug);
  if (!cap) return { title: "Capability" };

  return {
    title: cap.title,
    description: `${cap.summary} ${cap.detail}`,
    alternates: {
      canonical: `/capabilities/${cap.slug}`,
    },
    openGraph: {
      url: `/capabilities/${cap.slug}`,
      title: `${cap.title} · Hasib`,
      description: `${cap.summary} ${cap.detail}`,
    },
  };
}

export default async function CapabilityDetailPage({ params }: CapabilityDetailPageProps) {
  const { slug } = await params;
  const cap = getCapabilityBySlug(slug);
  if (!cap) notFound();

  const currentIdx = capabilities.findIndex((c) => c.slug === cap.slug);
  const prevCap = capabilities[(currentIdx - 1 + capabilities.length) % capabilities.length];
  const nextCap = capabilities[(currentIdx + 1) % capabilities.length];

  const relatedStudies = cap.caseStudySlugs
    .map((studySlug) => getCaseStudy(studySlug))
    .filter((study): study is NonNullable<typeof study> => Boolean(study));

  return (
    <div className="pt-[calc(var(--nav-h)+2.5rem)]">
      {/* Hero section modeled on metic.studio/en/services/[slug] */}
      <section data-chapter={cap.shortTitle} className="shell pb-20 md:pb-28">
        <Link
          href="/capabilities"
          className="link measure pressable group mb-10 inline-flex min-h-[44px] items-center gap-2 text-[var(--steel)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--ink)]"
        >
          <ArrowLeftIcon
            size={12}
            className="transition-transform duration-200 ease-[var(--ease-lens)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-x-0.5 motion-reduce:transform-none"
          />
          <span>All capabilities</span>
        </Link>

        <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left 7 cols: title, positioning & CTAs */}
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-3">
              <span className="measure font-medium text-[var(--accent-deep)]">
                {cap.index} / 08
              </span>
              <span className="measure text-[var(--steel)]">{cap.proofMetric}</span>
            </div>

            <KineticHeading
              as="h1"
              text={cap.title}
              entrance
              data-x="Heading"
              data-x-font="true"
              className="display-1 text-[var(--ink)]"
            />

            <p className="lead max-w-[44ch]">{cap.detail}</p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <PillButton href="/start-project" variant="primary" data-x="Button">
                Start a project
              </PillButton>
              <PillButton href="/work" variant="secondary" data-x="Button">
                See shipped work
              </PillButton>
            </div>
          </div>

          {/* Right 5 cols: Large metic.studio .service-sheet with autoplay DrawSVG Sketch */}
          <div className="lg:col-span-5">
            <div
              data-x={`Sketch ${cap.index}`}
              className="service-sheet aspect-[5/4] w-full px-10 py-12"
            >
              <span className="service-sheet-label measure text-[var(--steel)]">
                Sketch {cap.index}
              </span>
              <CapabilitySketch
                slug={cap.slug}
                mode="autoplay"
                className="max-w-[360px]"
              />
              <span className="service-sheet-scale measure text-[var(--steel)]">1 : 1</span>
            </div>
          </div>
        </div>
      </section>

      {/* Deliverables & Interactive Spec */}
      <section data-chapter="Scope" className="border-t border-[var(--line)] py-20 md:py-28">
        <div className="shell grid gap-14 lg:grid-cols-12">
          <div className="space-y-8 lg:col-span-7">
            <div>
              <div className="label mb-3 text-[var(--steel)]">What gets built</div>
              <KineticHeading
                as="h2"
                text="Production scope."
                className="display-2 text-[var(--ink)]"
              />
            </div>

            <ol className="grid gap-8 sm:grid-cols-2">
              {cap.deliverables.map((item, idx) => (
                <li
                  key={item}
                  data-x={`Scope 0${idx + 1}`}
                  className="rule space-y-2.5 pt-5"
                >
                  <div className="measure text-[var(--accent-deep)]">
                    {String(idx + 1).padStart(2, "0")}
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--ink)] md:text-base">
                    {item}
                  </p>
                </li>
              ))}
            </ol>
          </div>

          <div className="space-y-8 lg:col-span-5">
            <div className="rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper-2)]/60 p-6 space-y-5">
              <div>
                <div className="label text-[var(--steel)]">Core stack</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {cap.stack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-full border border-[var(--line)] bg-[var(--paper)] px-3 py-1 font-mono text-xs text-[var(--ink)]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              <div className="rule pt-5">
                <div className="label mb-3 text-[var(--steel)]">Interactive check</div>
                <CapabilityMicroDemo slug={cap.slug} />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Shipped Case Studies */}
      {relatedStudies.length > 0 && (
        <section data-chapter="Proof" className="border-t border-[var(--line)] py-20 md:py-28">
          <div className="shell space-y-10">
            <div>
              <div className="label mb-3 text-[var(--steel)]">Shipped proof</div>
              <KineticHeading
                as="h2"
                text="Where this ran in production."
                className="display-2 text-[var(--ink)]"
              />
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {relatedStudies.map((study) => (
                <Link
                  key={study.slug}
                  href={`/work/${study.slug}`}
                  data-x={study.shortTitle}
                  className="pressable group flex flex-col justify-between gap-6 rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper-2)]/45 p-6 transition-colors hover:border-[var(--ink)]/30 hover:bg-[var(--paper-2)]/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-deep)]"
                >
                  <div className="space-y-2.5">
                    <div className="measure text-[var(--steel)]">
                      {study.company} · {study.period}
                    </div>
                    <h3 className="display-4 text-[var(--ink)] transition-colors group-hover:text-[var(--accent-deep)]">
                      {study.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[var(--ink-2)]">
                      {study.summary}
                    </p>
                  </div>
                  <span className="measure inline-flex items-center gap-1.5 text-[var(--ink)] transition-colors group-hover:text-[var(--accent-deep)]">
                    Read case study
                    <ArrowRightIcon
                      size={12}
                      className="transition-transform duration-200 ease-[var(--ease-lens)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 motion-reduce:transform-none"
                    />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Prev / Next Capability Navigation */}
      <nav
        aria-label="Adjacent capabilities"
        className="border-t border-[var(--line)] py-12"
      >
        <div className="shell flex flex-wrap items-center justify-between gap-6">
          <Link
            href={`/capabilities/${prevCap.slug}`}
            data-x="Link"
            className="pressable group space-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-deep)]"
          >
            <div className="measure inline-flex items-center gap-1.5 text-[var(--steel)]">
              <ArrowLeftIcon
                size={12}
                className="transition-transform duration-200 ease-[var(--ease-lens)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-x-0.5 motion-reduce:transform-none"
              />
              <span>Previous ({prevCap.index})</span>
            </div>
            <div className="display-4 text-[var(--ink)] transition-colors group-hover:text-[var(--accent-deep)] group-focus-visible:text-[var(--accent-deep)]">
              {prevCap.title}
            </div>
          </Link>

          <Link
            href={`/capabilities/${nextCap.slug}`}
            data-x="Link"
            className="pressable group space-y-1 text-end focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-deep)]"
          >
            <div className="measure inline-flex items-center justify-end gap-1.5 text-[var(--steel)]">
              <span>Next ({nextCap.index})</span>
              <ArrowRightIcon
                size={12}
                className="transition-transform duration-200 ease-[var(--ease-lens)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:translate-x-0.5 motion-reduce:transform-none"
              />
            </div>
            <div className="display-4 text-[var(--ink)] transition-colors group-hover:text-[var(--accent-deep)] group-focus-visible:text-[var(--accent-deep)]">
              {nextCap.title}
            </div>
          </Link>
        </div>
      </nav>

      <ContactCtaSection />
    </div>
  );
}
