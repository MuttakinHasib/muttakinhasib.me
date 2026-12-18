"use server";

import { headers } from "next/headers";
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
  website?: string;
}

const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const ipHits = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (recent.length >= RATE_MAX_REQUESTS) {
    ipHits.set(ip, recent);
    return true;
  }
  recent.push(now);
  ipHits.set(ip, recent);
  return false;
}

export interface BriefResult {
  status: "sent" | "fallback" | "error";
  message: string;
  formattedSummary?: string;
  mailtoHref?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function submitBriefAction(payload: BriefPayload): Promise<BriefResult> {
  // Honeypot trap for automated form spam
  if (payload.website?.trim()) {
    return {
      status: "fallback",
      message:
        "Brief formatted and ready. Launch your email client directly or copy the structured brief below.",
    };
  }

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
    const headerStore = await headers();
    const clientIp =
      headerStore.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      headerStore.get("x-real-ip")?.trim() ||
      "unknown";
    if (isRateLimited(clientIp)) {
      return {
        status: "fallback",
        message:
          "Too many submissions in a short window. Copy the formatted brief or open it in your email client below.",
        formattedSummary,
        mailtoHref,
      };
    }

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
