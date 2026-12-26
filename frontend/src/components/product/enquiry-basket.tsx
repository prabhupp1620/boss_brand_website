"use client";

import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  FileText,
  PackageOpen,
  Trash2,
} from "lucide-react";
import type { Product } from "@/types";
import {
  clearEnquiry,
  removeLine,
  setLineQuantity,
  unitsIn,
  useEnquiry,
} from "@/lib/enquiry-store";
import { cn, formatNumber } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { Garment } from "./garment";

/**
 * The enquiry basket. Deliberately not a checkout: nothing here is payable,
 * there is no tax or shipping line, and the outcome is a quote request. Every
 * total is labelled indicative because final pricing is confirmed against the
 * tech pack.
 */
export function EnquiryBasket({ products }: { products: Product[] }) {
  const lines = useEnquiry();
  // The basket stores slugs only, so resolve against the catalogue the page
  // fetched for us rather than calling the API from the browser.
  const productBySlug = (slug: string) => products.find((p) => p.slug === slug);

  // Resolve each line against the catalogue, dropping any whose product has
  // since disappeared (stale localStorage from an older catalogue).
  const resolved = lines.flatMap((line) => {
    const product = productBySlug(line.productSlug);
    if (!product) return [];
    const units = unitsIn(line);
    return [
      {
        line,
        product,
        units,
        belowMoq: units > 0 && units < product.moq,
      },
    ];
  });

  const totalUnits = resolved.reduce((s, r) => s + r.units, 0);
  const anyBelowMoq = resolved.some((r) => r.belowMoq);

  if (resolved.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-3xl border border-dashed border-line-strong bg-surface px-6 py-20 text-center">
        <span className="grid size-16 place-items-center rounded-full bg-surface-raised text-muted">
          <PackageOpen className="size-7" strokeWidth={1.6} />
        </span>
        <h2 className="mt-6 text-2xl">Your enquiry is empty</h2>
        <p className="mt-3 max-w-sm text-[0.9375rem] leading-relaxed text-muted">
          Add products with a size run and we&apos;ll price the whole basket in
          one quote — branding, fabric and volume all costed together.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/products" size="lg">
            Browse the catalogue
            <ArrowRight className="size-4" strokeWidth={2.2} />
          </ButtonLink>
          <ButtonLink href="/quote" size="lg" variant="secondary">
            Send a custom brief
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:items-start lg:gap-10">
      {/* ------------------------------------------------------ Lines */}
      <ul className="space-y-4">
        {resolved.map(({ line, product, units, belowMoq }) => (
          <li
            key={line.id}
            className="overflow-hidden rounded-3xl border border-line bg-surface-raised"
          >
            <div className="flex gap-4 p-4 sm:gap-5 sm:p-5">
              {/* Thumb */}
              <Link
                href={`/products/${product.slug}`}
                className="relative size-24 shrink-0 overflow-hidden rounded-2xl bg-surface sm:size-28"
              >
                {product.images?.length ? (
                  <Image
                    src={product.images[0]}
                    alt={product.name}
                    fill
                    sizes="112px"
                    className="object-cover object-top"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center p-2">
                    <Garment type={product.garment} colour={line.colourHex} />
                  </div>
                )}
              </Link>

              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <Link
                      href={`/products/${product.slug}`}
                      className="text-[1.0625rem] leading-snug font-semibold hover:text-accent-text"
                    >
                      {product.name}
                    </Link>
                    <p className="mt-1 flex items-center gap-2 text-[0.8125rem] text-muted">
                      {/* No swatch and no name for a product with no
                          colourways - an empty circle beside a blank reads
                          as a loading state, not as "this has no colour". */}
                      {line.colourName && (
                        <>
                          <span
                            className="size-3 rounded-full border border-line-strong"
                            style={{ backgroundColor: line.colourHex }}
                          />
                          {line.colourName}
                        </>
                      )}
                      {product.gsm && <span>· {product.gsm}</span>}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeLine(line.id)}
                    aria-label={`Remove ${product.name}${line.colourName ? ` (${line.colourName})` : ""}`}
                    className="grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
                  >
                    <Trash2 className="size-4" strokeWidth={1.9} />
                  </button>
                </div>

                {/* Editable size run */}
                <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 lg:grid-cols-6">
                  {/* Sizeless products (gift sets, free-size caps) are added under
                      a single "One size" key - see quickAdd in product-card. */}
                  {(product.sizes.length > 0 ? product.sizes : ["One size"]).map((size) => (
                    <label
                      key={size}
                      className={cn(
                        "flex flex-col gap-0.5 rounded-lg border px-2 py-1.5 transition-colors",
                        line.quantities[size]
                          ? "border-accent bg-accent/[0.05]"
                          : "border-line",
                      )}
                    >
                      <span className="font-mono text-[0.625rem] text-muted">
                        {size}
                      </span>
                      <input
                        type="number"
                        min={0}
                        step={10}
                        inputMode="numeric"
                        value={line.quantities[size] ?? ""}
                        placeholder="0"
                        aria-label={`${product.name}${line.colourName ? ` ${line.colourName}` : ""}, size ${size}`}
                        onChange={(e) =>
                          setLineQuantity(line.id, size, Number(e.target.value))
                        }
                        className="tabular w-full bg-transparent text-sm font-semibold outline-none placeholder:font-normal placeholder:text-muted/50"
                      />
                    </label>
                  ))}
                </div>
              </div>
            </div>

            {/* Line footer — units only; pricing is quoted, not published. */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line bg-surface px-4 py-3 sm:px-5">
              <p className="text-[0.8125rem] text-muted">
                <span className="tabular font-mono text-foreground">
                  {formatNumber(units)}
                </span>{" "}
                units across {Object.keys(line.quantities).length} sizes
              </p>
              <p className="text-[0.8125rem] text-muted">
                MOQ{" "}
                <span className="tabular font-mono text-foreground">
                  {formatNumber(product.moq)}
                </span>
              </p>
            </div>

            {belowMoq && (
              <p className="flex items-center gap-2 border-t border-line bg-amber-500/[0.08] px-4 py-2.5 text-[0.8125rem] text-amber-700 sm:px-5 dark:text-amber-400">
                <AlertTriangle className="size-3.5 shrink-0" strokeWidth={2} />
                Below the {formatNumber(product.moq)} unit minimum — add{" "}
                {formatNumber(product.moq - units)} more.
              </p>
            )}

          </li>
        ))}

        <li>
          <button
            type="button"
            onClick={clearEnquiry}
            className="text-[0.8125rem] text-muted underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            Clear enquiry
          </button>
        </li>
      </ul>

      {/* ---------------------------------------------------- Summary */}
      <aside className="rounded-3xl border border-line bg-surface-raised p-6 lg:sticky lg:top-28">
        <h2 className="text-xl">Enquiry summary</h2>

        <dl className="mt-5 space-y-3 border-b border-line pb-5 text-[0.9375rem]">
          <div className="flex justify-between">
            <dt className="text-muted">Lines</dt>
            <dd className="tabular font-mono">{resolved.length}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Total units</dt>
            <dd className="tabular font-mono">{formatNumber(totalUnits)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">Pricing</dt>
            <dd className="font-medium">On quote</dd>
          </div>
        </dl>


        {anyBelowMoq && (
          <p className="mt-4 flex items-start gap-2 rounded-xl bg-amber-500/[0.1] px-3.5 py-2.5 text-[0.8125rem] leading-relaxed text-amber-700 dark:text-amber-400">
            <AlertTriangle className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} />
            One or more lines are under MOQ. We can still quote, but pricing may
            differ from the tiers shown.
          </p>
        )}

        <ButtonLink href="/quote" size="lg" className="mt-6 w-full">
          Request a quote
          <ArrowRight className="size-4" strokeWidth={2.2} />
        </ButtonLink>

        <ButtonLink
          href="/products"
          size="lg"
          variant="secondary"
          className="mt-3 w-full"
        >
          Keep browsing
        </ButtonLink>

        <p className="mt-5 flex items-start gap-2 text-[0.75rem] leading-relaxed text-muted">
          <FileText className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.9} />
          Send this through and a specialist will cost it against your branding,
          fabric and volume requirements.
        </p>
      </aside>
    </div>
  );
}
