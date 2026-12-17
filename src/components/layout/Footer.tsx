import Link from "next/link";
import { ArrowUp, MapPin, Phone } from "lucide-react";
import ProtectedEmail from "@/components/seo/ProtectedEmail";
import { externalRel, normalizeSocialUrl, telHref } from "@/lib/seo";

export type FooterContact = {
  email?: string;
  phone?: string;
  address?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  addressCountry?: string;
  socialLinks?: { platform: string; url: string; icon: string }[];
};

export default function Footer({ contactData }: { contactData?: FooterContact }) {
  const data = contactData || {};
  const socialLinks = (data.socialLinks || []).filter((l) => l?.url);

  const addressLine = [
    data.address,
    [data.addressLocality, data.addressRegion, data.postalCode]
      .filter(Boolean)
      .join(", "),
    data.addressCountry,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <footer className="border-t border-border/40 py-12 px-6 max-w-5xl mx-auto w-full">
      <div className="flex flex-col gap-8">
        {/* NAP (name / address / phone) block — visible, crawlable contact
            details required for local SEO and used by the Organization schema. */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
          <div className="flex flex-col gap-2">
            <p className="text-sm font-bold text-foreground">
              Muhammad Qomarudin — Full-Stack Developer
            </p>
            {addressLine && (
              <p className="text-xs font-mono text-muted-foreground flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
                <span>{addressLine}</span>
              </p>
            )}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-mono text-muted-foreground">
              {data.phone && (
                <a
                  href={telHref(data.phone)}
                  className="hover:text-foreground transition-colors inline-flex items-center gap-1.5"
                >
                  <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{data.phone}</span>
                </a>
              )}
              {data.email && (
                <ProtectedEmail
                  email={data.email}
                  className="hover:text-foreground transition-colors underline-offset-2 hover:underline"
                />
              )}
            </div>
          </div>

          {socialLinks.length > 0 && (
            <nav aria-label="Social profiles" className="flex flex-col gap-2">
              <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                Profiles
              </span>
              <div className="flex flex-wrap gap-x-4 gap-y-2 text-xs font-mono">
                {socialLinks.map((link) => (
                  <a
                    key={link.url}
                    href={normalizeSocialUrl(link.url)}
                    target="_blank"
                    rel={externalRel("social")}
                    className="text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {link.platform}
                  </a>
                ))}
              </div>
            </nav>
          )}
        </div>

        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 text-xs font-mono text-muted-foreground border-t border-border/40 pt-6">
          <p>
            © {new Date().getFullYear()} Muhammad Qomarudin. All rights reserved.
          </p>
          <div className="flex items-center gap-5">
            <Link
              href="/blog"
              className="hover:text-foreground transition-colors"
            >
              Blog
            </Link>
            <Link
              href="/projects"
              className="hover:text-foreground transition-colors"
            >
              Projects
            </Link>
            <a
              href="#hero"
              className="hover:text-foreground transition-colors inline-flex items-center gap-1"
            >
              <span>Back to top</span>
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
