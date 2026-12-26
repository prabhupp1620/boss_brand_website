import Link from "next/link";
import type { Faq, PageSection } from "@/data/site";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/**
 * The FAQ block, shared by every page that has one.
 *
 * It existed only on /customization, written inline. Lifting it out matters
 * for more than tidiness: the structured data below has to agree with what
 * is on screen, and two copies of this markup would eventually disagree —
 * which is the one way an FAQ block can actively hurt you, because Google
 * treats mismatched FAQPage markup as a reason to distrust the page.
 *
 * Renders nothing when the page has no rows, so adding a `<FaqSection>` to a
 * page is safe before anyone has written its questions.
 *
 * The heading block comes from the page's `<page>.faq` row (title, standfirst
 * in `description`, button in `ctaLabel`/`ctaHref`). Any part left empty, or
 * no row at all, falls back to the wording below.
 */
export function FaqSection({
  faqs,
  section,
  className,
}: {
  faqs: Faq[];
  section?: PageSection;
  className?: string;
}) {
  if (faqs.length === 0) return null;

  const title = section?.title || "Common questions";
  const standfirst =
    section?.description ||
    "Anything else, ask the team — advice is free and we would rather you ordered the right thing.";
  const ctaLabel = section?.ctaLabel || "Contact Sales";
  const ctaHref = section?.ctaHref || "/contact";

  return (
    <section className={cn("bg-background section-y", className)}>
      <Container>
        <div className="grid gap-10 lg:grid-cols-[20rem_1fr] lg:gap-16">
          <div className="scroll-rise">
            <h2 className="text-display-sm">{title}</h2>
            <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted">
              {standfirst}
            </p>
            <ButtonLink href={ctaHref} variant="secondary" className="mt-6">
              {ctaLabel}
            </ButtonLink>
          </div>

          <div className="scroll-rise">
            <div className="divide-y divide-line overflow-hidden rounded-lg border border-line">
              {faqs.map((f) => (
                <details key={f.question} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-[1.0625rem] font-semibold">
                    {f.question}
                    <span
                      aria-hidden
                      className="grid size-6 shrink-0 place-items-center rounded-sm border border-line-strong text-muted transition-transform duration-300 group-open:rotate-45"
                    >
                      +
                    </span>
                  </summary>
                  <p className="px-5 pb-5 text-[0.9375rem] leading-relaxed text-muted">
                    {f.answer}
                  </p>
                </details>
              ))}
            </div>

            <p className="mt-5 text-[0.8125rem] text-muted">
              Still stuck?{" "}
              <Link href="/contact" className="text-accent-text hover:underline">
                Ask us directly
              </Link>{" "}
              — we reply within one business day.
            </p>
          </div>
        </div>
      </Container>
    </section>
  );
}

/**
 * FAQPage structured data for the same rows.
 *
 * Exported alongside the component and built from the identical array, so
 * the markup cannot describe questions the page does not show. Returns null
 * for an empty list — an FAQPage with no mainEntity is an invalid node, not
 * an empty one.
 */
export function faqJsonLd(faqs: Faq[]) {
  if (faqs.length === 0) return null;
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.question,
      acceptedAnswer: { "@type": "Answer", text: f.answer },
    })),
  };
}

/** `<FaqJsonLd faqs={faqs} />` — the script tag, or nothing. */
export function FaqJsonLd({ faqs }: { faqs: Faq[] }) {
  const data = faqJsonLd(faqs);
  if (!data) return null;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
