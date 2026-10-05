"use client";

import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import type { Collection, Product } from "@/types";
import { cn, formatNumber } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { useCarousel } from "@/components/ui/use-carousel";
import { ProductCard } from "./product-card";

/**
 * One collection's products as a horizontal carousel: 4 visible on desktop,
 * scrolling to reveal the rest, with a "View all" through to the collection
 * page. Used once per collection on /products.
 */
export function ProductCarousel({
  collection,
  products,
  /** Cap how many enter the rail; the rest live on the collection page. */
  limit = 8,
}: {
  collection: Collection;
  products: Product[];
  limit?: number;
}) {
  const { ref, page, atStart, atEnd, progress } = useCarousel();
  const visible = products.slice(0, limit);
  const href = `/collections/${collection.slug}`;

  return (
    <section
      id={collection.slug}
      /* scroll-mt clears the fixed header when jump-links land here */
      className="scroll-mt-28 py-14 lg:py-16"
    >
      <Container>
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-xl">
            <div className="flex items-center gap-3">
              <h2 className="text-display-sm">
                <Link href={href} className="hover:text-accent-text">
                  {collection.name}
                </Link>
              </h2>
              <span className="mt-1 shrink-0 rounded-full bg-foreground/[0.06] px-2.5 py-1 font-mono text-[0.6875rem] text-muted">
                {formatNumber(products.length)}
              </span>
            </div>
            <p className="mt-2.5 text-[0.9375rem] leading-relaxed text-muted">
{collection.tagline}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href={href}
              className="group inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2.5 text-[0.8125rem] font-medium whitespace-nowrap transition-all duration-300 hover:border-accent hover:bg-accent hover:text-accent-foreground"
            >
              View all
              <ArrowRight
                className="size-3.5 transition-transform duration-300 group-hover:translate-x-0.5"
                strokeWidth={2.2}
              />
            </Link>

            {/* Arrows are supplementary — the rail scrolls natively without them */}
            <div className="hidden items-center gap-2 sm:flex">
              <button
                type="button"
                onClick={() => page(-1)}
                disabled={atStart}
                aria-label={`Previous ${collection.name} products`}
                className="grid size-10 place-items-center rounded-full border border-line-strong text-foreground transition-all duration-300 hover:border-accent hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-30"
              >
                <ArrowLeft className="size-4" strokeWidth={2.2} />
              </button>
              <button
                type="button"
                onClick={() => page(1)}
                disabled={atEnd}
                aria-label={`Next ${collection.name} products`}
                className="grid size-10 place-items-center rounded-full border border-line-strong text-foreground transition-all duration-300 hover:border-accent hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-30"
              >
                <ArrowRight className="size-4" strokeWidth={2.2} />
              </button>
            </div>
          </div>
        </div>
      </Container>

      {/* Rail bleeds past the container so the next card peeks in — the cue
          that there is more to scroll. Widths give 4-up at xl. */}
      <div
        ref={ref}
        role="region"
        aria-label={`${collection.name} products`}
        className="mt-8 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-3 [scrollbar-width:none] sm:px-8 lg:px-12 [&::-webkit-scrollbar]:hidden"
      >
        {visible.map((product) => (
          <div
            key={product.slug}
            data-slide
            className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[30%] xl:w-[23%]"
          >
            <ProductCard product={product} />
          </div>
        ))}

        {/* Tail card through to the full collection */}
        {products.length > visible.length && (
          <div data-slide className="w-[78%] shrink-0 snap-start sm:w-[44%] lg:w-[30%] xl:w-[23%]">
            <Link
              href={href}
              className="group flex h-full flex-col items-center justify-center gap-4 rounded-3xl border border-dashed border-line-strong bg-surface p-8 text-center transition-all duration-400 hover:border-accent hover:bg-accent/[0.04]"
            >
              <span className="grid size-14 place-items-center rounded-full border border-line-strong transition-all duration-400 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground">
                <ArrowRight className="size-5" strokeWidth={2.2} />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">
                +{products.length - visible.length} more
              </span>
              <span className="text-[0.8125rem] text-muted">
                See all {products.length} {collection.name.toLowerCase()}
              </span>
            </Link>
          </div>
        )}
      </div>

      {/* Progress rail, shown only while the track actually overflows */}
      <Container className="mt-3">
        <div
          className={cn(
            "h-0.5 w-full overflow-hidden rounded-full bg-foreground/[0.07] transition-opacity duration-300",
            atStart && atEnd && "opacity-0",
          )}
        >
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-200"
            style={{ width: `${Math.max(progress * 100, 8)}%` }}
          />
        </div>
      </Container>
    </section>
  );
}
