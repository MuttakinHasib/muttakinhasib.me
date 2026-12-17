"use client";

import React, { useMemo, useState, useTransition } from "react";
import { submitBriefAction, type BriefResult } from "@/app/start-project/actions";
import { PillButton } from "@/components/ui/PillButton";
import { playSound } from "@/lib/sound";

const PROJECT_SCOPES = [
  "Node / Canvas Editor",
  "AI Product / Agent UX",
  "Full-Stack Next.js App",
  "Multi-Tenant Backend",
  "Payments & Integrations",
  "Performance Audit",
];

const ROLE_FOCUSES = [
  "Staff / Senior Frontend",
  "Senior Full Stack",
  "AI Product Engineer",
  "Canvas / Graphics",
  "Engineering Manager",
];

const PROJECT_FRAMES = ["Immediate (this month)", "Next 1–2 months", "Flexible / Advisory"];
const ROLE_FRAMES = ["Full-time Remote", "Principal / Lead Track", "Overlap US / EU / APAC"];

export function StartProjectClient() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [inquiryMode, setInquiryMode] = useState<"role" | "project">("project");
  const [headline, setHeadline] = useState("");
  const [selections, setSelections] = useState<string[]>([]);
  const [cadence, setCadence] = useState("");
  const [details, setDetails] = useState("");
  const [result, setResult] = useState<BriefResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();

  const activeChoices = inquiryMode === "role" ? ROLE_FOCUSES : PROJECT_SCOPES;
  const activeFrames = inquiryMode === "role" ? ROLE_FRAMES : PROJECT_FRAMES;

  const progress = useMemo(() => {
    let score = 0;
    if (name.trim()) score += 20;
    if (email.trim().includes("@")) score += 20;
    if (headline.trim()) score += 20;
    if (selections.length > 0) score += 20;
    if (cadence || details.trim()) score += 20;
    return score;
  }, [cadence, details, email, headline, name, selections.length]);

  const toggleSelection = (item: string) => {
    setSelections((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item]
    );
  };

  const switchMode = (nextMode: "role" | "project") => {
    if (nextMode === inquiryMode) return;
    setInquiryMode(nextMode);
    setSelections([]);
    setCadence("");
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const res = await submitBriefAction({
        name,
        email,
        company,
        inquiryMode,
        headline,
        selections,
        cadence,
        details,
      });
      setResult(res);
      playSound(res.status === "error" ? "xrayOff" : "found");
    });
  };

  const copyFormatted = async () => {
    if (!result?.formattedSummary) return;
    try {
      await navigator.clipboard.writeText(result.formattedSummary);
      setCopied(true);
      playSound("found");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="grid items-start gap-12 lg:grid-cols-12">
      {/* Left 7 columns: 3-step Brief */}
      <form onSubmit={onSubmit} className="space-y-12 lg:col-span-7">
        {/* 01 About you */}
        <fieldset className="space-y-5 border-t border-[var(--line)] pt-6">
          <legend className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent)]">
            01 About you
          </legend>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-2">
              <span className="font-mono text-xs text-[var(--steel)]">Your name *</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full rounded-[var(--radius-field)] border border-[var(--line)] bg-[var(--paper-2)]/55 px-4 py-3 text-base text-[var(--ink)] placeholder:text-[var(--steel)]/65 transition-[border-color,box-shadow] duration-150 focus:border-[var(--accent)] focus:outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25 focus-visible:outline-none sm:text-sm"
              />
            </label>

            <label className="block space-y-2">
              <span className="font-mono text-xs text-[var(--steel)]">Email *</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@company.com"
                className="w-full rounded-[var(--radius-field)] border border-[var(--line)] bg-[var(--paper-2)]/55 px-4 py-3 text-base text-[var(--ink)] placeholder:text-[var(--steel)]/65 transition-[border-color,box-shadow] duration-150 focus:border-[var(--accent)] focus:outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25 focus-visible:outline-none sm:text-sm"
              />
            </label>
          </div>

          <label className="block space-y-2">
            <span className="font-mono text-xs text-[var(--steel)]">Company or team</span>
            <input
              type="text"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Acme Labs (optional)"
              className="w-full rounded-[var(--radius-field)] border border-[var(--line)] bg-[var(--paper-2)]/55 px-4 py-3 text-base text-[var(--ink)] placeholder:text-[var(--steel)]/65 transition-[border-color,box-shadow] duration-150 focus:border-[var(--accent)] focus:outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25 focus-visible:outline-none sm:text-sm"
            />
          </label>
        </fieldset>

        {/* 02 The project / role */}
        <fieldset className="space-y-5 border-t border-[var(--line)] pt-6">
          <legend className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent)]">
            02 The project / role
          </legend>

          <div role="radiogroup" aria-label="Engagement type" className="grid gap-3 sm:grid-cols-2">
            {(
              [
                {
                  id: "project",
                  title: "Contract / product build",
                  desc: "Scoped build, canvas editor, or AI product delivery",
                },
                {
                  id: "role",
                  title: "Full-time remote role",
                  desc: "Senior / Staff Full Stack or Frontend Engineer",
                },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                role="radio"
                aria-checked={inquiryMode === opt.id}
                onClick={() => switchMode(opt.id)}
                className={`pressable rounded-[var(--radius-field)] border p-4 text-left ${
                  inquiryMode === opt.id
                    ? "border-[var(--accent)] bg-[var(--paper-2)]"
                    : "border-[var(--line)] bg-transparent hover:border-[var(--ink)]/35"
                }`}
              >
                <div className="font-display text-base font-semibold text-[var(--ink)]">
                  {opt.title}
                </div>
                <div className="mt-1 text-xs text-[var(--steel)]">{opt.desc}</div>
              </button>
            ))}
          </div>

          <label className="block space-y-2">
            <span className="font-mono text-xs text-[var(--steel)]">
              {inquiryMode === "role" ? "Role title or product focus" : "Project headline"}
            </span>
            <input
              type="text"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder={
                inquiryMode === "role"
                  ? "e.g. Senior Full Stack Engineer — AI Workflow Platform"
                  : "e.g. Node-based workflow studio with streaming AI backend"
              }
              className="w-full rounded-[var(--radius-field)] border border-[var(--line)] bg-[var(--paper-2)]/55 px-4 py-3 text-base text-[var(--ink)] placeholder:text-[var(--steel)]/65 transition-[border-color,box-shadow] duration-150 focus:border-[var(--accent)] focus:outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25 focus-visible:outline-none sm:text-sm"
            />
          </label>
        </fieldset>

        {/* 03 The frame */}
        <fieldset className="space-y-6 border-t border-[var(--line)] pt-6">
          <legend className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent)]">
            03 The frame
          </legend>

          <div className="space-y-2.5">
            <div className="font-mono text-xs text-[var(--steel)]">
              {inquiryMode === "role" ? "Role & craft focus" : "Scope & capabilities"}
            </div>
            <div className="flex flex-wrap gap-2">
              {activeChoices.map((choice, idx) => {
                const checked = selections.includes(choice);
                return (
                  <button
                    key={choice}
                    type="button"
                    aria-pressed={checked}
                    style={{ "--d": `${idx * 45}ms` } as React.CSSProperties}
                    onClick={() => toggleSelection(choice)}
                    className={`chip-draw pressable min-h-[40px] rounded-full border px-3.5 py-1.5 font-mono text-xs ${
                      checked
                        ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                        : "border-[var(--line)] text-[var(--ink-2)] hover:border-[var(--ink)]/45"
                    }`}
                  >
                    {choice}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="font-mono text-xs text-[var(--steel)]">
              {inquiryMode === "role" ? "Engagement & timezone" : "Target timeline"}
            </div>
            <div className="flex flex-wrap gap-2">
              {activeFrames.map((frame) => (
                <button
                  key={frame}
                  type="button"
                  aria-pressed={cadence === frame}
                  onClick={() => setCadence(frame)}
                  className={`pressable min-h-[40px] rounded-full border px-3.5 py-1.5 font-mono text-xs ${
                    cadence === frame
                      ? "border-[var(--accent)] bg-[var(--accent)] text-white"
                      : "border-[var(--line)] text-[var(--ink-2)] hover:border-[var(--ink)]/45"
                  }`}
                >
                  {frame}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-2">
            <span className="font-mono text-xs text-[var(--steel)]">Details</span>
            <textarea
              rows={4}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Share the technical challenge, stack, or team context."
              className="w-full rounded-[var(--radius-field)] border border-[var(--line)] bg-[var(--paper-2)]/55 px-4 py-3 text-base text-[var(--ink)] placeholder:text-[var(--steel)]/65 transition-[border-color,box-shadow] duration-150 focus:border-[var(--accent)] focus:outline-none focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25 focus-visible:outline-none sm:text-sm"
            />
          </label>
        </fieldset>

        {/* Submit + Brief discovery target */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <PillButton
            type="submit"
            disabled={isPending}
            variant="primary"
            data-loupe-target="brief"
          >
            {isPending ? "Preparing brief…" : "Send the brief"}
          </PillButton>
          <span className="measure text-[var(--steel)]">
            Tip: hold the loupe over the send button.
          </span>
        </div>

        {/* Submission result / graceful fallback */}
        {result && (
          <div
            role="status"
            className="space-y-4 rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper-2)] p-6"
          >
            <div className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--accent)]">
              {result.status === "sent"
                ? "Delivered"
                : result.status === "error"
                ? "Check fields"
                : "Brief ready"}
            </div>
            <p className="text-sm leading-relaxed text-[var(--ink)]">{result.message}</p>

            {result.formattedSummary && (
              <pre className="overflow-x-auto rounded-[8px] border border-[var(--line)] bg-[var(--paper)] p-4 font-mono text-xs text-[var(--ink-2)]">
                {result.formattedSummary}
              </pre>
            )}

            <div className="flex flex-wrap gap-3">
              {result.mailtoHref && (
                <a
                  href={result.mailtoHref}
                  className="pressable inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[var(--accent)] px-5 font-mono text-xs text-white"
                >
                  Open in mail app ↗
                </a>
              )}
              {result.formattedSummary && (
                <button
                  type="button"
                  onClick={copyFormatted}
                  className="pressable inline-flex min-h-[44px] items-center rounded-full border border-[var(--line)] bg-[var(--paper)] px-5 font-mono text-xs text-[var(--ink)]"
                >
                  {copied ? "Copied brief ✓" : "Copy formatted brief"}
                </button>
              )}
            </div>
          </div>
        )}
      </form>

      {/* Right 5 columns: Sticky "The draft / Draws along while you write." */}
      <aside className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:col-span-5">
        <div className="rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper-2)]/70 p-5 md:p-6">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <div className="font-display text-lg font-semibold text-[var(--ink)]">The draft</div>
              <div className="font-mono text-xs text-[var(--steel)]">
                Draws along while you write.
              </div>
            </div>
            <div className="font-mono text-xs font-medium text-[var(--accent)]">
              Draft {String(progress).padStart(3, "0")}%
            </div>
          </div>

          {/* Live Wireframe Browser */}
          <div className="relative overflow-hidden rounded-[10px] border border-[var(--line)] bg-[var(--paper)]">
            {result && result.status !== "error" && (
              <div
                aria-hidden="true"
                className="bd-stamp pointer-events-none absolute top-14 right-5 z-20 rounded-[6px] border-2 border-[var(--accent)] bg-[var(--paper)]/90 px-3 py-1 font-mono text-xs font-medium tracking-[0.14em] text-[var(--accent)]"
              >
                {result.status === "sent" ? "SENT" : "BRIEF READY"}
              </div>
            )}
            <div className="flex items-center justify-between border-b border-[var(--line)] px-3.5 py-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[var(--line)]" />
                <span className="h-2 w-2 rounded-full bg-[var(--line)]" />
                <span className="h-2 w-2 rounded-full bg-[var(--line)]" />
              </div>
              <span className="font-mono text-[10px] text-[var(--steel)]">
                {inquiryMode === "role" ? "role-brief.md" : "project-brief.md"}
              </span>
              <span className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            </div>

            <div className="space-y-5 p-5">
              {/* Mode badge + headline */}
              <div className="space-y-2 border-b border-[var(--line)] pb-4">
                <span className="inline-block rounded-full border border-[var(--accent)]/40 px-2.5 py-0.5 font-mono text-[10px] uppercase text-[var(--accent)]">
                  {inquiryMode === "role" ? "Remote Role" : "Product Build"}
                </span>
                <div className="font-display text-xl font-semibold text-[var(--ink)]">
                  {headline.trim() || (
                    <span className="text-[var(--steel)]/55">Waiting for your focus…</span>
                  )}
                </div>
              </div>

              {/* Scope / Focus chips */}
              <div className="space-y-2">
                <div className="font-mono text-[10px] uppercase text-[var(--steel)]">
                  Selected scope
                </div>
                {selections.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {selections.map((s) => (
                      <span
                        key={s}
                        className="rounded-full border border-[var(--line)] bg-[var(--paper-2)] px-2.5 py-0.5 font-mono text-[10px] text-[var(--ink)]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="h-6 w-2/3 rounded border border-dashed border-[var(--line)]" />
                )}
              </div>

              {/* Timeline / Frame */}
              <div className="space-y-2">
                <div className="font-mono text-[10px] uppercase text-[var(--steel)]">Frame</div>
                <div className="rounded-[6px] border border-[var(--line)] bg-[var(--paper-2)]/50 px-3 py-2 font-mono text-xs text-[var(--ink)]">
                  {cadence || <span className="text-[var(--steel)]/55">Select cadence…</span>}
                </div>
              </div>

              {/* Details preview */}
              {details.trim() && (
                <div className="space-y-1.5 border-t border-[var(--line)] pt-3">
                  <div className="font-mono text-[10px] uppercase text-[var(--steel)]">Notes</div>
                  <p className="line-clamp-3 text-xs leading-relaxed text-[var(--ink-2)]">
                    {details}
                  </p>
                </div>
              )}

              {/* Sender signature */}
              <div className="flex items-center justify-between border-t border-[var(--line)] pt-3 font-mono text-[11px]">
                <span className="text-[var(--ink)]">{name.trim() || "Anonymous"}</span>
                <span className="text-[var(--steel)]">
                  {company.trim() || email.trim() || "No address yet"}
                </span>
              </div>
            </div>

            {/* Bottom progress hairline */}
            <div className="h-1 w-full bg-[var(--paper-2)]">
              <div
                className="h-full w-full origin-left bg-[var(--accent)] transition-transform duration-300 ease-[var(--ease-lens)]"
                style={{ transform: `scaleX(${(progress / 100).toFixed(2)})` }}
              />
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
