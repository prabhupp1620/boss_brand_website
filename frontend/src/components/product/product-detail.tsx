"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  FileText,
  Info,
  RotateCcw,
  Truck,
} from "lucide-react";
import type { Collection, Product } from "@/types";
import { cn, formatNumber } from "@/lib/utils";
import { addToEnquiry } from "@/lib/enquiry-store";
import { Garment } from "./garment";
import { SlideBackdrop } from "@/components/home/slide-backdrop";

const STATUS = {
  "in-stock": { text: "In stock", tone: "text-signal-600 dark:text-signal-400" },
  low: { text: "Low stock", tone: "text-amber-700 dark:text-amber-400" },
  "made-to-order": { text: "Made to order", tone: "text-muted" },
} as const;

/** Suggested totals, spread across the size run by the quick-fill buttons. */
const PRESETS = [50, 250, 1000];

/**
 * Gallery + configurator. One client component because the colour swatch has
 * to drive both the artwork and the summary, and splitting them would mean
 * lifting state into a wrapper that does nothing else.
 *
 * This still server-renders, so the H1 and copy are in the initial HTML.
 */
export function ProductDetail({
  product,
  collection,
}: {
  product: Product;
  collection: Collection;
}) {
  /* Undefined when the product has no colourways - a gift set, for instance.
     Reading `.name` off that is what 500'd this page in production once the
     first colourless product was added in the CRM. */
  const [colour, setColour] = useState<(typeof product.colours)[number] | undefined>(
    product.colours[0],
  );
  const [shot, setShot] = useState(0);
  const [qtyBySize, setQtyBySize] = useState<Record<string, number>>({});
  const [added, setAdded] = useState(false);

  const photos = product.images ?? [];
  const hasPhoto = photos.length > 0;
  const status = STATUS[product.status];

  const totalQty = useMemo(
    () => Object.values(qtyBySize).reduce((sum, n) => sum + (n || 0), 0),
    [qtyBySize],
  );

  const belowMoq = totalQty > 0 && totalQty < product.moq;

  function handleAdd() {
    addToEnquiry({
      productSlug: product.slug,
      colourName: colour?.name,
      colourHex: colour?.hex,
      quantities: qtyBySize,
    });
    setQtyBySize({});
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2600);
  }

  function setSize(size: string, value: number) {
    setQtyBySize((prev) => ({ ...prev, [size]: Math.max(0, value || 0) }));
  }

  /** Spread a target total across the size run, remainder onto the first size. */
  /* A product with no size run - a gift set - is still orderable, as a flat
     quantity under one key. Without this the size grid rendered empty, the
     presets divided by zero, and the product could not be added at all. */
  const orderSizes = product.sizes.length > 0 ? product.sizes : ["One size"];

  function quickFill(target: number) {
    const per = Math.floor(target / orderSizes.length);
    const remainder = target - per * orderSizes.length;
    setQtyBySize(
      Object.fromEntries(
        orderSizes.map((s, i) => [s, per + (i === 0 ? remainder : 0)]),
      ),
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
      {/* ---------------------------------------------------- Gallery */}
      <div className="lg:sticky lg:top-28 lg:self-start">
        <div className="group/gal relative aspect-[4/5] overflow-hidden rounded-[1.75rem] border border-line bg-surface transition-shadow duration-700 ease-[var(--ease-out-expo)] hover:shadow-[0_40px_90px_-40px_var(--shadow-brand)]">
          {/* Abstract field behind the garment. The panel was a flat grey box
              with a grid; this gives it depth without competing with the
              product, which sits above it at z-10. */}
          <SlideBackdrop
            variant="orbits"
            className="left-1/2 aspect-square h-[120%] w-auto -translate-x-1/2 opacity-[0.3]"
          />
          {/* Accent glow, keyed to the selected colourway. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 transition-opacity duration-700"
            style={{
              background:
                "radial-gradient(46% 42% at 50% 46%, var(--accent) 0%, transparent 70%)",
              opacity: 0.18,
              filter: "blur(40px)",
            }}
          />
          <div aria-hidden className="absolute inset-0 bg-grid opacity-40" />

          {hasPhoto ? (
            <Image
              key={photos[shot]}
              src={photos[shot]}
              alt={`${product.name} — view ${shot + 1}`}
              fill
              priority
              sizes="(min-width: 1024px) 46vw, 100vw"
              className="relative z-10 object-cover object-top transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover/gal:scale-[1.04]"
            />
          ) : (
            <div className="relative z-10 flex size-full items-center justify-center p-14 transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover/gal:scale-[1.04]">
              <Garment type={product.garment} colour={colour?.hex} />
            </div>
          )}

          {product.badge && (
            <span className="absolute top-4 left-4 z-20 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
              {product.badge}
            </span>
          )}
          {product.gsm && (
            <span className="absolute top-4 right-4 z-20 rounded-full bg-background/85 px-3 py-1 font-mono text-xs text-foreground/75 backdrop-blur">
              {product.gsm}
            </span>
          )}
        </div>

        {/* Thumbnails, only when there's more than one shot */}
        {photos.length > 1 && (
          <div className="mt-3 flex gap-3">
            {photos.map((src, i) => (
              <button
                key={src}
                type="button"
                onClick={() => setShot(i)}
                aria-label={`View ${i + 1}`}
                aria-pressed={i === shot}
                className={cn(
                  "relative aspect-square w-20 overflow-hidden rounded-xl border-2 bg-surface transition-all duration-200",
                  i === shot
                    ? "border-accent"
                    : "border-transparent opacity-60 hover:opacity-100",
                )}
              >
                <Image
                  src={src}
                  alt=""
                  fill
                  sizes="80px"
                  className="relative z-10 object-cover object-top transition-transform duration-[900ms] ease-[var(--ease-out-expo)] group-hover/gal:scale-[1.04]"
                />
              </button>
            ))}
          </div>
        )}

        {!hasPhoto && (
          <p className="mt-3 flex items-start gap-2 rounded-xl bg-surface px-3.5 py-2.5 text-[0.75rem] leading-relaxed text-muted">
            <Info className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.9} />
            Illustration shown. Photography for this SKU is pending — the
            swatches recolour the drawing.
          </p>
        )}
      </div>

      {/* ----------------------------------------------- Configurator */}
      <div>
        <Link
          href={`/collections/${collection.slug}`}
          className="eyebrow text-accent-text hover:underline"
        >
          {collection.name}
        </Link>

        <h1 className="mt-3 text-display-sm">{product.name}</h1>

        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-[0.9375rem] text-muted">
          <span>{product.fabric}</span>
          <span className={cn("font-medium", status.tone)}>{status.text}</span>
        </div>

        {/* Spec §18: no public pricing on the PDP — the ask is a quote.
            MOQ and lead time are specifications, so they stay. */}
        <dl className="mt-7 grid grid-cols-2 gap-4 border-y border-line py-5 sm:grid-cols-3">
          <div>
            <dt className="text-[0.6875rem] tracking-wider text-muted uppercase">
              Minimum order
            </dt>
            <dd className="tabular mt-1 font-display text-xl font-bold">
              {formatNumber(product.moq)} units
            </dd>
          </div>
          <div>
            <dt className="text-[0.6875rem] tracking-wider text-muted uppercase">
              Sizes
            </dt>
            <dd className="mt-1 font-display text-xl font-bold">
              {product.sizes.length > 0
                ? `${product.sizes[0]}–${product.sizes.at(-1)}`
                : "One size"}
            </dd>
          </div>
          <div>
            <dt className="text-[0.6875rem] tracking-wider text-muted uppercase">
              Colourways
            </dt>
            <dd className="tabular mt-1 font-display text-xl font-bold">
              {/* "0" under a Colourways heading reads as data missing;
                  an em dash reads as "not applicable to this product". */}
              {product.colours.length > 0 ? product.colours.length : "—"}
            </dd>
          </div>
        </dl>

        {/* Colourways — omitted entirely for a product that has none, rather
            than shown as an empty row under a heading. */}
        {product.colours.length > 0 && (
        <div className="mt-7">
          <div className="flex items-baseline justify-between">
            <p className="eyebrow text-muted">Colourway</p>
            <p className="text-[0.8125rem] font-medium">{colour?.name}</p>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {product.colours.map((c) => (
              <button
                key={c.hex}
                type="button"
                onClick={() => setColour(c)}
                aria-label={c.name}
                aria-pressed={c.hex === colour?.hex}
                title={c.name}
                className={cn(
                  "grid size-9 place-items-center rounded-full border transition-all duration-200",
                  c.hex === colour?.hex
                    ? "border-accent ring-2 ring-accent/25"
                    : "border-line-strong hover:border-foreground/40",
                )}
              >
                <span
                  className="size-6 rounded-full"
                  style={{ backgroundColor: c.hex }}
                />
              </button>
            ))}
          </div>
          {hasPhoto && (
            <p className="mt-2 text-[0.75rem] text-muted">
              Photography shows one colourway; all {product.colours.length} are
              produced to the same spec.
            </p>
          )}
        </div>
        )}

        {/* Size run — the B2B way to order: a quantity per size, not one number */}
        <div className="mt-8">
          <div className="flex items-baseline justify-between gap-4">
            <p className="eyebrow text-muted">Quantity per size</p>
            <div className="flex items-center gap-1.5">
              {PRESETS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => quickFill(n)}
                  className="rounded-full border border-line px-2.5 py-1 font-mono text-[0.6875rem] text-muted transition-colors hover:border-accent hover:text-accent-text"
                >
                  {formatNumber(n)}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setQtyBySize({})}
                aria-label="Clear quantities"
                className="grid size-7 place-items-center rounded-full border border-line text-muted transition-colors hover:border-accent hover:text-accent-text"
              >
                <RotateCcw className="size-3" strokeWidth={2} />
              </button>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-5">
            {orderSizes.map((size) => (
              <label
                key={size}
                className={cn(
                  "flex flex-col gap-1 rounded-xl border p-2.5 transition-colors",
                  qtyBySize[size]
                    ? "border-accent bg-accent/[0.05]"
                    : "border-line hover:border-line-strong",
                )}
              >
                <span className="font-mono text-[0.6875rem] text-muted">
                  {size}
                </span>
                <input
                  type="number"
                  min={0}
                  step={10}
                  inputMode="numeric"
                  value={qtyBySize[size] ?? ""}
                  placeholder="0"
                  onChange={(e) => setSize(size, Number(e.target.value))}
                  aria-label={`Quantity for size ${size}`}
                  className="tabular w-full bg-transparent text-base font-semibold text-foreground outline-none placeholder:font-normal placeholder:text-muted/50"
                />
              </label>
            ))}
          </div>
        </div>

        {/* Requirement summary */}
        <div
          className="mt-6 rounded-lg border border-line bg-surface p-5"
          aria-live="polite"
        >
          <p className="text-xs text-muted">Total in this requirement</p>
          <p className="tabular mt-1 font-display text-3xl font-extrabold tracking-tight">
            {formatNumber(totalQty)}{" "}
            <span className="text-base font-medium text-muted">units</span>
          </p>

          {belowMoq && (
            <p className="mt-3 text-[0.8125rem] text-amber-700 dark:text-amber-400">
              Minimum order is {formatNumber(product.moq)} units — add{" "}
              {formatNumber(product.moq - totalQty)} more.
            </p>
          )}

          <p className="mt-3 text-[0.75rem] leading-relaxed text-muted">
            Pricing is quoted per requirement — volume, fabric and branding all
            move the rate. Send this through and we&apos;ll cost it.
          </p>
        </div>

        {/* CTAs */}
        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleAdd}
            disabled={totalQty === 0 || belowMoq}
            className={cn(
              "inline-flex h-13 flex-1 items-center justify-center gap-2 rounded-full px-7 text-[0.9375rem] font-medium text-white transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40",
              added ? "bg-signal-600" : "bg-accent text-accent-foreground hover:bg-accent-hover",
            )}
          >
            {added ? (
              <>
                Added to enquiry
                <Check className="size-4" strokeWidth={2.6} />
              </>
            ) : (
              <>
                Add to requirement
                <ArrowRight className="size-4" strokeWidth={2.2} />
              </>
            )}
          </button>
          <Link
            href="/quote"
            className="inline-flex h-13 items-center justify-center gap-2 rounded-full border border-line-strong bg-surface-raised px-6 text-[0.9375rem] font-medium transition-colors duration-200 hover:border-foreground/35"
          >
            <FileText className="size-4" strokeWidth={1.9} />
            Request Bulk Quote
          </Link>
        </div>

        <p className="mt-4 flex items-center gap-2 text-[0.8125rem] text-muted">
          <Truck className="size-4 shrink-0" strokeWidth={1.9} />
          Sampling in 5–7 days · bulk dispatch in 18–24 days
        </p>
      </div>
    </div>
  );
}
