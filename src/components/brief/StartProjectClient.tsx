"use client";

import React, { useEffect, useId, useMemo, useRef, useState, useTransition } from "react";
import { submitBriefAction, type BriefResult } from "@/app/start-project/actions";
import { PillButton } from "@/components/ui/PillButton";
import { CheckIcon } from "@/components/ui/Icons";
import { playSound } from "@/lib/sound";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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
  const [website, setWebsite] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ name?: string; email?: string }>({});
  const [result, setResult] = useState<BriefResult | null>(null);
  const [copied, setCopied] = useState(false);
  const [isPending, startTransition] = useTransition();
  const uid = useId();
  const copyTimerRef = useRef(0);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const modeBtnRefs = useRef<Partial<Record<"project" | "role", HTMLButtonElement | null>>>({});

  const isDirty = Boolean(
    (name.trim() || email.trim() || company.trim() || headline.trim() || details.trim() || selections.length > 0 || cadence) &&
      (!result || result.status === "error")
  );

  useEffect(() => {
    if (!isDirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [isDirty]);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const activeChoices = inquiryMode === "role" ? ROLE_FOCUSES : PROJECT_SCOPES;
  const activeFrames = inquiryMode === "role" ? ROLE_FRAMES : PROJECT_FRAMES;

  const progress = useMemo(() => {
    let score = 0;
    if (name.trim()) score += 20;
    if (EMAIL_RE.test(email.trim())) score += 20;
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
    const nextErrors: { name?: string; email?: string } = {};
    if (!name.trim()) nextErrors.name = "Enter your name.";
    if (!EMAIL_RE.test(email.trim())) {
      nextErrors.email = "Enter a valid email address (for example, jane@company.com).";
    }
    if (nextErrors.name || nextErrors.email) {
      setFieldErrors(nextErrors);
      if (nextErrors.name) {
        nameInputRef.current?.focus();
      } else {
        emailInputRef.current?.focus();
      }
      playSound("xrayOff");
      return;
    }
    setFieldErrors({});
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
        website,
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
      if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <div className="grid items-start gap-12 lg:grid-cols-12">
      {/* Left 7 columns: 3-step Brief */}
      <form onSubmit={onSubmit} noValidate className="space-y-12 lg:col-span-7">
        {/* Honeypot field for automated spam filtering */}
        <div aria-hidden="true" className="sr-only">
          <label htmlFor={`${uid}-website`}>Website</label>
          <input
            id={`${uid}-website`}
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        {/* 01 About you */}
        <fieldset className="space-y-5 border-t border-[var(--line)] pt-6">
          <legend className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent-deep)]">
            01 About you
          </legend>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block space-y-2">
              <span className="font-mono text-xs text-[var(--steel)]">Your name *</span>
              <input
                ref={nameInputRef}
                type="text"
                name="name"
                required
                maxLength={100}
                autoComplete="name"
                autoCapitalize="words"
                enterKeyHint="next"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? `${uid}-name-error` : undefined}
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: undefined }));
                }}
                placeholder="Jane Doe…"
                className="w-full rounded-[var(--radius-field)] border border-[var(--line)] bg-[var(--paper-2)]/55 px-4 py-3 text-base text-[var(--ink)] placeholder:text-[var(--steel)] transition-[border-color,box-shadow] duration-150 focus:border-[var(--accent)] focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25 [@media(pointer:fine)]:sm:text-sm"
              />
              {fieldErrors.name && (
                <span
                  id={`${uid}-name-error`}
                  role="alert"
                  className="block font-mono text-xs text-[var(--accent-deep)]"
                >
                  {fieldErrors.name}
                </span>
              )}
            </label>

            <label className="block space-y-2">
              <span className="font-mono text-xs text-[var(--steel)]">Email *</span>
              <input
                ref={emailInputRef}
                type="email"
                name="email"
                inputMode="email"
                required
                maxLength={254}
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                enterKeyHint="next"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? `${uid}-email-error` : undefined}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }}
                placeholder="jane@company.com…"
                className="w-full rounded-[var(--radius-field)] border border-[var(--line)] bg-[var(--paper-2)]/55 px-4 py-3 text-base text-[var(--ink)] placeholder:text-[var(--steel)] transition-[border-color,box-shadow] duration-150 focus:border-[var(--accent)] focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25 [@media(pointer:fine)]:sm:text-sm"
              />
              {fieldErrors.email && (
                <span
                  id={`${uid}-email-error`}
                  role="alert"
                  className="block font-mono text-xs text-[var(--accent-deep)]"
                >
                  {fieldErrors.email}
                </span>
              )}
            </label>
          </div>

          <label className="block space-y-2">
            <span className="font-mono text-xs text-[var(--steel)]">Company or team</span>
            <input
              type="text"
              name="organization"
              maxLength={120}
              autoComplete="organization"
              enterKeyHint="next"
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              placeholder="Acme Labs (optional)…"
              className="w-full rounded-[var(--radius-field)] border border-[var(--line)] bg-[var(--paper-2)]/55 px-4 py-3 text-base text-[var(--ink)] placeholder:text-[var(--steel)] transition-[border-color,box-shadow] duration-150 focus:border-[var(--accent)] focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25 [@media(pointer:fine)]:sm:text-sm"
            />
          </label>
        </fieldset>

        {/* 02 The project / role */}
        <fieldset className="space-y-5 border-t border-[var(--line)] pt-6">
          <legend className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent-deep)]">
            02 The project / role
          </legend>

          <div
            role="radiogroup"
            aria-label="Engagement type"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === "ArrowLeft" || e.key === "ArrowUp") {
                e.preventDefault();
                const next = inquiryMode === "project" ? "role" : "project";
                switchMode(next);
                modeBtnRefs.current[next]?.focus();
              }
            }}
            className="grid gap-3 sm:grid-cols-2"
          >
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
                ref={(el) => {
                  modeBtnRefs.current[opt.id] = el;
                }}
                type="button"
                role="radio"
                aria-checked={inquiryMode === opt.id}
                tabIndex={inquiryMode === opt.id ? 0 : -1}
                onClick={() => switchMode(opt.id)}
                className={`pressable cursor-pointer rounded-[var(--radius-field)] border p-4 text-left ${
                  inquiryMode === opt.id
                    ? "border-[var(--accent)] bg-[var(--paper-2)]"
                    : "border-[var(--line)] bg-transparent [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/35 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--paper-2)]/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="font-display text-base font-semibold text-[var(--ink)]">
                    {opt.title}
                  </div>
                  <span
                    aria-hidden="true"
                    className={`h-2.5 w-2.5 shrink-0 rounded-full border transition-colors duration-150 ${
                      inquiryMode === opt.id
                        ? "border-[var(--accent)] bg-[var(--accent)]"
                        : "border-[var(--line)] bg-transparent"
                    }`}
                  />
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
              name="headline"
              maxLength={140}
              enterKeyHint="next"
              value={headline}
              onChange={(e) => setHeadline(e.target.value)}
              placeholder={
                inquiryMode === "role"
                  ? "e.g. Senior Full Stack Engineer — AI Workflow Platform…"
                  : "e.g. Node-based workflow studio with streaming AI backend…"
              }
              className="w-full rounded-[var(--radius-field)] border border-[var(--line)] bg-[var(--paper-2)]/55 px-4 py-3 text-base text-[var(--ink)] placeholder:text-[var(--steel)] transition-[border-color,box-shadow] duration-150 focus:border-[var(--accent)] focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25 [@media(pointer:fine)]:sm:text-sm"
            />
          </label>
        </fieldset>

        {/* 03 The frame */}
        <fieldset className="space-y-6 border-t border-[var(--line)] pt-6">
          <legend className="font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent-deep)]">
            03 The frame
          </legend>

          <div className="space-y-2.5">
            <div id={`${uid}-scope-label`} className="font-mono text-xs text-[var(--steel)]">
              {inquiryMode === "role" ? "Role & craft focus" : "Scope & capabilities"}
            </div>
            <div role="group" aria-labelledby={`${uid}-scope-label`} className="flex flex-wrap gap-2">
              {activeChoices.map((choice, idx) => {
                const checked = selections.includes(choice);
                return (
                  <button
                    key={choice}
                    type="button"
                    aria-pressed={checked}
                    style={{ "--d": `${idx * 45}ms` } as React.CSSProperties}
                    onClick={() => toggleSelection(choice)}
                    className={`tab-pill chip-select chip-draw pressable min-h-[40px] cursor-pointer rounded-full border px-[1.625rem] py-1.5 font-mono text-xs ${
                      checked
                        ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                        : "border-[var(--line)] text-[var(--ink-2)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/45 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--paper-2)]/60 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--ink)]"
                    }`}
                  >
                    <span aria-hidden="true" className="chip-dot" />
                    {choice}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <div id={`${uid}-frame-label`} className="font-mono text-xs text-[var(--steel)]">
              {inquiryMode === "role" ? "Engagement & timezone" : "Target timeline"}
            </div>
            <div role="group" aria-labelledby={`${uid}-frame-label`} className="flex flex-wrap gap-2">
              {activeFrames.map((frame) => (
                <button
                  key={frame}
                  type="button"
                  aria-pressed={cadence === frame}
                  onClick={() => setCadence((prev) => (prev === frame ? "" : frame))}
                  className={`tab-pill chip-select pressable min-h-[40px] cursor-pointer rounded-full border px-[1.625rem] py-1.5 font-mono text-xs ${
                    cadence === frame
                      ? "border-[var(--ink)] bg-[var(--ink)] text-[var(--paper)]"
                      : "border-[var(--line)] text-[var(--ink-2)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/45 [@media(hover:hover)_and_(pointer:fine)]:hover:bg-[var(--paper-2)]/60 [@media(hover:hover)_and_(pointer:fine)]:hover:text-[var(--ink)]"
                  }`}
                >
                  <span aria-hidden="true" className="chip-dot" />
                  {frame}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-2">
            <span className="font-mono text-xs text-[var(--steel)]">Details</span>
            <textarea
              name="details"
              rows={4}
              maxLength={2000}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Share the technical challenge, stack, or team context…"
              className="w-full rounded-[var(--radius-field)] border border-[var(--line)] bg-[var(--paper-2)]/55 px-4 py-3 text-base text-[var(--ink)] placeholder:text-[var(--steel)] transition-[border-color,box-shadow] duration-150 focus:border-[var(--accent)] focus-visible:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/25 [@media(pointer:fine)]:sm:text-sm"
            />
          </label>
        </fieldset>

        {/* Submit + Brief discovery target */}
        <div className="flex flex-wrap items-center gap-4 pt-2">
          <PillButton
            type="submit"
            disabled={isPending}
            aria-busy={isPending}
            variant="primary"
            data-x="Button"
            data-loupe-target="brief"
          >
            <span className="inline-grid">
              <span
                aria-hidden={isPending}
                className={`col-start-1 row-start-1 transition-opacity duration-150 ease-[var(--ease-lens)] ${
                  isPending ? "opacity-0" : "opacity-100"
                }`}
              >
                Send the brief
              </span>
              <span
                aria-hidden={!isPending}
                className={`col-start-1 row-start-1 transition-opacity duration-150 ease-[var(--ease-lens)] ${
                  isPending ? "opacity-100" : "opacity-0"
                }`}
              >
                Preparing brief…
              </span>
            </span>
          </PillButton>
          <span className="measure text-[var(--steel)]">
            Responds within one business day (Dhaka GMT+6).
          </span>
        </div>

        {/* Submission result / graceful fallback */}
        {result && (
          <div
            role={result.status === "error" ? "alert" : "status"}
            className="space-y-4 rounded-[var(--radius-media)] border border-[var(--line)] bg-[var(--paper-2)] p-6"
          >
            <div className="font-mono text-xs uppercase tracking-[0.1em] text-[var(--accent-deep)]">
              {result.status === "sent"
                ? "Delivered"
                : result.status === "error"
                ? "Check fields"
                : "Brief ready"}
            </div>
            <p className="text-sm leading-relaxed text-[var(--ink)]">{result.message}</p>

            {result.formattedSummary && (
              <pre
                tabIndex={0}
                aria-label="Formatted brief preview"
                className="overflow-x-auto overscroll-contain whitespace-pre-wrap break-words rounded-[8px] border border-[var(--line)] bg-[var(--paper)] p-4 font-mono text-xs text-[var(--ink-2)]"
              >
                {result.formattedSummary}
              </pre>
            )}

            <div className="flex flex-wrap items-center gap-3">
              {result.mailtoHref && (
                <PillButton
                  href={result.mailtoHref}
                  external
                  variant="primary"
                  magnetic={false}
                >
                  Open in mail app
                </PillButton>
              )}
              {result.formattedSummary && (
                <button
                  type="button"
                  onClick={copyFormatted}
                  className="pressable inline-flex min-h-[52px] cursor-pointer items-center rounded-full border border-[var(--line)] bg-[var(--paper)] px-5 font-mono text-xs text-[var(--ink)] [@media(hover:hover)_and_(pointer:fine)]:hover:border-[var(--ink)]/45 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-deep)]"
                >
                  <span role="status" className="sr-only">
                    {copied ? "Formatted brief copied" : ""}
                  </span>
                  <span className="inline-grid">
                    <span
                      aria-hidden={copied}
                      className={`col-start-1 row-start-1 transition-opacity duration-150 ease-[var(--ease-lens)] ${
                        copied ? "opacity-0" : "opacity-100"
                      }`}
                    >
                      Copy formatted brief
                    </span>
                    <span
                      aria-hidden={!copied}
                      className={`col-start-1 row-start-1 inline-flex items-center justify-center gap-1.5 transition-opacity duration-150 ease-[var(--ease-lens)] ${
                        copied ? "opacity-100" : "opacity-0"
                      }`}
                    >
                      <span>Copied brief</span>
                      <CheckIcon size={12} />
                    </span>
                  </span>
                </button>
              )}
            </div>
          </div>
        )}
      </form>

      {/* Right 5 columns: Sticky "The draft / Draws along while you write." */}
      <aside className="lg:sticky lg:top-[calc(var(--nav-h)+2rem)] lg:col-span-5">
        <div className="rounded-[20px] border border-[var(--line)] bg-[var(--paper-2)]/70 p-5 md:p-6">
          <div className="mb-4 flex items-baseline justify-between gap-2">
            <div>
              <h2 className="font-display text-lg font-semibold text-[var(--ink)]">The draft</h2>
              <div className="font-mono text-xs text-[var(--steel)]">
                Draws along while you write.
              </div>
            </div>
            <div className="font-mono text-xs font-medium text-[var(--accent-deep)]">
              Draft {String(progress).padStart(3, "0")}%
            </div>
          </div>

          {/* Live Wireframe Browser */}
          <div className="relative overflow-hidden rounded-[10px] border border-[var(--line)] bg-[var(--paper)]">
            {result && result.status !== "error" && (
              <div
                aria-hidden="true"
                className="bd-stamp pointer-events-none absolute top-14 right-5 z-20 rounded-[6px] border-2 border-[var(--accent)] bg-[var(--paper)]/90 px-3 py-1 font-mono text-xs font-medium tracking-[0.14em] text-[var(--accent-deep)]"
              >
                {result.status === "sent" ? "SENT" : "BRIEF READY"}
              </div>
            )}
            <div className="flex items-center justify-between border-b border-[var(--line)] px-3.5 py-2.5">
              <div className="flex items-center gap-1.5" aria-hidden="true">
                <span className="h-2 w-2 rounded-full bg-[var(--line)]" />
                <span className="h-2 w-2 rounded-full bg-[var(--line)]" />
                <span className="h-2 w-2 rounded-full bg-[var(--line)]" />
              </div>
              <span className="font-mono text-[10px] text-[var(--steel)]">
                {inquiryMode === "role" ? "role-brief.md" : "project-brief.md"}
              </span>
              <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[var(--accent)]" />
            </div>

            <div className="space-y-5 p-5">
              {/* Mode badge + headline */}
              <div className="space-y-2 border-b border-[var(--line)] pb-4">
                <span className="inline-block rounded-full border border-[var(--accent)]/40 px-2.5 py-0.5 font-mono text-[10px] uppercase text-[var(--accent-deep)]">
                  {inquiryMode === "role" ? "Remote Role" : "Product Build"}
                </span>
                <div className="min-w-0 font-display text-xl font-semibold [overflow-wrap:anywhere] text-[var(--ink)]">
                  {headline.trim() || (
                    <span className="text-[var(--steel)]">Waiting for your focus…</span>
                  )}
                </div>
              </div>

              {/* Scope / Focus chips */}
              <div className="space-y-2">
                <div className="font-mono text-[10px] uppercase text-[var(--steel)]">
                  Selected scope
                </div>
                <div className="min-h-[28px]">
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
              </div>

              {/* Timeline / Frame */}
              <div className="space-y-2">
                <div className="font-mono text-[10px] uppercase text-[var(--steel)]">Frame</div>
                <div className="rounded-[6px] border border-[var(--line)] bg-[var(--paper-2)]/50 px-3 py-2 font-mono text-xs text-[var(--ink)]">
                  {cadence || <span className="text-[var(--steel)]">Select cadence…</span>}
                </div>
              </div>

              {/* Details preview (always mounted to prevent vertical shift while typing) */}
              <div className="space-y-1.5 border-t border-[var(--line)] pt-3">
                <div className="font-mono text-[10px] uppercase text-[var(--steel)]">Notes</div>
                <p className="line-clamp-3 min-h-[1.25rem] text-xs leading-relaxed [overflow-wrap:anywhere] text-[var(--ink-2)]">
                  {details.trim() || <span className="text-[var(--steel)]">No notes yet…</span>}
                </p>
              </div>

              {/* Sender signature */}
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 border-t border-[var(--line)] pt-3 font-mono text-[11px]">
                <span className="min-w-0 truncate text-[var(--ink)]" title={name.trim() || undefined}>
                  {name.trim() || "Anonymous"}
                </span>
                <span
                  className="min-w-0 truncate text-[var(--steel)]"
                  title={company.trim() || email.trim() || undefined}
                >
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
