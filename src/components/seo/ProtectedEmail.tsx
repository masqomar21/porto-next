import { escapeHtml } from "@/lib/seo";

/**
 * Renders a mailto link wrapped in Cloudflare's `email_off` comments.
 *
 * Cloudflare's Email Address Obfuscation rewrites `mailto:` hrefs into
 * `/cdn-cgi/l/email-protection#...` and injects `email-decode.min.js`. Crawlers
 * then report the rewritten href as a 404 broken link. The `email_off` markers
 * tell Cloudflare to leave this markup untouched.
 */
export default function ProtectedEmail({
  email,
  className,
  label,
}: {
  email: string;
  className?: string;
  /** Optional visible label (defaults to the email address itself). */
  label?: string;
}) {
  if (!email) return null;
  const safeEmail = escapeHtml(email);
  const safeLabel = escapeHtml(label || email);
  const safeClass = escapeHtml(className || "");

  const html =
    `<!--email_off--><a href="mailto:${safeEmail}"${safeClass ? ` class="${safeClass}"` : ""}>${safeLabel}</a><!--/email_off-->`;

  return <span className="contents" dangerouslySetInnerHTML={{ __html: html }} />;
}
