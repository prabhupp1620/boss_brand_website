import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Check } from "lucide-react";
import {
  collectionBySlug,
  getCollections,
  getProducts,
  productsIn,
} from "@/data/products";
import { getContentBlocks, getPageSections, sectionOr } from "@/data/site";
import { formatNumber } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { Aurora } from "@/components/ui/aurora";
import { SlideBackdrop } from "@/components/home/slide-backdrop";
import { ButtonLink } from "@/components/ui/button";
import { Reveal } from "@/components/ui/reveal";
import { ProductGridPaged } from "@/components/product/product-grid-paged";

/** All eight collections are known at build time, so prerender every one. */
export async function generateStaticParams() {
  const collections = await getCollections();
  return collections.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata(
  props: PageProps<"/collections/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const collection = await collectionBySlug(slug);

  if (!collection) return { title: "Collection not found" };

  const count = (await productsIn(slug)).length;
  return {
    title: collection.name,
    description: `${collection.tagline}. ${count} SKUs, MOQ ${collection.moq}, Bulk pricing on request. Factory-direct bulk pricing from BOSS.`,
    alternates: { canonical: `/collections/${slug}` },
    openGraph: {
      title: `${collection.name} | BOSS`,
      description: collection.tagline,
      images: collection.image ? [collection.image] : undefined,
    },
  };
}

export default async function CollectionPage(
  props: PageProps<"/collections/[slug]">,
) {
  const { slug } = await props.params;
  const collection = await collectionBySlug(slug);

  if (!collection) notFound();

  // One catalogue fetch covers this collection's grid and the "other
  // collections" strip at the foot of the page.
  const [allProducts, collections, proof, copy] = await Promise.all([
    getProducts(),
    getCollections(),
    getContentBlocks("collection.proof"),
    getPageSections("collection."),
  ]);
  const othersCopy = sectionOr(copy["collection.others"], {
    title: "Browse other collections",
  });
  const products = allProducts.filter((p) => p.collection === slug);
  const others = collections.filter((c) => c.slug !== slug);
  const countIn = (s: string) =>
    allProducts.filter((p) => p.collection === s).length;

  return (
    <>
      {/* --- Collection header ---------------------------------------- */}
      <section className="relative surface-inverse bg-hero-grad pt-32 pb-10 sm:pt-40 sm:pb-12 lg:pt-44 lg:pb-14">
      {/* Decorative layers clipped here, not on the <section>:
          overflow-hidden there would make it a scroll container and freeze
          every view() timeline inside. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <Aurora />
        <SlideBackdrop
          variant="ribbons"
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
          <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <div>
              <Reveal>
                <nav aria-label="Breadcrumb" className="scroll-in-left mb-6">
                  <ol className="flex flex-wrap items-center gap-2 font-mono text-[0.6875rem] tracking-wider text-muted uppercase">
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
                    <li className="text-foreground">{collection.name}</li>
                  </ol>
                </nav>

                <h1 className="scroll-rise scroll-step-1 text-display-md">{collection.name}</h1>

                <p className="scroll-rise scroll-step-2 mt-5 max-w-xl text-lg leading-relaxed text-muted">
                  {collection.tagline}
                </p>

                <dl className="mt-8 flex flex-wrap gap-x-10 gap-y-5 border-t border-line pt-6">
                  <div>
                    <dt className="text-[0.6875rem] tracking-wider text-muted uppercase">
                      Pricing
                    </dt>
                    <dd className="mt-1 font-display text-2xl font-extrabold tracking-tight">
                      On quote
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.6875rem] tracking-wider text-muted uppercase">
                      MOQ
                    </dt>
                    <dd className="tabular mt-1 font-display text-2xl font-extrabold tracking-tight">
                      {formatNumber(collection.moq)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[0.6875rem] tracking-wider text-muted uppercase">
                      SKUs live
                    </dt>
                    <dd className="tabular mt-1 font-display text-2xl font-extrabold tracking-tight">
                      {formatNumber(products.length)}
                    </dd>
                  </div>
                </dl>

                <ul className="mt-7 flex flex-wrap gap-x-6 gap-y-2">
                  {proof.map((block) => (
                    <li
                      key={block.body}
                      className="flex items-center gap-1.5 text-[0.8125rem] text-muted"
                    >
                      <Check
                        className="size-3.5 shrink-0 text-accent-text"
                        strokeWidth={2.6}
                      />
                      {block.body}
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>

            {collection.image && (
              <Reveal delay={0.12}>
                {/* 3:2 matches the source banner, which already carries the
                    collection name — so no text is overlaid here. */}
                <div className="relative aspect-[3/2] overflow-hidden rounded-[1.75rem] border border-line bg-surface shadow-[0_32px_80px_-40px_var(--shadow-brand)]">
                  <Image
                    src={collection.image}
                    alt={collection.name}
                    fill
                    priority
                    sizes="(min-width: 1024px) 45vw, 100vw"
                    className="object-cover"
                  />
                </div>
              </Reveal>
            )}
          </div>
        </Container>
      </section>

      {/* --- Listing -------------------------------------------------- */}
      <section className="bg-background pb-24">
        <Container>
          <ProductGridPaged products={products} />
        </Container>
      </section>

      {/* --- Other collections ---------------------------------------- */}
      <section className="border-t border-line bg-surface section-y">
        <Container>
          <Reveal>
            <h2 className="text-display-sm">{othersCopy.title}</h2>
          </Reveal>

          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((c, i) => (
              /* min-w-0 on the grid item and the flex child: without it their
                 automatic minimum is min-content, and the nowrap/truncated
                 title forces the whole row wider than a 320px viewport. */
              <Reveal key={c.slug} delay={Math.min(i, 4) * 0.05} className="min-w-0">
                <Link
                  href={`/collections/${c.slug}`}
                  className="group flex h-full min-w-0 items-center gap-4 rounded-2xl border border-line bg-surface-raised p-4 transition-all duration-400 hover:border-accent/40 hover:shadow-[0_18px_44px_-28px_var(--shadow-brand)]"
                >
                  {c.image && (
                    <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-surface">
                      <Image
                        src={c.image}
                        alt=""
                        fill
                        sizes="64px"
                        className="object-cover"
                      />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="truncate text-[0.9375rem] font-semibold">
                      {c.name}
                    </p>
                    <p className="mt-0.5 font-mono text-[0.6875rem] text-muted">
                      {formatNumber(countIn(c.slug))} SKUs
                    </p>
                  </div>
                  <ArrowRight
                    className="ml-auto size-4 shrink-0 -translate-x-1 text-accent-text opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                    strokeWidth={2.2}
                  />
                </Link>
              </Reveal>
            ))}
          </div>

          {/* Label stays short and fixed — interpolating the collection name
              made this pill wider than a small phone, and Button is nowrap. */}
          <Reveal delay={0.2} className="mt-12 flex justify-center">
            <ButtonLink href="/quote" size="lg">
              Request a quote
              <ArrowRight className="size-4" strokeWidth={2.2} />
            </ButtonLink>
          </Reveal>
        </Container>
      </section>
    </>
  );
}
