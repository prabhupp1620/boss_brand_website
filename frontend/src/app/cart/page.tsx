import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { EnquiryBasket } from "@/components/product/enquiry-basket";
import { getProducts } from "@/data/products";
import { getPageCopy, sectionOr } from "@/data/site";

export const metadata: Metadata = {
  title: "Your Enquiry",
  description:
    "Review the products in your enquiry, adjust size runs, and send the whole basket for a single costed quote.",
  /* A personal basket has nothing to index. */
  robots: { index: false, follow: true },
};

export default async function CartPage() {
  // The basket stores slugs; resolve them against the live catalogue.
  const [products, copy] = await Promise.all([
    getProducts(),
    getPageCopy("cart"),
  ]);
  const hero = sectionOr(copy["page.cart.hero"], {
    title: "Your enquiry",
    description:
      "Adjust the size run on any line — volume pricing recalculates per product, not across the basket.",
  });

  return (
    <>
      <section className="relative overflow-hidden surface-inverse pt-32 pb-10 sm:pt-40 sm:pb-12 lg:pb-14">
        <div aria-hidden className="absolute inset-0 bg-grid mask-radial-fade" />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-background"
        />

        <Container className="relative">
          <nav aria-label="Breadcrumb" className="mb-6">
            <ol className="flex items-center gap-2 font-mono text-[0.6875rem] tracking-wider text-muted uppercase">
              <li>
                <Link href="/" className="hover:text-accent-text">
                  Home
                </Link>
              </li>
              <li aria-hidden>/</li>
              <li className="text-foreground">Enquiry</li>
            </ol>
          </nav>

          <h1 className="text-display-md">
            {hero.title}
            {hero.highlight && (
              <>
                {" "}
                <span className="text-accent-text">{hero.highlight}</span>
              </>
            )}
          </h1>
          {hero.description && (
            <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">
              {hero.description}
            </p>
          )}
        </Container>
      </section>

      <section className="bg-background pb-24">
        <Container>
          <EnquiryBasket products={products} />
        </Container>
      </section>
    </>
  );
}
