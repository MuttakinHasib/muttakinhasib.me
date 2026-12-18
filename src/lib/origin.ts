import { headers } from "next/headers";

export const ALLOWED_HOSTS = new Set([
  "muttakinhasib.com",
  "www.muttakinhasib.com",
  "muttakinhasib.me",
  "www.muttakinhasib.me",
  "muttakin.com",
  "www.muttakin.com",
  "muttakin.me",
  "www.muttakin.me",
]);

const CANONICAL_ORIGIN = "https://muttakin.com";
const DEFAULT_ORIGIN = CANONICAL_ORIGIN;

export function getCanonicalOrigin(): string {
  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, "");
  }

  if (process.env.VERCEL_ENV === "preview" && process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }

  return DEFAULT_ORIGIN;
}

export function normalizeOriginFromHost(rawHost: string | null | undefined): string | null {
  if (!rawHost) return null;
  const first = rawHost.split(",")[0]?.trim().toLowerCase();
  if (!first) return null;

  const hostname = first.replace(/:\d+$/, "");
  const isLocal = hostname === "localhost" || hostname === "127.0.0.1";
  const isVercelPreview = hostname.endsWith(".vercel.app") && /^[a-z0-9-]+(\.[a-z0-9-]+)*\.vercel\.app$/.test(hostname);

  if (!ALLOWED_HOSTS.has(hostname) && !isLocal && !isVercelPreview) {
    return null;
  }

  if (ALLOWED_HOSTS.has(hostname)) {
    return CANONICAL_ORIGIN;
  }

  const protocol = isLocal ? "http" : "https";
  return `${protocol}://${first}`;
}

export async function getRequestOrigin(): Promise<string> {
  try {
    const headerStore = await headers();
    const forwardedHost = headerStore.get("x-forwarded-host");
    const host = headerStore.get("host");
    const resolved = normalizeOriginFromHost(forwardedHost) ?? normalizeOriginFromHost(host);
    if (resolved) return resolved;
  } catch {
    // Fallback cleanly outside request context (e.g., build-time static analysis)
  }

  const envUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (envUrl) {
    return envUrl.replace(/\/+$/, "");
  }

  return DEFAULT_ORIGIN;
}
