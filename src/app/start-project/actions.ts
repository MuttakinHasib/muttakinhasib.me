"use server";

import { profile } from "@/data/profile";

export interface BriefPayload {
  name: string;
  email: string;
  company: string;
  inquiryMode: "role" | "project";
  headline: string;
  selections: string[];
  cadence: string;
  details: string;
}

export interface BriefResult {
  status: "sent" | "fallback" | "error";
  message: string;
  formattedSummary?: string;
  mailtoHref?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function submitBriefAction(payload: BriefPayload): Promise<BriefResult> {
  const name = payload.name.trim().slice(0, 100);
  const email = payload.email.trim().slice(0, 254);
  const company = payload.company.trim().slice(0, 120);
  const headline = payload.headline.trim().slice(0, 140);
  const details = payload.details.trim().slice(0, 2000);

  if (!name || !EMAIL_RE.test(email)) {
    return {
      status: "error",
      message: "Enter your name and a valid email address (for example, jane@company.com).",
    };
  }

  const modeLabel =
    payload.inquiryMode === "role" ? "Full-time remote role" : "Contract / product build";

  const formattedSummary = [
    `Mode: ${modeLabel}`,
    `From: ${name} <${email}>`,
    company ? `Team / Company: ${company}` : null,
    headline ? `Focus: ${headline}` : null,
    payload.selections.length > 0 ? `Scope / Stack: ${payload.selections.join(", ")}` : null,
    payload.cadence ? `Frame: ${payload.cadence}` : null,
    details ? `\nDetails:\n${details}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  const subject = encodeURIComponent(
    `[${modeLabel}] ${headline || name} — via portfolio brief`
  );
  const mailtoBodySource =
    formattedSummary.length > 1400
      ? `${formattedSummary.slice(0, 1400)}\n\n[truncated — use Copy formatted brief for the full text]`
      : formattedSummary;
  const body = encodeURIComponent(mailtoBodySource);
  const mailtoHref = `mailto:${profile.email}?subject=${subject}&body=${body}`;

  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM || "Portfolio Brief <onboarding@resend.dev>",
          to: [profile.email],
          reply_to: email,
          subject: `[${modeLabel}] ${headline || name}`,
          text: formattedSummary,
        }),
      });

      if (res.ok) {
        return {
          status: "sent",
          message: `Brief delivered to ${profile.email}. I respond within one business day (Dhaka GMT+6).`,
          formattedSummary,
        };
      }
    } catch {
      // Fall through to structured fallback
    }
  }

  return {
    status: "fallback",
    message:
      "Brief formatted and ready. Launch your email client directly or copy the structured brief below.",
    formattedSummary,
    mailtoHref,
  };
}
