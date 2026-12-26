import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import {
  collectionBySlug,
  getProducts,
  productBySlug,
  productsIn,
} from "@/data/products";
import { getPageSections, sectionOr } from "@/data/site";
import { formatNumber } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { Aurora } from "@/components/ui/aurora";
import { SlideBackdrop } from "@/components/home/slide-backdrop";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { ProductDetail } from "@/components/product/product-detail";
import { ProductCarousel } from "@/components/product/product-carousel";
import { GARMENT_LABELS } from "@/components/product/garment";

/** Every SKU is known at build time — prerender the lot. */
export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/products/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const product = await productBySlug(slug);
  if (!product) return { title: "Product not found" };

  return {
    title: product.name,
    /* Assembled from parts rather than one template: a gift set has neither
       colourways nor a size run, and the naive version rendered
       "0 colourways, sizes undefined-undefined" for one. The fabric clause
       carries no trailing stop so the join does not produce "GSM., MOQ". */
    description:
      [
        `${product.fabric}${product.gsm ? `, ${product.gsm}` : ""}`,
        `MOQ ${formatNumber(product.moq)} units`,
        product.colours.length > 0 ? `${product.colours.length} colourways` : null,
        product.sizes.length > 0
          ? `sizes ${product.sizes[0]}\u2013${product.sizes.at(-1)}`
          : null,
      ]
        .filter(Boolean)
        .join(", ") + ". Custom branding; bulk pricing on request.",
    alternates: { canonical: `/products/${slug}` },
    openGraph: {
      title: `${product.name} | BOSS`,
      description: product.fabric,
      images: product.images?.length ? [product.images[0]] : undefined,
    },
  };
}

export default async function ProductPage(
  props: PageProps<"/products/[slug]">,
) {
  const { slug } = await props.params;
  const product = await productBySlug(slug);
  if (!product) notFound();

  const collection = await collectionBySlug(product.collection);
  if (!collection) notFound();

  const [inCollection, copy] = await Promise.all([
    productsIn(product.collection),
    getPageSections("product."),
  ]);
  // Same collection, this product excluded.
  const related = inCollection.filter((p) => p.slug !== product.slug);
  const spec = sectionOr(copy["product.specification"], {
    title: "Specification",
    description:
      "Every figure is confirmed against your tech pack before production. Custom fabric, weight and trims are available on contract runs.",
    ctaLabel: "Request a sample",
    ctaHref: "/quote?intent=sample",
  });

  const specs: { label: string; value: string }[] = [
    { label: "Silhouette", value: GARMENT_LABELS[product.garment] },
    { label: "Fabric", value: product.fabric },
    ...(product.gsm ? [{ label: "Weight", value: product.gsm }] : []),
    {
      label: "Size run",
      value: product.sizes.length > 0 ? product.sizes.join(" · ") : "One size",
    },
    /* Gift sets have no colourways - leave the row out rather than show a blank. */
    ...(product.colours.length > 0
      ? [{ label: "Colourways", value: product.colours.map((c) => c.name).join(", ") }]
      : []),
    { label: "Minimum order", value: `${formatNumber(product.moq)} units` },
    { label: "Branding", value: "Screen print, embroidery, DTF or sublimation" },
    { label: "Lead time", value: "Sample 5–7 days · bulk 18–24 days" },
    { label: "Packing", value: "Poly-bagged, barcoded master cartons" },
  ];

  /* Product schema so listings can win rich results. */
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.fabric,
    sku: product.slug,
    brand: { "@type": "Brand", name: "BossBrand" },
    category: collection.name,
    ...(product.images?.length
      ? { image: product.images.map((i) => `https://bossworks.ai${i}`) }
      : {}),
    /* No price in the offer: pricing is quote-only (spec §18), and publishing
       an invented figure in structured data would be worse than omitting it. */
    offers: {
      "@type": "Offer",
      availability:
        product.status === "made-to-order"
          ? "https://schema.org/PreOrder"
          : "https://schema.org/InStock",
      priceCurrency: "INR",
      url: `https://bossworks.ai/products/${product.slug}`,
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* --- Detail --------------------------------------------------- */}
      <section className="relative surface-inverse bg-hero-grad pt-28 pb-10 sm:pt-36 sm:pb-12 lg:pb-14">
        {/* Decorative layers clipped here, not on the <section>:
            overflow-hidden there would make it a scroll container and freeze
            every view() timeline inside. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
          <Aurora />
          {/* `rings` was tried first and read as scattered rectangles: its
              inner circle is dashed, and scaled to 200% height a 1.4px dash
              renders as a fat block. Contours are unbroken strokes, so they
              survive being blown up. Held at 0.12 — at 0.26 the arcs cut
              straight across the headline and the CTA. */}
          <SlideBackdrop
            variant="contours"
            className="scroll-drift top-auto -right-[18%] -bottom-1/3 hidden aspect-square h-[130%] w-auto opacity-[0.12] lg:block"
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
          <nav aria-label="Breadcrumb" className="mb-8">
            <ol className="flex flex-wrap items-center gap-2 font-mono text-[0.6875rem] tracking-wider text-muted uppercase">
              <li>
                <Link href="/" className="hover:text-accent-text">
                  Home
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link href="/products" className="hover:text-accent-text">
                  Catalog
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li>
                <Link
                  href={`/collections/${collection.slug}`}
                  className="hover:text-accent-text"
                >
                  {collection.name}
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li className="text-foreground">{product.name}</li>
            </ol>
          </nav>

          <ProductDetail product={product} collection={collection} />
        </Container>
      </section>

      {/* --- Specification -------------------------------------------- */}
      <section className="border-t border-line bg-background section-y">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[20rem_1fr] lg:gap-16">
            <Reveal>
              <h2 className="text-display-sm">{spec.title}</h2>
              {spec.description && (
                <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted">
                  {spec.description}
                </p>
              )}
              <ButtonLink
                href={spec.ctaHref ?? "/quote?intent=sample"}
                variant="secondary"
                className="mt-6"
              >
                {spec.ctaLabel ?? "Request a sample"}
                <ArrowRight className="size-4" strokeWidth={2.2} />
              </ButtonLink>
            </Reveal>

            <Reveal delay={0.1}>
              <dl className="divide-y divide-line overflow-hidden rounded-2xl border border-line">
                {specs.map((s) => (
                  <div
                    key={s.label}
                    className="grid gap-1 px-5 py-4 sm:grid-cols-[11rem_1fr] sm:gap-4"
                  >
                    <dt className="font-mono text-[0.6875rem] tracking-wider text-muted uppercase sm:pt-0.5">
                      {s.label}
                    </dt>
                    <dd className="text-[0.9375rem] text-foreground/85">
                      {s.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </Container>
      </section>

      {/* --- Related -------------------------------------------------- */}
      {related.length > 0 && (
        <div className="border-t border-line bg-surface">
          <ProductCarousel collection={collection} products={related} />
        </div>
      )}
    </>
  );
}
