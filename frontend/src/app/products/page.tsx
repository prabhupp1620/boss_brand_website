import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { getCollections, getProducts } from "@/data/products";
import type { Product } from "@/types";
import { formatNumber } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { Aurora } from "@/components/ui/aurora";
import { SlideBackdrop } from "@/components/home/slide-backdrop";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { ProductCarousel } from "@/components/product/product-carousel";
import { ProductCard } from "@/components/product/product-card";
import { GARMENT_LABEL } from "@/lib/garments";
import { FaqJsonLd, FaqSection } from "@/components/ui/faq-section";
import { fillTokens, getFaqs, getPageCopy, sectionOr } from "@/data/site";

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
 *
 * With `?search=` or `?garment=` it becomes a flat filtered grid instead —
 * that is where the header's search overlay sends "see all results" and
 * every category hit, so those links have to land on real results rather
 * than silently re-showing the whole catalogue.
 */
export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string; garment?: string }>;
}) {
  const params = await searchParams;
  const search = params.search?.trim() || undefined;
  const garment = params.garment?.trim() || undefined;
  const filtered = Boolean(search || garment);

  const [collections, products, faqs, copy] = await Promise.all([
    getCollections(),
    getProducts(filtered ? { search, garment } : undefined),
    getFaqs("products"),
    getPageCopy("products"),
  ]);

  if (filtered) {
    return (
      <FilteredProducts
        products={products}
        search={search}
        garment={garment}
      />
    );
  }

  const rails = collections.map((collection) => ({
    collection,
    products: products.filter((p) => p.collection === collection.slug),
  })).filter((r) => r.products.length > 0);

  // {skus} and {collections} in the standfirst are live counts.
  const hero = sectionOr(copy["page.products.hero"], {
    title: "Everything we make,",
    highlight: "in one catalogue.",
    description:
      "{skus} SKUs across {collections} collections. Every line is stocked as blanks and open for custom branding — sized, printed and packed to your spec.",
  });
  const standfirst = fillTokens(hero.description, {
    skus: formatNumber(products.length),
    collections: collections.length,
  });
  const cta = sectionOr(copy["products.cta"], {
    title: "Can't find the spec?",
    description:
      "We manufacture to order. Send a tech pack or a reference and our team will come back with costed options.",
    ctaLabel: "Request a custom quote",
    ctaHref: "/quote",
  });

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
              <p className="scroll-rise scroll-step-2 mt-6 max-w-2xl text-lg leading-relaxed text-muted">
                {standfirst}
              </p>
            )}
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
              <h2 className="text-display-sm">{cta.title}</h2>
              {cta.description && (
                <p className="mt-3 text-base leading-relaxed text-muted">
                  {cta.description}
                </p>
              )}
            </div>
            <ButtonLink href={cta.ctaHref ?? "/quote"} size="lg">
              {cta.ctaLabel ?? "Request a custom quote"}
              <ArrowRight className="size-4" strokeWidth={2.2} />
            </ButtonLink>
          </Reveal>
        </Container>
      </section>

      <FaqJsonLd faqs={faqs} />
      <FaqSection faqs={faqs} section={copy["products.faq"]} />
    </>
  );
}

/**
 * Flat result grid for `?search=` / `?garment=`.
 *
 * Deliberately plain: this is a results page people arrive at from the search
 * overlay and leave again quickly, so it shows what matched, how to widen the
 * search, and nothing else.
 */
function FilteredProducts({
  products,
  search,
  garment,
}: {
  products: Product[];
  search?: string;
  garment?: string;
}) {
  const heading = garment
    ? (GARMENT_LABEL[garment] ?? garment)
    : `Results for \u201c${search}\u201d`;

  return (
    <>
      <section className="relative surface-inverse bg-hero-grad pt-32 pb-10 sm:pt-40 sm:pb-12">
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <Aurora />
          <div className="absolute inset-0 bg-grid-on-inverse mask-radial-fade" />
        </div>
        <Container className="relative">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-2 font-mono text-[0.6875rem] tracking-wider text-muted uppercase">
              <li>
                <Link href="/" className="hover:text-accent-text">
                  Home
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link href="/products" className="hover:text-accent-text">
                  Products
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li className="text-foreground">{garment ? "Category" : "Search"}</li>
            </ol>
          </nav>
          <h1 className="text-display-sm">{heading}</h1>
          <p className="mt-4 text-base text-muted">
            {products.length === 0
              ? "No products matched."
              : `${formatNumber(products.length)} product${products.length === 1 ? "" : "s"}.`}
          </p>
        </Container>
      </section>

      <Container className="section-y">
        {products.length === 0 ? (
          <div className="rounded-2xl border border-line bg-surface p-10 text-center">
            <p className="text-lg font-medium">Nothing matched</p>
            <p className="mx-auto mt-2 max-w-md text-[0.9375rem] leading-relaxed text-muted">
              Try a broader term, browse the full catalogue, or tell us what you
              need and we will source it.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/products" size="sm" variant="secondary">
                All products
              </ButtonLink>
              <ButtonLink href="/quote" size="sm">
                Request a quote
                <ArrowRight className="size-3.5" strokeWidth={2.2} />
              </ButtonLink>
            </div>
          </div>
        ) : (
          <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        )}
      </Container>
    </>
  );
}
