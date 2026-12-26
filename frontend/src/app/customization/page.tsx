import type { Metadata } from "next";
import { ArrowRight, Check } from "lucide-react";
import { getBrandingMethods } from "@/data/customization";
import { getFaqs, getPageSections, sectionOr } from "@/data/site";
import { FaqJsonLd, FaqSection } from "@/components/ui/faq-section";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { StaggerIn } from "@/components/ui/stagger-in";
import { SlideBackdrop, type PatternName } from "@/components/home/slide-backdrop";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { Garment } from "@/components/product/garment";
import { BeforeAfter } from "@/components/customization/before-after";
import { MockupStudio } from "@/components/customization/mockup-studio";
import { getProducts } from "@/data/products";

export const metadata: Metadata = {
  title: "Customization — Embroidery, DTF, Screen Print & More",
  description:
    "Embroidery, DTF printing, screen printing, sublimation, heat transfer and custom packaging. Which branding method suits which product, and what each is best for.",
  alternates: { canonical: "/customization" },
};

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
  const [methods, faqs, copy, heroes, products] = await Promise.all([
    getBrandingMethods(),
    getFaqs("customization"),
    getPageSections("customization."),
    getPageSections("page.customization."),
    /* The studio builds its pickers from the real catalogue, so a buyer can
       only mock up a product/fabric/colour/size we actually make. */
    getProducts(),
  ]);
  /* Hidden in the CRM (or not migrated yet) → today's wording, never a crash. */
  const hero = sectionOr(heroes["page.customization.hero"], { title: "Turn Products Into", highlight: "Your Brand.", description: "Your logo, your colours, your brand. Six ways to put it on a product \u2014 and the honest trade-offs between them." });

  return (
    <>
      <FaqJsonLd faqs={faqs} />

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

      {/* ---- Mockup studio --------------------------------------- */}
      <section className="bg-background section-y">
        <Container>
          <SectionHeading
            scroll
            eyebrow={copy["customization.studio"]?.eyebrow ?? undefined}
            title={copy["customization.studio"]?.title ?? "Mockup studio"}
            description={copy["customization.studio"]?.description ?? undefined}
          />
          <div className="scroll-rise mt-12">
            <MockupStudio products={products} methods={methods} />
          </div>
        </Container>
      </section>

      {/* ---- Before / after (spec §14) ---------------------------- */}
      {/* ---- Methods --------------------------------------------- */}
      {/* Hidden in the CRM → this block is left out. */}
      {copy["customization.methods"] && (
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
      )}

      {/* ---- Before / after -------------------------------------- */}
      {/* Hidden in the CRM → this block is left out. */}
      {copy["customization.before_after"] && (
        <section className="border-t border-line bg-background section-y">
          <Container>
            <SectionHeading
              scroll
              eyebrow={copy["customization.before_after"].eyebrow ?? undefined}
              title={copy["customization.before_after"].title}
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
      )}

      <FaqSection faqs={faqs} section={copy["customization.faq"]} />

      {/* Hidden in the CRM → this block is left out. */}
      {copy["customization.cta"] && (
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
      )}
    </>
  );
}
