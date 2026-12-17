import { HelpCircle } from "lucide-react";
import type { FaqContent } from "@/lib/faq";

export default function FaqSection({ data }: { data: FaqContent }) {
  if (!data.items.length) return null;

  return (
    <section
      id="faq"
      aria-labelledby="faq-heading"
      className="py-20 md:py-28 px-6 max-w-5xl mx-auto border-t border-border/40"
    >
      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-mono font-semibold text-primary uppercase tracking-widest flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            {data.eyebrow}
          </span>
          <h2
            id="faq-heading"
            className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-foreground tracking-tight"
          >
            {data.heading}
          </h2>
          <p className="text-xs sm:text-sm text-muted-foreground max-w-xl leading-relaxed">
            {data.description}
          </p>
        </div>

        <div className="flex flex-col gap-4">
          {data.items.map((item) => (
            <article
              key={item.question}
              className="p-6 sm:p-7 rounded-3xl bg-card border border-border/80 flex flex-col gap-3"
            >
              <h3 className="text-base sm:text-lg font-bold text-foreground leading-snug">
                {item.question}
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {item.answer}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
