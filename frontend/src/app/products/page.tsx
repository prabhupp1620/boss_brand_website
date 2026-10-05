import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCollections, getProducts } from "@/data/products";
import { formatNumber } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { Aurora } from "@/components/ui/aurora";
import { SlideBackdrop } from "@/components/home/slide-backdrop";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { ProductCarousel } from "@/components/product/product-carousel";

export const metadata: Metadata = {
  title: "All Products — Bulk Apparel, Merchandise & Gifting",
  description:
    "Browse every BOSS collection: corporate t-shirts, hoodies, uniforms, caps, gifting, welcome kits, event merchandise and promotional products. Factory-direct volume pricing.",
  alternates: { canonical: "/products" },
};

/**
 * Catalogue overview. One carousel per collection so a buyer can scan the
 * whole range without committing to a category, then drill into any
 * collection page for the full list.
 */
export default async function ProductsPage() {
  const [collections, products] = await Promise.all([
    getCollections(),
    getProducts(),
  ]);

  const rails = collections.map((collection) => ({
    collection,
    products: products.filter((p) => p.collection === collection.slug),
  })).filter((r) => r.products.length > 0);

  return (
    <>
      {/* --- Page header ---------------------------------------------- */}
      <section className="relative surface-inverse bg-hero-grad pt-32 pb-10 sm:pt-40 sm:pb-12 lg:pt-44 lg:pb-14">
      {/* Decorative layers clipped here, not on the <section>:
          overflow-hidden there would make it a scroll container and freeze
          every view() timeline inside. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <Aurora />
        <SlideBackdrop
          variant="halftone"
          className="top-auto -right-[12%] -bottom-2/3 hidden aspect-square h-[240%] w-auto opacity-[0.3] lg:block"
        />
        <div className="absolute inset-0 bg-grid-on-inverse mask-radial-fade" />
        <span className="bg-grad-accent absolute inset-x-0 bottom-0 h-px opacity-50 mask-fade-x" />
      </div>

        <div aria-hidden className="absolute inset-0 bg-grid mask-radial-fade" />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-background"
        />

        <Container className="relative">
          <Reveal>
            <nav aria-label="Breadcrumb" className="scroll-in-left mb-6">
              <ol className="flex items-center gap-2 font-mono text-[0.6875rem] tracking-wider text-muted uppercase">
                <li>
                  <Link href="/" className="hover:text-accent-text">
                    Home
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li className="text-foreground">Products</li>
              </ol>
            </nav>

            <h1 className="scroll-rise scroll-step-1 text-display-lg">
              Everything we make,
              <br />
              <span className="bg-gradient-to-r from-gold-600 via-gold-500 to-gold-400 bg-clip-text text-transparent">
                in one catalogue.
              </span>
            </h1>

            <p className="scroll-rise scroll-step-2 mt-6 max-w-2xl text-lg leading-relaxed text-muted">
              {formatNumber(products.length)} SKUs across{" "}
              {collections.length} collections. Every line is stocked as blanks
              and open for custom branding — sized, printed and packed to your
              spec.
            </p>
          </Reveal>

          {/* Jump nav — anchors down to each collection's rail */}
          <Reveal delay={0.1}>
            <div className="mt-10 flex flex-wrap gap-2">
              {rails.map(({ collection, products }) => (
                <a
                  key={collection.slug}
                  href={`#${collection.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface-raised/70 px-3.5 py-2 text-[0.8125rem] font-medium backdrop-blur transition-all duration-300 hover:border-accent hover:text-accent-text"
                >
                  {collection.name}
                  <span className="font-mono text-[0.6875rem] text-muted">
                    {products.length}
                  </span>
                </a>
              ))}
            </div>
          </Reveal>
        </Container>
      </section>

      {/* --- One carousel per collection ------------------------------ */}
      <div className="divide-y divide-line bg-background">
        {rails.map(({ collection, products }) => (
          <ProductCarousel
            key={collection.slug}
            collection={collection}
            products={products}
          />
        ))}
      </div>

      {/* --- Closing CTA ---------------------------------------------- */}
      <section className="border-t border-line bg-surface section-y">
        <Container>
          <Reveal className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl">
              <h2 className="text-display-sm">Can&apos;t find the spec?</h2>
              <p className="mt-3 text-base leading-relaxed text-muted">
                We manufacture to order. Send a tech pack or a reference and our
                team will come back with costed options.
              </p>
            </div>
            <ButtonLink href="/quote" size="lg">
              Request a custom quote
              <ArrowRight className="size-4" strokeWidth={2.2} />
            </ButtonLink>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
