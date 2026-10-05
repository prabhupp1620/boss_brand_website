"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, SlidersHorizontal } from "lucide-react";
import type { Collection, Product } from "@/types";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import type { PageSection } from "@/data/site";
import { SectionHeading } from "@/components/ui/section-heading";
import { ButtonLink } from "@/components/ui/button";
import { ProductCard } from "@/components/product/product-card";

const ALL = "all";

/** Two rows of four. The homepage previews the catalogue; it doesn't list it. */
const PREVIEW_COUNT = 8;

/**
 * Catalogue preview. Shows at most 8 products — two rows of four — whichever
 * filter is active, then hands off to the full listing. Previously it rendered
 * every matching SKU, which put all 76 on the homepage under "All products".
 *
 * "View all" is contextual: it goes to the selected collection when one is
 * filtered, and to the whole catalogue otherwise.
 */
export function ProductShowcase({
  collections,
  products,
  section,
}: {
  collections: Collection[];
  products: Product[];
  section: PageSection;
}) {
  const [active, setActive] = useState<string>(ALL);

  const filters = useMemo(
    () => [
      { slug: ALL, name: "All products", count: products.length },
      ...collections.map((c) => ({
        slug: c.slug,
        name: c.name,
        count: products.filter((p) => p.collection === c.slug).length,
      })).filter((f) => f.count > 0),
    ],
    [],
  );

  const matching = useMemo(
    () =>
      active === ALL
        ? products
        : products.filter((p) => p.collection === active),
    [active],
  );

  const visible = matching.slice(0, PREVIEW_COUNT);
  const viewAllHref = active === ALL ? "/products" : `/collections/${active}`;
  const activeName =
    filters.find((f) => f.slug === active)?.name ?? "All products";

  return (
    <section id="products" className="bg-background section-y">
      <Container className="scroll-rise">
        <SectionHeading
          eyebrow={section.eyebrow ?? undefined}
          title={section.title}
          description={section.description ?? undefined}
          action={
            <Link
              href="/products"
              className="group inline-flex items-center gap-2 text-sm font-medium text-foreground"
            >
              Browse all SKUs
              <span className="grid size-8 place-items-center rounded-full border border-line-strong transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground">
                <ArrowRight className="size-3.5" strokeWidth={2.2} />
              </span>
            </Link>
          }
        />

        {/* Filter rail — scrolls horizontally on small screens rather than
            wrapping into a tall stack that pushes the grid off-screen. */}
        <div className="mt-12 flex items-center gap-3">
          <SlidersHorizontal
            className="hidden size-4 shrink-0 text-muted sm:block"
            strokeWidth={1.9}
          />
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
            {filters.map((f) => (
              <button
                key={f.slug}
                type="button"
                onClick={() => setActive(f.slug)}
                aria-pressed={active === f.slug}
                className={cn(
                  "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-[0.8125rem] font-medium whitespace-nowrap transition-all duration-300 ease-[var(--ease-out-expo)]",
                  active === f.slug
                    ? "border-transparent bg-grad-accent text-accent-foreground shadow-[0_6px_20px_-8px_var(--shadow-accent)]"
                    : "border-line text-muted hover:border-line-strong hover:text-foreground",
                )}
              >
                {f.name}
                <span
                  className={cn(
                    "font-mono text-[0.6875rem]",
                    active === f.slug ? "text-white/70" : "text-muted/70",
                  )}
                >
                  {f.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((product, i) => (
            <motion.div
              /* Keyed on filter too, so cards re-animate when the set changes */
              key={`${active}-${product.slug}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.45,
                delay: Math.min(i, 8) * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
              /* Grid item must stretch, or short cards won't bottom-align
                 their pricing block with tall ones in the same row. */
              className="h-full"
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>

        <div className="mt-8 flex flex-col items-center gap-3">
          <p className="text-[0.8125rem] text-muted">
            Showing {visible.length} of {matching.length} in{" "}
            <span className="text-foreground">{activeName}</span>
          </p>
          <ButtonLink href={viewAllHref} size="lg" variant="secondary">
            View all {matching.length}
            <ArrowRight className="size-4" strokeWidth={2.2} />
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
