import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getIndustries, type Industry } from "@/data/industries";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/page-hero";
import Image from "next/image";
import { StaggerIn } from "@/components/ui/stagger-in";
import { SlideBackdrop, type PatternName } from "@/components/home/slide-backdrop";
import { getCollections } from "@/data/products";
import { getFaqs, getPageSections, sectionOr } from "@/data/site";
import type { Collection } from "@/types";
import { SectionHeading } from "@/components/ui/section-heading";
import { FaqJsonLd, FaqSection } from "@/components/ui/faq-section";

export const metadata: Metadata = {
  title: "Industries We Serve",
  description:
    "Corporate apparel, uniforms and merchandise programmes for corporate & IT, startups, manufacturing, retail, automobile, education, healthcare, hospitality, real estate and events.",
  alternates: { canonical: "/industries" },
};

/* Cycled so no two adjacent cards share a shape. */
const PATTERNS: PatternName[] = [
  "orbits",
  "halftone",
  "contours",
  "lattice",
  "ribbons",
  "blobs",
];

/**
 * The cutout for the collection a sector orders most.
 *
 * `needs[0]` is the lead collection for that industry, which is a truer
 * picture than a generic garment silhouette. Falls back to the t-shirt cutout
 * if a collection ever loses its artwork.
 */
function cutoutFor(industry: Industry, collections: Collection[]) {
  const slug = industry.needs[0]?.href.split("/").pop();
  return (
    collections.find((c) => c.slug === slug)?.cutout ??
    "/categories/corporate-t-shirts.png"
  );
}

export default async function IndustriesPage() {
  const [industries, collections, copy, heroes, faqs] = await Promise.all([
    getIndustries(),
    getCollections(),
    getPageSections("industries."),
    getPageSections("page.industries."),
  
    getFaqs("industries"),
  ]);
  /* Hidden in the CRM (or not migrated yet) → today's wording, never a crash. */
  const hero = sectionOr(heroes["page.industries.hero"], { title: "Built for", highlight: "Your Industry.", description: "Every sector dresses its people differently. These are the ten we work with most, and what each typically orders." });

  return (
    <>
      <PageHero
        pattern="lattice"
        crumbs={[{ label: "Home", href: "/" }, { label: "Industries" }]}
        title={hero.title}
        highlight={hero.highlight ?? undefined}
        standfirst={hero.description ?? undefined}
      >
        {/* Jump chips — ten cards is a lot to scan without them */}
        <div className="mt-9 flex flex-wrap gap-2">
          {industries.map((i) => (
            <a
              key={i.slug}
              href={`#${i.slug}`}
              className="rounded-sm border border-line px-3 py-1.5 text-[0.8125rem] font-medium text-muted transition-colors hover:border-accent hover:text-accent-text"
            >
              {i.name}
            </a>
          ))}
        </div>
      </PageHero>

      <section className="bg-background section-y">
        <Container>
          <StaggerIn step={80} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {industries.map((industry, i) => (
              <article key={industry.slug} className="h-full">
                <div
                  id={industry.slug}
                  className="card-surface group flex h-full scroll-mt-28 flex-col"
                >
                  {/*
                    --- Visual -------------------------------------------
                    A dark panel carrying the real product cutout for the
                    collection this sector orders most, over an abstract
                    pattern. It was a small vector garment on a flat grey
                    field, which left most of the panel empty.
                  */}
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
                    <div className="relative flex size-full items-center justify-center p-5 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.06]">
                      <Image
                        src={cutoutFor(industry, collections)}
                        alt=""
                        aria-hidden
                        width={900}
                        height={500}
                        className="h-full w-auto object-contain drop-shadow-[0_16px_28px_rgb(0_0_0/0.45)]"
                      />
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-6">
                    <h2 className="text-xl">{industry.name}</h2>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
                      {industry.description}
                    </p>

                    <div className="mt-5 border-t border-line pt-4">
                      <p className="eyebrow mb-3 text-muted">Typically orders</p>
                      <ul className="flex flex-wrap gap-1.5">
                        {industry.needs.map((n) => (
                          <li key={n.label}>
                            <Link
                              href={n.href}
                              className="inline-flex items-center gap-1 rounded-sm bg-foreground/[0.04] px-2 py-1 text-[0.75rem] text-muted transition-colors hover:bg-accent/10 hover:text-accent-text"
                            >
                              {n.label}
                              <ArrowUpRight className="size-3" strokeWidth={2.2} />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <Link
                      href={`/quote?industry=${industry.slug}`}
                      className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-foreground"
                    >
                      Get Industry Quote
                      <ArrowRight
                        className="size-4 text-accent-text transition-transform duration-300 group-hover:translate-x-0.5"
                        strokeWidth={2.2}
                      />
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </StaggerIn>
        </Container>
      </section>

      {/* Closing CTA — spec §46 places one at the end, not after every block */}
      {/* Hidden in the CRM → this block is left out. */}
      {copy["industries.cta"] && (
        <section className="border-t border-line bg-surface section-y">
          <Container>
            <SectionHeading
              scroll
              eyebrow={copy["industries.cta"].eyebrow ?? undefined}
              title={copy["industries.cta"].title}
              description={copy["industries.cta"].description ?? undefined}
              action={
                <ButtonLink href="/quote" size="lg">
                  Talk to Our Team
                  <ArrowRight className="size-4" strokeWidth={2.2} />
                </ButtonLink>
              }
            />
          </Container>
        </section>
      )}

      <FaqJsonLd faqs={faqs} />
      <FaqSection faqs={faqs} section={copy["industries.faq"]} />
    </>
  );
}
