"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check, FileText, Plus, Ruler } from "lucide-react";
import type { Product } from "@/types";
import { cn, formatNumber } from "@/lib/utils";
import { addToEnquiry } from "@/lib/enquiry-store";
import { Garment } from "./garment";

const STATUS_LABEL = {
  "in-stock": { text: "In stock", tone: "text-signal-600 dark:text-signal-400" },
  low: { text: "Low stock", tone: "text-amber-700 dark:text-amber-400" },
  "made-to-order": { text: "Made to order", tone: "text-muted" },
} as const;

const BADGE_TONE = {
  "Best seller": "bg-accent text-accent-foreground",
  New: "bg-foreground text-background",
  "Sold out": "bg-foreground/10 text-muted",
} as const;

/** Grid is 1 / 2 / 3 / 4 columns — tell the optimiser so it ships the right file. */
const IMAGE_SIZES =
  "(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw";

/**
 * Catalogue tile. Carries what a B2B buyer scans for — silhouette, fabric
 * weight, colourways, size range, volume price and MOQ — not just a photo.
 *
 * Visual falls back gracefully: real photography when the product has it,
 * the vector garment silhouette when it doesn't.
 */
export function ProductCard({ product }: { product: Product }) {
  /* `colours` can be empty, and `colours[0]` is then undefined.
     Gift sets - a notebook and a pen in a box - have no colourways and no
     size run, and reading `.name` off that undefined is what took the home
     page and /products down with a 500 the moment the first one was added
     in the CRM. Everything below treats "no colour" as a real state rather
     than an impossible one. */
  const [colour, setColour] = useState<(typeof product.colours)[number] | undefined>(
    product.colours[0],
  );
  const [added, setAdded] = useState(false);

  const status = STATUS_LABEL[product.status];

  /** No size picker on a card, so quick-add seeds MOQ spread across the run.
      The basket is fully editable, so this is a starting point, not a guess
      the buyer is stuck with. */
  function quickAdd(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    /* No sizes means no run to spread across - dividing by zero here gave
       Infinity and an empty basket line. A sizeless product is ordered as a
       flat quantity under a single "One size" key instead. */
    const sizes = product.sizes.length > 0 ? product.sizes : ["One size"];
    const per = Math.floor(product.moq / sizes.length);
    const remainder = product.moq - per * sizes.length;
    addToEnquiry({
      productSlug: product.slug,
      colourName: colour?.name,
      colourHex: colour?.hex,
      quantities: Object.fromEntries(
        sizes.map((sz, i) => [sz, per + (i === 0 ? remainder : 0)]),
      ),
    });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2000);
  }

  /* "XS–5XL · 9" instead of nine chips. A single size still renders as
     itself rather than "M–M". */
  const sizeRange =
    product.sizes.length > 1
      ? `${product.sizes[0]}–${product.sizes[product.sizes.length - 1]} · ${product.sizes.length}`
      : (product.sizes[0] ?? "—");

  const photos = product.images ?? [];
  const hasPhoto = photos.length > 0;
  const hoverPhoto = photos.length > 1 ? photos[1] : null;

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface-raised transition-all duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1.5 hover:border-accent/40 hover:shadow-[0_28px_60px_-28px_var(--shadow-brand)]">
      {/*
        --- Visual -------------------------------------------------------
        Portrait 4:5 with object-cover, because the source photography is
        portrait on-model. It was 3:4, which together with a seven-row body
        pushed the card to 719px — too tall to scan a grid of eight. It also
        normalises the assets: some have grey studio backdrops and others are
        cut out on transparent, and letting both bleed to the edges reads as
        intentional where `contain` left a floating grey square on half.
      */}
      <div className="relative aspect-[4/5] overflow-hidden bg-surface">
        <div aria-hidden className="absolute inset-0 bg-grid opacity-60" />

        {/* Warm wash that blooms in from the corner on hover */}
        <div
          aria-hidden
          className="absolute -top-16 -right-16 size-48 rounded-full bg-accent/0 blur-3xl transition-all duration-700 group-hover:bg-accent/25"
        />

        {hasPhoto ? (
          <>
            <Image
              src={photos[0]}
              alt={product.name}
              fill
              sizes={IMAGE_SIZES}
              className={cn(
                "object-cover object-top transition-all duration-[900ms] ease-[var(--ease-out-expo)]",
                hoverPhoto
                  ? // Cross-fade to the alternate shot
                    "group-hover:scale-[1.04] group-hover:opacity-0"
                  : // Single shot: gentle zoom-and-lift instead
                    "group-hover:scale-[1.09] group-hover:-translate-y-1",
              )}
            />
            {hoverPhoto && (
              <Image
                src={hoverPhoto}
                alt=""
                aria-hidden
                fill
                sizes={IMAGE_SIZES}
                className="object-cover object-top opacity-0 transition-all duration-[900ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.04] group-hover:opacity-100"
              />
            )}
          </>
        ) : (
          <div className="relative flex size-full items-center justify-center p-6 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.08] group-hover:-translate-y-1">
            <Garment type={product.garment} colour={colour?.hex} />
          </div>
        )}

        {product.badge && (
          <span
            className={cn(
              "absolute top-3 left-3 z-10 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold tracking-wide",
              BADGE_TONE[product.badge],
            )}
          >
            {product.badge}
          </span>
        )}

        {product.gsm && (
          <span className="absolute top-3 right-3 z-10 rounded-full bg-background/80 px-2.5 py-1 font-mono text-[0.6875rem] text-foreground/75 backdrop-blur">
            {product.gsm}
          </span>
        )}

        {/* Shot count, so multi-image products advertise the hover */}
        {photos.length > 1 && (
          <span className="absolute bottom-3 left-3 z-10 rounded-full bg-background/80 px-2 py-0.5 font-mono text-[0.625rem] text-muted backdrop-blur transition-opacity duration-300 group-hover:opacity-0">
            1/{photos.length}
          </span>
        )}

        {/* Quick-add. z-20 keeps it above the stretched card link. */}
        <button
          type="button"
          onClick={quickAdd}
          aria-label={`Add ${formatNumber(product.moq)} units of ${product.name} to enquiry`}
          className={cn(
            /* Hidden-until-hover ONLY where hovering exists. On a touch
               device there is no hover, so the button would be permanently
               invisible and quick-add unreachable — hence the hover:hover
               guard rather than a bare `opacity-0`. */
            "absolute right-3 bottom-3 z-20 grid size-10 place-items-center rounded-full text-accent-foreground shadow-lg transition-all duration-400 ease-[var(--ease-out-expo)] focus-visible:translate-y-0 focus-visible:opacity-100",
            added
              ? "translate-y-0 bg-signal-600 text-white opacity-100"
              : "bg-accent [@media(hover:hover)]:translate-y-2 [@media(hover:hover)]:opacity-0 group-hover:translate-y-0 group-hover:opacity-100",
          )}
        >
          {added ? (
            <Check className="size-5" strokeWidth={2.6} />
          ) : (
            <Plus className="size-5" strokeWidth={2.4} />
          )}
        </button>
      </div>

      {/* Gradient hairline between visual and body, drawn on hover. */}
      <span
        aria-hidden
        className="bg-grad-accent block h-0.5 w-0 shrink-0 transition-all duration-700 ease-[var(--ease-out-expo)] group-hover:w-full"
      />

      {/* --- Detail -------------------------------------------------------
          Four rows, down from seven. What went:
            · the colour NAME on its own line — it now rides the swatch row,
              which had dead space to the right anyway
            · nine individual size chips — replaced by the range, which is
              what a buyer actually scans for ("does it go to 5XL?")
            · MOQ on its own line — folded into the same meta row
          Nothing was dropped, only re-laid-out. */}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[0.9375rem] leading-snug font-semibold tracking-[-0.01em] sm:text-[1rem]">
            <Link
              href={`/products/${product.slug}`}
              className="transition-colors hover:text-accent-text"
            >
              {product.name}
            </Link>
          </h3>
          {/* Status as a dot + label: same information, a third of the width. */}
          <span
            className={cn(
              "mt-0.5 flex shrink-0 items-center gap-1.5 text-[0.6875rem] font-medium whitespace-nowrap",
              status.tone,
            )}
          >
            <span className="size-1.5 rounded-full bg-current" />
            {status.text}
          </span>
        </div>

        <p className="mt-1 line-clamp-1 text-[0.75rem] text-muted">
          {product.fabric}
        </p>

        {/* Colourways + the active name on the same line. z-10 so the swatches
            stay clickable above the card's hover layers. */}
        {product.colours.length > 0 && (
        <div className="relative z-10 mt-3 flex items-center gap-1.5">
          {product.colours.slice(0, 5).map((c) => {
            const active = c.hex === colour?.hex;
            return (
              <button
                key={c.hex}
                type="button"
                onMouseEnter={() => setColour(c)}
                onFocus={() => setColour(c)}
                onClick={() => setColour(c)}
                aria-label={c.name}
                aria-pressed={active}
                title={c.name}
                className={cn(
                  "grid size-5 shrink-0 place-items-center rounded-full border transition-all duration-200",
                  active
                    ? "border-accent ring-2 ring-accent/25"
                    : "border-line-strong hover:border-foreground/40",
                )}
              >
                <span
                  className="size-3.5 rounded-full"
                  style={{ backgroundColor: c.hex }}
                />
              </button>
            );
          })}
          {product.colours.length > 5 && (
            <span className="shrink-0 font-mono text-[0.625rem] text-muted">
              +{product.colours.length - 5}
            </span>
          )}
          <span className="ml-auto truncate pl-2 text-[0.6875rem] text-muted">
            {colour?.name}
          </span>
        </div>
        )}

        {/* One meta row: size range and MOQ, the two specs that decide whether
            a buyer reads on. */}
        <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3 font-mono text-[0.6875rem] text-muted">
          <span className="flex items-center gap-1.5">
            <Ruler className="size-3.5 shrink-0" strokeWidth={1.9} />
            {sizeRange}
          </span>
          <span className="whitespace-nowrap">
            MOQ <span className="tabular text-foreground">{formatNumber(product.moq)}</span>
          </span>
        </div>

        {/* Primary action fills the row; the quote ask is an icon button, so
            the pair fits one line at every breakpoint instead of wrapping to
            two on narrow columns. */}
        <div className="relative z-10 mt-3 flex gap-2">
          <Link
            href={`/products/${product.slug}`}
            className="flex h-9 flex-1 items-center justify-center rounded-md bg-navy-950 px-3 text-[0.8125rem] font-medium text-white transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            View details
          </Link>
          <Link
            href={`/quote?product=${product.slug}`}
            aria-label={`Request price for ${product.name}`}
            title="Request price"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-md border border-line-strong transition-colors hover:border-accent hover:bg-accent/[0.08] hover:text-accent-text"
          >
            <FileText className="size-4" strokeWidth={1.9} />
          </Link>
        </div>
      </div>
    </article>
  );
}
