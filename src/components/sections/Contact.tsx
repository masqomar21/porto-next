'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import ProtectedEmail from '@/components/seo/ProtectedEmail';
import { Mail, Send, MessageSquare, ArrowUpRight, MapPin, Phone } from 'lucide-react';
import { DynamicIcon } from '@/components/ui/dynamic-icon';
import { externalRel, normalizeSocialUrl, telHref } from '@/lib/seo';

type ContactData = {
  email?: string;
  phone?: string;
  address?: string;
  addressLocality?: string;
  addressRegion?: string;
  postalCode?: string;
  addressCountry?: string;
  socialLinks?: { platform: string; url: string; icon: string }[];
};

export default function ContactSection({ data }: { data: ContactData }) {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const set = (k: string, v: string) => setForm(p => ({ ...p, [k]: v }));

  const addressLine = [
    data.address,
    [data.addressLocality, data.addressRegion, data.postalCode]
      .filter(Boolean)
      .join(', '),
    data.addressCountry,
  ]
    .filter(Boolean)
    .join(' · ');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setToast({ type: 'success', msg: "Message sent! I'll get back to you soon." });
        setForm({ name: '', email: '', message: '' });
      } else {
        setToast({ type: 'error', msg: 'Failed to send. Please try again.' });
      }
    } catch {
      setToast({ type: 'error', msg: 'Network error.' });
    } finally {
      setSending(false);
      setTimeout(() => setToast(null), 5000);
    }
  };

  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="py-20 md:py-28 px-6 max-w-5xl mx-auto border-t border-border/40"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">

        {/* Left Column: Direct Info & Social Bento Card (5 cols) */}
        <div className="md:col-span-5 flex flex-col gap-5">
          <div className="flex flex-col gap-2">
            <span className="text-xs font-mono font-semibold text-primary uppercase tracking-widest flex items-center gap-1.5">
              <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
              Collaboration
            </span>
            <h2
              id="contact-heading"
              className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight leading-snug"
            >
              Let&apos;s build something exceptional together.
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed mt-1">
              Currently available for consulting, freelance software projects, and
              high-impact engineering roles.
            </p>
          </div>

          {/* Email / phone / address Bento Tile */}
          {(data.email || data.phone || addressLine) && (
            <div className="p-5 rounded-3xl bg-card border border-border/80 flex flex-col gap-3 shadow-2xs">
              <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                Direct Contact
              </span>

              {data.email && (
                <div className="text-sm font-bold font-mono text-foreground flex items-center gap-1.5">
                  <Mail className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <ProtectedEmail
                    email={data.email}
                    className="hover:underline"
                  />
                </div>
              )}

              {data.phone && (
                <a
                  href={telHref(data.phone)}
                  className="text-sm font-bold font-mono text-foreground hover:underline flex items-center gap-1.5"
                >
                  <Phone className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
                  <span>{data.phone}</span>
                </a>
              )}

              {addressLine && (
                <p className="text-xs font-mono text-muted-foreground flex items-start gap-1.5">
                  <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{addressLine}</span>
                </p>
              )}
            </div>
          )}

          {/* Social Links Bento Tile */}
          {data.socialLinks && data.socialLinks.length > 0 && (
            <div className="p-5 rounded-3xl bg-card border border-border/80 flex flex-col gap-3 shadow-2xs">
              <span className="text-[11px] font-mono uppercase tracking-wider text-muted-foreground">
                Online Profiles
              </span>
              <div className="flex flex-wrap gap-2">
                {data.socialLinks.map((s) => (
                  <a
                    key={s.url}
                    href={normalizeSocialUrl(s.url)}
                    target="_blank"
                    rel={externalRel('social')}
                    className="px-3 py-1.5 rounded-full border border-border/60 bg-secondary/60 hover:bg-secondary text-foreground text-xs font-mono flex items-center gap-1.5 transition-colors"
                  >
                    <DynamicIcon name={s.icon} className="w-3.5 h-3.5" />
                    <span>{s.platform}</span>
                    <ArrowUpRight className="w-3 h-3 text-muted-foreground" aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Interactive Form Bento Card (7 cols) */}
        <form
          onSubmit={handleSubmit}
          aria-labelledby="contact-heading"
          className="md:col-span-7 p-7 sm:p-8 rounded-3xl bg-card border border-border/80 shadow-xs flex flex-col gap-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="contact-name"
                className="text-xs font-mono font-medium text-muted-foreground"
              >
                Your Name
              </label>
              <Input
                id="contact-name"
                name="name"
                autoComplete="name"
                value={form.name}
                onChange={e => set('name', e.target.value)}
                placeholder="John Doe"
                required
                className="bg-background/60 border-border/70 rounded-xl px-4 py-2.5 text-xs font-sans text-foreground"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="contact-email"
                className="text-xs font-mono font-medium text-muted-foreground"
              >
                Email Address
              </label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={e => set('email', e.target.value)}
                placeholder="john@example.com"
                required
                className="bg-background/60 border-border/70 rounded-xl px-4 py-2.5 text-xs font-sans text-foreground"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="contact-message"
              className="text-xs font-mono font-medium text-muted-foreground"
            >
              Message / Project Scope
            </label>
            <Textarea
              id="contact-message"
              name="message"
              value={form.message}
              onChange={e => set('message', e.target.value)}
              placeholder="Tell me about your timeline, ideas, or goals..."
              rows={4}
              required
              className="bg-background/60 border-border/70 rounded-xl px-4 py-3 text-xs font-sans text-foreground resize-none min-h-[110px]"
            />
          </div>

          {toast && (
            <div
              role="status"
              aria-live="polite"
              className={`p-3.5 rounded-xl text-xs font-mono border ${
                toast.type === 'success'
                  ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-700 dark:text-emerald-400'
                  : 'bg-destructive/10 border-destructive/20 text-destructive'
              }`}
            >
              {toast.msg}
            </div>
          )}

          <Button
            type="submit"
            disabled={sending}
            className="w-fit px-6 py-2.5 bg-foreground text-background hover:opacity-90 rounded-full font-mono text-xs font-medium transition-opacity disabled:opacity-50 inline-flex items-center gap-2 self-start mt-2"
          >
            <span>{sending ? 'Sending…' : 'Send Message'}</span>
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
          </Button>
        </form>

      </div>
    </section>
  );
}
