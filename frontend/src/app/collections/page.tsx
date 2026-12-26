import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getCollections, getProducts } from "@/data/products";
import { formatNumber } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { FaqJsonLd, FaqSection } from "@/components/ui/faq-section";
import { fillTokens, getFaqs, getPageCopy, sectionOr } from "@/data/site";

export const metadata: Metadata = {
  title: "All Collections",
  description:
    "Eight collections of bulk apparel, corporate merchandise and gifting — t-shirts, hoodies, uniforms, caps, gifting, welcome kits, event merch and promotional products.",
  alternates: { canonical: "/collections" },
};

export default async function CollectionsIndexPage() {
  const [collections, products, faqs, copy] = await Promise.all([
    getCollections(),
    getProducts(),
    getFaqs("collections"),
    getPageCopy("collections"),
  ]);

  // {skus} in the standfirst is the live catalogue count.
  const hero = sectionOr(copy["page.collections.hero"], {
    title: "Eight departments.",
    highlight: "One purchase order.",
    description:
      "{skus} SKUs in total. Every collection is stocked as blanks and open for custom production.",
  });
  const standfirst = fillTokens(hero.description, {
    skus: formatNumber(products.length),
  });
  // Count once here rather than per card: one fetch, not eight.
  const countIn = (slug: string) =>
    products.filter((p) => p.collection === slug).length;

  return (
    <>
      <section className="relative overflow-hidden surface-inverse pt-32 pb-10 sm:pt-40 sm:pb-12 lg:pt-44 lg:pb-14">
        <div aria-hidden className="absolute inset-0 bg-grid mask-radial-fade" />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-background"
        />

        <Container className="relative">
          <Reveal>
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex items-center gap-2 font-mono text-[0.6875rem] tracking-wider text-muted uppercase">
                <li>
                  <Link href="/" className="hover:text-accent-text">
                    Home
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li className="text-foreground">Collections</li>
              </ol>
            </nav>

            <h1 className="text-display-lg">
              {hero.title}
              {hero.highlight && (
                <>
                  <br />
                  <span className="bg-gradient-to-r from-gold-600 via-gold-500 to-gold-400 bg-clip-text text-transparent">
                    {hero.highlight}
                  </span>
                </>
              )}
            </h1>

            {standfirst && (
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
                {standfirst}
              </p>
            )}
          </Reveal>
        </Container>
      </section>

      <section className="bg-background pb-24">
        <Container>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {collections.map((c, i) => {
              const count = countIn(c.slug);
              return (
                <Reveal key={c.slug} delay={Math.min(i, 5) * 0.06} as="article">
                  <Link
                    href={`/collections/${c.slug}`}
                    className="group flex h-full flex-col overflow-hidden rounded-[1.75rem] border border-line bg-surface-raised transition-all duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1.5 hover:border-accent/40 hover:shadow-[0_36px_80px_-32px_var(--shadow-brand)]"
                  >
                    {/* 3:2 preserves the banner's baked-in typography */}
                    <div className="relative aspect-[3/2] overflow-hidden bg-surface">
                      {c.image && (
                        <Image
                          src={c.image}
                          alt={c.name}
                          fill
                          sizes="(min-width: 1024px) 32vw, (min-width: 640px) 46vw, 100vw"
                          className="object-cover transition-transform duration-[1100ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.07]"
                        />
                      )}
                      <span className="absolute top-3.5 right-3.5 grid size-8 place-items-center rounded-full bg-background/75 text-muted backdrop-blur transition-all duration-300 group-hover:bg-accent group-hover:text-accent-foreground">
                        <ArrowUpRight className="size-3.5" strokeWidth={2.2} />
                      </span>
                    </div>

                    <span
                      aria-hidden
                      className="block h-0.5 w-0 bg-accent transition-all duration-700 ease-[var(--ease-out-expo)] group-hover:w-full"
                    />

                    <div className="flex flex-1 flex-col p-5">
                      <p className="text-[0.8125rem] leading-snug text-muted">
                        {c.tagline}
                      </p>
                      <div className="mt-auto flex items-baseline justify-between gap-3 border-t border-line pt-4">
                        <span className="font-mono text-[0.6875rem] text-muted">
                          {formatNumber(count)} SKUs · MOQ{" "}
                          {formatNumber(c.moq)}
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </div>

          <Reveal delay={0.2} className="mt-14 flex justify-center">
            <ButtonLink href="/products" size="lg" variant="secondary">
              Browse the full catalogue
              <ArrowRight className="size-4" strokeWidth={2.2} />
            </ButtonLink>
          </Reveal>
        </Container>
      </section>

      <FaqJsonLd faqs={faqs} />
      <FaqSection faqs={faqs} section={copy["collections.faq"]} />
    </>
  );
}
