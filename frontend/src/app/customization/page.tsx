import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { getBrandingMethods } from "@/data/customization";
import { getFaqs, getPageSections, type Faq } from "@/data/site";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { StaggerIn } from "@/components/ui/stagger-in";
import { SlideBackdrop, type PatternName } from "@/components/home/slide-backdrop";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { Garment } from "@/components/product/garment";
import { BeforeAfter } from "@/components/customization/before-after";

export const metadata: Metadata = {
  title: "Customization — Embroidery, DTF, Screen Print & More",
  description:
    "Embroidery, DTF printing, screen printing, sublimation, heat transfer and custom packaging. Which branding method suits which product, and what each is best for.",
  alternates: { canonical: "/customization" },
};

/* FAQ schema (spec §39) — these answer how the methods work, not unverified
   claims about BossBrand, so they're safe to publish as-is. */
/** FAQPage structured data, built from the same rows the page renders. */
function faqJsonLd(faqs: Faq[]) {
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

/* Cycled so no two adjacent cards share a shape. */
const PATTERNS: PatternName[] = [
  "orbits",
  "halftone",
  "contours",
  "lattice",
  "ribbons",
  "rings",
];

export default async function CustomizationPage() {
  const [methods, faqs, copy, heroes] = await Promise.all([
    getBrandingMethods(),
    getFaqs("customization"),
    getPageSections("customization."),
    getPageSections("page.customization."),
  ]);
  const hero = heroes["page.customization.hero"];
  const jsonLd = faqJsonLd(faqs);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <PageHero
        pattern="rings"
        crumbs={[{ label: "Home", href: "/" }, { label: "Customization" }]}
        title={hero.title}
        highlight={hero.highlight ?? undefined}
        standfirst={hero.description ?? undefined}
      >
        <div className="mt-9 flex flex-wrap gap-2">
          {methods.map((m) => (
            <a
              key={m.slug}
              href={`#${m.slug}`}
              className="rounded-sm border border-line px-3 py-1.5 text-[0.8125rem] font-medium text-muted transition-colors hover:border-accent hover:text-accent-text"
            >
              {m.name}
            </a>
          ))}
        </div>
      </PageHero>

      {/* ---- Before / after (spec §14) ---------------------------- */}
      <section className="bg-background section-y">
        <Container>
          <SectionHeading
            scroll
            eyebrow={copy["customization.before_after"].eyebrow ?? undefined}
            title={hero.title}
            description={copy["customization.before_after"].description ?? undefined}
          />
          {/* Capped width: at full container the 16:10 frame was ~820px tall,
              which dwarfed the garment inside it. */}
          <div className="scroll-rise mt-12">
            <div className="mx-auto max-w-3xl">
              <BeforeAfter />
            </div>
          </div>
        </Container>
      </section>

      {/* ---- Methods --------------------------------------------- */}
      <section className="border-t border-line bg-surface section-y">
        <Container>
          <SectionHeading
            scroll
            eyebrow={copy["customization.methods"].eyebrow ?? undefined}
            title={copy["customization.methods"].title}
            description={copy["customization.methods"].description ?? undefined}
          />

          {/*
            A 3-up grid, not six full-width rows.

            The job on this page is CHOOSING a method, and six near-identical
            rows stacked over 2,100px made that a memory test — you could never
            see two options at once. A grid puts all six in view and the spec
            rows line up column to column, so "which handles fine detail?" is a
            glance rather than a scroll.
          */}
          <StaggerIn
            step={80}
            className="mt-12 grid gap-4 md:grid-cols-2 xl:grid-cols-3"
          >
            {methods.map((method, i) => (
              <article key={method.slug} className="h-full">
                <div
                  id={method.slug}
                  className="card-surface group flex h-full scroll-mt-28 flex-col"
                >
                  {/* Illustration on a dark panel with an abstract field —
                      it was a small vector on flat grey with most of the
                      box empty. */}
                  <div className="relative aspect-[16/9] overflow-hidden surface-inverse bg-hero-grad">
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                    >
                      <SlideBackdrop
                        variant={PATTERNS[i % PATTERNS.length]}
                        className="left-1/2 aspect-square h-[210%] w-auto -translate-x-1/2 opacity-[0.38]"
                      />
                      <div className="absolute inset-0 bg-grid-on-inverse mask-radial-fade" />
                    </div>
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "radial-gradient(44% 48% at 50% 50%, var(--accent) 0%, transparent 70%)",
                        opacity: 0.22,
                        filter: "blur(30px)",
                      }}
                    />
                    <div className="relative flex size-full items-center justify-center p-6 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.06]">
                      <Garment type={method.garment} colour="#ffffff" />
                    </div>
                    <span className="absolute top-3 left-3.5 font-mono text-[0.625rem] tracking-wider text-white/55">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-xl">{method.name}</h2>
                    <p className="mt-2 text-[0.875rem] leading-relaxed text-muted">
                      {method.summary}
                    </p>

                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {method.bestFor.map((b) => (
                        <li
                          key={b}
                          className="flex items-center gap-1.5 rounded-sm bg-accent/10 px-2 py-1 text-[0.6875rem] text-accent-text"
                        >
                          <Check className="size-3 shrink-0" strokeWidth={2.6} />
                          {b}
                        </li>
                      ))}
                    </ul>

                    {/* Label/value pairs on one line each: in a narrower
                        column the stacked version doubled the card height for
                        no extra information. */}
                    <dl className="mt-auto divide-y divide-line border-t border-line pt-1">
                      {method.notes.map((n) => (
                        <div
                          key={n.label}
                          className="flex items-baseline justify-between gap-3 py-2"
                        >
                          <dt className="shrink-0 text-[0.625rem] tracking-wider text-muted uppercase">
                            {n.label}
                          </dt>
                          <dd className="text-right text-[0.75rem] font-medium">
                            {n.value}
                          </dd>
                        </div>
                      ))}
                    </dl>

                    {/* Every card ended as a dead end: a buyer who decided on
                        a method had no way to act on it without scrolling back
                        for a global CTA. The method name rides along in the
                        query so the enquiry arrives already scoped. */}
                    <Link
                      href={`/quote?branding=${method.slug}`}
                      className="group/cta mt-4 inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-accent-text"
                    >
                      Quote with {method.name}
                      <ArrowRight
                        className="size-3.5 transition-transform duration-300 group-hover/cta:translate-x-0.5"
                        strokeWidth={2.4}
                      />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </StaggerIn>
        </Container>
      </section>

      {/* ---- FAQ ------------------------------------------------- */}
      <section className="bg-background section-y">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[20rem_1fr] lg:gap-16">
            <div className="scroll-rise">
              <h2 className="text-display-sm">Common questions</h2>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted">
                Anything else, ask the team — branding advice is free and we
                would rather you ordered the right thing.
              </p>
              <ButtonLink href="/contact" variant="secondary" className="mt-6">
                Contact Sales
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
            </div>
          </div>
        </Container>
      </section>

      <section className="border-t border-line bg-surface section-y">
        <Container>
          <SectionHeading
            scroll
            eyebrow={copy["customization.cta"].eyebrow ?? undefined}
            title={copy["customization.cta"].title}
            description={copy["customization.cta"].description ?? undefined}
            action={
              <ButtonLink href="/quote" size="lg">
                Customize Your Product
                <ArrowRight className="size-4" strokeWidth={2.2} />
              </ButtonLink>
            }
          />
        </Container>
      </section>
    </>
  );
}
