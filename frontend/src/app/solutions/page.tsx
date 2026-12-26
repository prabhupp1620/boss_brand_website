import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { getSolutions, type Solution } from "@/data/solutions";
import { getContentBlocks, getFaqs, getPageSections, sectionOr } from "@/data/site";
import { iconByName } from "@/lib/icons";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/page-hero";
import Image from "next/image";
import { StaggerIn } from "@/components/ui/stagger-in";
import { SlideBackdrop, type PatternName } from "@/components/home/slide-backdrop";
import { getCollections } from "@/data/products";
import type { Collection } from "@/types";
import { SectionHeading } from "@/components/ui/section-heading";
import { FaqJsonLd, FaqSection } from "@/components/ui/faq-section";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Corporate uniform programmes, employee welcome kits, corporate gifting, event merchandise, promotional branding and bulk apparel — run as programmes, not one-off orders.",
  alternates: { canonical: "/solutions" },
};

/* What buying as a programme adds over ordering a product once. */
/* One shape per card, cycled so no two adjacent cards repeat. */
const PATTERNS: PatternName[] = [
  "orbits",
  "halftone",
  "contours",
  "lattice",
  "rings",
  "ribbons",
];

/**
 * The cutout for the first collection a programme draws from.
 *
 * Solutions are programmes rather than SKUs, so there is no single product to
 * show — the lead collection is the closest honest stand-in. Falls back to the
 * t-shirt cutout if a collection ever loses its artwork.
 */
function cutoutFor(solution: Solution, collections: Collection[]) {
  const slug = solution.draws[0]?.href.split("/").pop();
  const match = collections.find((c) => c.slug === slug);
  return match?.cutout ?? "/categories/corporate-t-shirts.png";
}

export default async function SolutionsPage() {
  const [solutions, collections, programme, copy, faqs] = await Promise.all([
    getSolutions(),
    getCollections(),
    getContentBlocks("solutions.programme"),
    getPageSections("solutions."),
  
    getFaqs("solutions"),
  ]);
  /* Hidden in the CRM (or not migrated yet) → today's wording, never a crash. */
  const hero = sectionOr((await getPageSections("page.solutions."))["page.solutions.hero"], { title: "Tell us the outcome.", highlight: "We'll build the programme.", description: "Most buyers arrive with a situation, not a SKU \u2014 forty new joiners, a showroom to put in uniform, a conference in three weeks. These are the six we run most." });

  return (
    <>
      <PageHero
        pattern="lattice"
        crumbs={[{ label: "Home", href: "/" }, { label: "Solutions" }]}
        title={hero.title}
        highlight={hero.highlight ?? undefined}
        standfirst={hero.description ?? undefined}
      >
        <div className="mt-9 flex flex-wrap gap-2">
          {solutions.map((s) => (
            <a
              key={s.slug}
              href={`#${s.slug}`}
              className="rounded-sm border border-line px-3 py-1.5 text-[0.8125rem] font-medium text-muted transition-colors hover:border-accent hover:text-accent-text"
            >
              {s.name}
            </a>
          ))}
        </div>
      </PageHero>

      {/* ---- Solutions ------------------------------------------- */}
      <section className="bg-background section-y">
        <Container>
          <StaggerIn step={90} className="grid gap-4 lg:grid-cols-2">
            {solutions.map((solution, i) => (
              <article key={solution.slug} className="h-full min-w-0">
                <div
                  id={solution.slug}
                  className="card-surface group flex h-full min-w-0 scroll-mt-28 flex-col"
                >
                  {/*
                    --- Visual -------------------------------------------
                    A dark panel carrying the real product cutout for the
                    collection this programme draws from, over an abstract
                    pattern. It replaced three small vector silhouettes on a
                    flat grey field, which left most of the panel empty.

                    The name and outcome sit ON the panel rather than below
                    it: that removed two stacked rows from the body and is
                    what took the card from 732px to something scannable.
                  */}
                  <div className="relative aspect-[5/4] overflow-hidden surface-inverse bg-hero-grad sm:aspect-[16/9]">
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0 overflow-hidden"
                    >
                      <SlideBackdrop
                        variant={PATTERNS[i % PATTERNS.length]}
                        className="left-1/2 aspect-square h-[190%] w-auto -translate-x-1/2 opacity-[0.4]"
                      />
                      <div className="absolute inset-0 bg-grid-on-inverse mask-radial-fade" />
                    </div>

                    {/* Accent glow behind the product. */}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          "radial-gradient(42% 46% at 50% 46%, var(--accent) 0%, transparent 70%)",
                        opacity: 0.24,
                        filter: "blur(34px)",
                      }}
                    />

                    <Image
                      src={cutoutFor(solution, collections)}
                      alt=""
                      aria-hidden
                      fill
                      sizes="(min-width: 1024px) 46vw, 92vw"
                      className="object-contain object-center p-5 pb-24 drop-shadow-[0_18px_30px_rgb(0_0_0/0.45)] sm:pb-16 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
                    />

                    {/* Scrim so the title stays legible over the product. */}
                    <div
                      aria-hidden
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3"
                      style={{
                        background:
                          "linear-gradient(to top, var(--p-navy-950) 12%, transparent 100%)",
                      }}
                    />

                    <span className="absolute top-3.5 left-4 font-mono text-[0.625rem] tracking-wider text-white/55">
                      {String(i + 1).padStart(2, "0")}
                    </span>

                    <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                      <h2 className="text-2xl text-white">{solution.name}</h2>
                      <p className="mt-1 text-[0.9375rem] leading-snug font-medium text-accent-text">
                        {solution.outcome}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <p className="text-[0.9375rem] leading-relaxed text-muted">
                      {solution.description}
                    </p>

                    {/* Two columns: four bullets stacked singly was the other
                        half of the card's height. */}
                    <ul className="mt-5 grid gap-x-5 gap-y-2 border-t border-line pt-5 sm:grid-cols-2">
                      {solution.includes.map((inc) => (
                        <li
                          key={inc}
                          className="flex gap-2 text-[0.8125rem] leading-snug text-foreground/85"
                        >
                          <Check
                            className="mt-0.5 size-3.5 shrink-0 text-accent-text"
                            strokeWidth={2.6}
                          />
                          {inc}
                        </li>
                      ))}
                    </ul>

                    {/* "Best for" and "Draws from" were two labelled blocks;
                        one row each now, sharing a single rule. */}
                    <div className="mt-5 space-y-2.5 border-t border-line pt-4">
                      <p className="flex flex-wrap items-baseline gap-x-2 text-[0.75rem] text-muted">
                        <span className="eyebrow text-muted/70">Best for</span>
                        {solution.bestFor.join(" · ")}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5">
                        <span className="eyebrow text-muted/70">Draws from</span>
                        {solution.draws.map((d) => (
                          <Link
                            key={d.label}
                            href={d.href}
                            className="inline-flex items-center gap-1 rounded-sm bg-foreground/[0.04] px-2 py-1 text-[0.75rem] text-muted transition-colors hover:bg-accent/10 hover:text-accent-text"
                          >
                            {d.label}
                            <ArrowUpRight className="size-3" strokeWidth={2.2} />
                          </Link>
                        ))}
                      </div>
                    </div>

                    <div className="mt-auto pt-6">
                      <ButtonLink href={solution.cta.href} className="w-full sm:w-auto">
                        {solution.cta.label}
                        <ArrowRight className="size-4" strokeWidth={2.2} />
                      </ButtonLink>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </StaggerIn>
        </Container>
      </section>

      {/* ---- Why a programme ------------------------------------- */}
      {/* Hidden in the CRM → this block is left out. */}
      {copy["solutions.programme"] && (
        <section className="relative border-t border-line surface-inverse bg-hero-grad section-y">
          {/* This band was a flat `bg-surface` between two light sections, so
              the page read as one continuous slab. Inverting it breaks the
              rhythm and gives the programme points somewhere to sit. */}
          <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
            <SlideBackdrop
              variant="lattice"
              className="scroll-drift top-auto -right-[16%] -bottom-1/2 hidden aspect-square h-[150%] w-auto opacity-[0.22] lg:block"
            />
            <div className="absolute inset-0 bg-grid-on-inverse mask-radial-fade" />
          </div>
          <Container>
            <SectionHeading
              scroll
              eyebrow={copy["solutions.programme"].eyebrow ?? undefined}
              title={copy["solutions.programme"].title}
              description={copy["solutions.programme"].description ?? undefined}
            />
  
            <StaggerIn step={80} className="mt-12 grid gap-4 lg:grid-cols-3">
              {programme.map(({ icon, title, body }) => {
                const Icon = iconByName(icon);
                return (
                <div key={title}>
                  <div className="card-surface h-full p-6">
                    {Icon && (
                      <span className="grid size-11 place-items-center rounded-md bg-accent/10 text-accent-text">
                        <Icon className="size-5" strokeWidth={1.8} />
                      </span>
                    )}
                    <p className="mt-5 text-[1.0625rem] font-semibold">{title}</p>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
                      {body}
                    </p>
                  </div>
                </div>
                );
              })}
            </StaggerIn>
          </Container>
        </section>
      )}

      {/* Hidden in the CRM → this block is left out. */}
      {copy["solutions.cta"] && (
        <section className="bg-background section-y">
          <Container>
            <SectionHeading
              scroll
              eyebrow={copy["solutions.cta"].eyebrow ?? undefined}
              title={copy["solutions.cta"].title}
              description={copy["solutions.cta"].description ?? undefined}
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
      <FaqSection faqs={faqs} section={copy["solutions.faq"]} />
    </>
  );
}
