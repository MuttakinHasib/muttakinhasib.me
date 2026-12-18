import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getNote, notes } from "@/data/notes";
import { getCaseStudy } from "@/data/case-studies";
import { getCanonicalOrigin } from "@/lib/origin";
import { profile } from "@/data/profile";
import { NoteDiagram } from "@/components/showcases/NoteDiagrams";
import { CodeSnippetBlock } from "@/components/notes/CodeSnippetBlock";
import { KineticHeading } from "@/components/motion/KineticHeading";
import { PillButton } from "@/components/ui/PillButton";
import { ArrowLeftIcon } from "@/components/ui/Icons";

export function generateStaticParams() {
  return notes.map((note) => ({ slug: note.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) return { title: "Note" };

  return {
    title: note.title,
    description: note.summary,
    alternates: {
      canonical: `/notes/${note.slug}`,
    },
    openGraph: {
      type: "article",
      url: `/notes/${note.slug}`,
      title: `${note.title} · Hasib`,
      description: note.summary,
    },
  };
}

export default async function NoteDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const note = getNote(slug);
  if (!note) notFound();

  const related = getCaseStudy(note.relatedCaseStudy);
  const origin = getCanonicalOrigin();
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "TechArticle",
        headline: note.title,
        description: note.summary,
        url: `${origin}/notes/${note.slug}`,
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
          { "@type": "ListItem", position: 2, name: "Notes", item: `${origin}/notes` },
          { "@type": "ListItem", position: 3, name: note.title, item: `${origin}/notes/${note.slug}` },
        ],
      },
    ],
  };

  return (
    <article className="pt-[calc(var(--nav-h)+3rem)] pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="shell max-w-[960px] space-y-10">
        <div className="space-y-4">
          <div className="measure flex flex-wrap items-center gap-3 text-[var(--steel)]">
            <Link
              href="/notes"
              className="link measure pressable group inline-flex min-h-[44px] items-center gap-1.5 text-[var(--steel)] [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--ink)]"
            >
              <ArrowLeftIcon
                size={12}
                className="transition-transform duration-200 ease-[var(--ease-lens)] [@media(hover:hover)_and_(pointer:fine)]:group-hover:-translate-x-0.5 motion-reduce:transform-none"
              />
              <span>Notes</span>
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-[var(--accent-deep)]">{note.cropLabel}</span>
            <span>{note.dateLabel}</span>
            <span>· {note.readTime}</span>
          </div>

          <KineticHeading
            as="h1"
            text={note.title}
            entrance
            data-x="Heading"
            className="display-2 text-[var(--ink)]"
          />
          <p className="lead max-w-[56ch]">{note.summary}</p>
        </div>

        <NoteDiagram slug={note.slug} expanded />

        {/* Key takeaways */}
        <div className="rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper-2)]/60 p-6">
          <h2 className="label mb-3 text-[var(--accent-deep)]">Key takeaways</h2>
          <ul className="space-y-2">
            {note.takeaways.map((point) => (
              <li key={point} className="flex gap-3 text-sm leading-relaxed text-[var(--ink)]">
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Prose sections */}
        <div className="space-y-10">
          {note.sections.map((section) => (
            <section key={section.heading} className="space-y-4">
              <h2 className="display-3 text-[var(--ink)]">{section.heading}</h2>
              {section.paragraphs.map((p) => (
                <p key={p} className="text-base leading-relaxed text-[var(--ink-2)]">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        {/* Syntax-highlighted copyable implementation block */}
        <CodeSnippetBlock slug={note.slug} />

        {related && (
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--line)] pt-8">
            <div>
              <h2 className="label text-[var(--steel)]">Related case study</h2>
              <div className="display-4 mt-1 text-[var(--ink)]">{related.title}</div>
            </div>
            <PillButton href={`/work/${related.slug}`} variant="primary" data-x="Button">
              Read case study
            </PillButton>
          </div>
        )}
      </div>
    </article>
  );
}
