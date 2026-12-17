/**
 * Central SEO constants + helpers shared by metadata, JSON-LD and sitemap.
 */

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://masqomar.com"
).replace(/\/$/, "");

export const SITE_NAME = "Muhammad Qomarudin";

export const DEFAULT_DESCRIPTION =
  "Muhammad Qomarudin is a full-stack developer building fast, scalable web apps with Next.js, React, Node.js, Go, and PostgreSQL. Explore projects, blog, and CV.";

/** Absolute URL helper — keeps every canonical/OG URL on the production host. */
export function absoluteUrl(path = "/"): string {
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Clamp a string to a max length on a word boundary (for meta descriptions). */
export function clampText(text: string, max: number): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  const cut = clean.slice(0, max - 1);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > max * 0.6 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

/**
 * Meta descriptions must land in the 120–160 char window reported by the audit.
 * Falls back to (and tops up with) a keyword-rich default when the CMS value
 * is missing or too short.
 */
export function normalizeDescription(
  raw: string | undefined | null,
  fallback: string = DEFAULT_DESCRIPTION
): string {
  const text = (raw || "").replace(/\s+/g, " ").trim();
  if (text.length >= 120) return clampText(text, 160);
  if (text.length === 0) return clampText(fallback, 160);
  const merged = `${text.replace(/[.\s]+$/, "")}. ${fallback}`;
  return clampText(merged, 160);
}

/**
 * Canonicalise social profile URLs so we never link through a redirect hop
 * (linkedin.com → www.linkedin.com, instagram.com → www.instagram.com).
 */
export function normalizeSocialUrl(url: string): string {
  if (!url) return url;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    if (host === "linkedin.com") parsed.hostname = "www.linkedin.com";
    if (host === "instagram.com") parsed.hostname = "www.instagram.com";
    if (host === "github.com") parsed.hostname = "github.com";
    // Strip trailing slash except for the root path.
    if (parsed.pathname.length > 1 && parsed.pathname.endsWith("/")) {
      parsed.pathname = parsed.pathname.replace(/\/+$/, "");
    }
    return parsed.toString();
  } catch {
    return url;
  }
}

/** True when the URL points at this site (any subdomain of the site host). */
export function isOwnUrl(url: string): boolean {
  try {
    const siteHost = new URL(SITE_URL).hostname.replace(/^www\./, "");
    const host = new URL(url).hostname.replace(/^www\./, "");
    return host === siteHost || host.endsWith(`.${siteHost}`);
  } catch {
    return false;
  }
}

/**
 * rel attribute for outbound links. Every external target gets `nofollow` so
 * link equity stays on this site (the SEO audit flags external links without a
 * nofollow/sponsored/ugc token), plus `me` on identity profiles.
 */
export function externalRel(kind: "social" | "asset" | "external" = "external"): string {
  switch (kind) {
    case "social":
      return "me nofollow noopener noreferrer";
    case "asset":
      return "nofollow noopener noreferrer";
    default:
      return "nofollow noopener noreferrer";
  }
}

/** Normalise a phone number into a tel: friendly value. */
export function telHref(phone: string): string {
  return `tel:${phone.replace(/[^\d+]/g, "")}`;
}

/** Escape user content before injecting it into raw HTML. */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
