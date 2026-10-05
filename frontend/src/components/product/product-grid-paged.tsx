"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import {
  ArrowDown,
  ChevronDown,
  Loader2,
  RotateCcw,
  SlidersHorizontal,
} from "lucide-react";
import type { GarmentType, Product } from "@/types";
import { cn, formatNumber } from "@/lib/utils";
import { GARMENT_LABELS } from "./garment";
import { EmptyCollection } from "./empty-collection";
import { ProductCard } from "./product-card";

const PAGE_SIZE = 8;

type Sort = "featured" | "price-asc" | "price-desc";

const SORTS: { value: Sort; label: string }[] = [
  { value: "featured", label: "Featured" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];

function cheapest(p: Product) {
  return Math.min(...p.tiers.map((t) => t.price));
}

/**
 * Collection listing. Shows 8 products, then reveals 8 more per "Load more".
 *
 * Everything is already in memory, so paging is a slice — no request, no
 * spinner state that can get stuck. The brief flag on the button is purely so
 * the interaction reads as deliberate rather than instantaneous.
 */
export function ProductGridPaged({
  products,
  collectionName,
}: {
  products: Product[];
  /** Named in the empty state, so "this collection" can be specific. */
  collectionName?: string;
}) {
  const [shown, setShown] = useState(PAGE_SIZE);
  const [sort, setSort] = useState<Sort>("featured");
  const [garment, setGarment] = useState<GarmentType | "all">("all");

  // Silhouette filters, built from what this collection actually contains.
  const garmentFilters = useMemo(() => {
    const counts = new Map<GarmentType, number>();
    for (const p of products) {
      counts.set(p.garment, (counts.get(p.garment) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [products]);

  const filtered = useMemo(() => {
    const list =
      garment === "all"
        ? products
        : products.filter((p) => p.garment === garment);

    if (sort === "price-asc") {
      return [...list].sort((a, b) => cheapest(a) - cheapest(b));
    }
    if (sort === "price-desc") {
      return [...list].sort((a, b) => cheapest(b) - cheapest(a));
    }
    // Featured: badged products first, original order otherwise.
    return [...list].sort(
      (a, b) => Number(Boolean(b.badge)) - Number(Boolean(a.badge)),
    );
  }, [products, garment, sort]);

  const visible = filtered.slice(0, shown);
  const remaining = filtered.length - visible.length;

  /** Any filter/sort change resets paging back to the first 8. */
  function reset<T>(setter: (v: T) => void) {
    return (value: T) => {
      setter(value);
      setShown(PAGE_SIZE);
    };
  }

  const filtersActive = garment !== "all" || sort !== "featured";

  function clearFilters() {
    setGarment("all");
    setSort("featured");
    setShown(PAGE_SIZE);
  }

  return (
    <div>
      {/*
        --- Controls ---------------------------------------------------
        Sticky under the header. The filters used to scroll away with the
        page, so changing your mind four rows into the grid meant scrolling
        back up — on a collection of 76 that is the whole reason filters
        exist. `top-16` clears the condensed header.

        Given its own surface and border too: it previously sat as a bare row
        of pills floating directly under the hero with nothing tying it to
        the grid it controls.
      */}
      <div
        className={cn(
          "sticky top-16 z-30 -mx-2 flex-col gap-3 rounded-xl border border-line bg-background/85 px-3 py-3 backdrop-blur-md lg:flex-row lg:items-center lg:justify-between lg:gap-4",
          /* No toolbar on an empty collection — "All types 0" and a sort
             control over nothing is furniture, not a control. */
          products.length === 0 ? "hidden" : "flex",
        )}
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <SlidersHorizontal
            className="hidden size-4 shrink-0 text-muted sm:block"
            strokeWidth={1.9}
          />
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
            <button
              type="button"
              onClick={() => reset(setGarment)("all")}
              aria-pressed={garment === "all"}
              className={cn(
                "shrink-0 rounded-full border px-3.5 py-2 text-[0.8125rem] font-medium whitespace-nowrap transition-all duration-300",
                garment === "all"
                  ? "border-accent bg-accent text-accent-foreground"
                  : "border-line text-muted hover:border-line-strong hover:text-foreground",
              )}
            >
              All types{" "}
              <span className="font-mono text-[0.6875rem] opacity-70">
                {products.length}
              </span>
            </button>

            {garmentFilters.map(([type, count]) => (
              <button
                key={type}
                type="button"
                onClick={() => reset(setGarment)(type)}
                aria-pressed={garment === type}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-2 text-[0.8125rem] font-medium whitespace-nowrap transition-all duration-300",
                  garment === type
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-line text-muted hover:border-line-strong hover:text-foreground",
                )}
              >
                {GARMENT_LABELS[type]}{" "}
                <span className="font-mono text-[0.6875rem] opacity-70">
                  {count}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {/* Only appears once something is actually filtered — a permanent
              "Clear" on an unfiltered list is dead weight. */}
          {filtersActive && (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-2 text-[0.8125rem] font-medium text-accent-text transition-colors hover:bg-accent/10"
            >
              <RotateCcw className="size-3.5" strokeWidth={2.2} />
              Clear
            </button>
          )}

          {/* The native select sat as a browser-styled rectangle beside a row
              of pills. Wrapping it keeps the real <select> (so mobile gets
              the OS picker and keyboard works) inside a control that matches
              the chips. */}
          <div className="relative">
            <label htmlFor="sort" className="sr-only">
              Sort products
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => reset(setSort)(e.target.value as Sort)}
              className="appearance-none rounded-full border border-line-strong bg-surface-raised py-2 pr-9 pl-3.5 text-[0.8125rem] font-medium text-foreground transition-colors hover:border-accent focus-visible:border-accent focus-visible:outline-none"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden
              className="pointer-events-none absolute top-1/2 right-3 size-3.5 -translate-y-1/2 text-muted"
              strokeWidth={2.2}
            />
          </div>
        </div>
      </div>

      {/* --- Grid ----------------------------------------------------- */}
      {visible.length > 0 ? (
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visible.map((product, i) => (
            <motion.div
              key={product.slug}
              className="h-full"
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.4,
                /* Only stagger the newly revealed page, so earlier cards
                   don't re-animate on every Load more. */
                delay: (i % PAGE_SIZE) * 0.04,
                ease: [0.16, 1, 0.3, 1],
              }}
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      ) : (
        /* An empty COLLECTION and an over-narrow FILTER are different
           problems with different fixes, so they get different states. */
        <EmptyCollection
          variant={products.length === 0 ? "coming-soon" : "no-match"}
          collectionName={collectionName}
          onClear={clearFilters}
        />
      )}

      {/* --- Load more ------------------------------------------------
          Hidden when the grid is empty: "Showing 0 of 0" under an empty
          state is noise, and the progress bar rendered full (100%) because
          the denominator was zero, which read as "you've seen everything". */}
      <div
        className={cn(
          "mt-12 flex-col items-center gap-4",
          filtered.length === 0 ? "hidden" : "flex",
        )}
      >
        <p
          className="font-mono text-[0.6875rem] tracking-wider text-muted uppercase"
          aria-live="polite"
        >
          Showing {formatNumber(visible.length)} of{" "}
          {formatNumber(filtered.length)}
        </p>

        {/* Progress of how far through the list you are */}
        <div className="h-0.5 w-40 overflow-hidden rounded-full bg-foreground/[0.08]">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-500 ease-[var(--ease-out-expo)]"
            style={{
              width: `${filtered.length ? (visible.length / filtered.length) * 100 : 100}%`,
            }}
          />
        </div>

        {remaining > 0 && (
          <button
            type="button"
            onClick={() => setShown((n) => n + PAGE_SIZE)}
            className="group mt-2 inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface-raised px-6 py-3 text-sm font-medium transition-all duration-300 hover:border-accent hover:bg-accent hover:text-accent-foreground"
          >
            Load {Math.min(remaining, PAGE_SIZE)} more
            <ArrowDown
              className="size-4 transition-transform duration-300 group-hover:translate-y-0.5"
              strokeWidth={2.2}
            />
          </button>
        )}
      </div>
    </div>
  );
}

/** Exported for the loading skeleton on the collection route. */
export function GridSkeleton() {
  return (
    <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: PAGE_SIZE }).map((_, i) => (
        <div
          key={i}
          className="flex h-[30rem] items-center justify-center rounded-3xl border border-line bg-surface"
        >
          <Loader2 className="size-5 animate-spin text-muted" />
        </div>
      ))}
    </div>
  );
}
