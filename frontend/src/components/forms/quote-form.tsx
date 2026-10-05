"use client";

import { useActionState, useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2, PackageOpen } from "lucide-react";
import { submitQuote } from "@/app/actions";
import { EMPTY_FORM_STATE } from "@/lib/form-state";
import type { Company } from "@/data/company";
import type { Product } from "@/types";
import { clearEnquiry, unitsIn, useEnquiry } from "@/lib/enquiry-store";
import { formatNumber, todayInIndia } from "@/lib/utils";
import { Attribution, Field, Honeypot, TextareaField } from "./field";

export function QuoteForm({
  company,
  products,
  brandingLabels,
  brandingBySlug,
}: {
  company: Company;
  /** The catalogue, fetched server-side: the basket holds slugs only. */
  products: Product[];
  /** Checkbox labels, straight from the API so they match the DB exactly. */
  brandingLabels: string[];
  /**
   * Branding slug -> checkbox label, for links arriving from /customization
   * with ?branding=. Built from the same rows as the labels, so the two can
   * no longer drift; an unrecognised slug is ignored rather than guessed at,
   * because a mis-ticked method sends the wrong spec to the factory.
   */
  brandingBySlug: Record<string, string>;
}) {
  const productBySlug = (slug: string) => products.find((p) => p.slug === slug);

  const lines = useEnquiry();
  /* Pre-tick the method when arriving from a /customization card. Those
     links previously carried ?branding= and nothing read it, so the CTA
     looked wired but wasn't. */
  const params = useSearchParams();
  const preselected = brandingBySlug[params.get("branding") ?? ""] ?? null;

  const [state, action, pending] = useActionState(submitQuote, EMPTY_FORM_STATE);
  const cleared = useRef(false);

  // Empty the basket once, after a successful send. Guarded by a ref because
  // the effect re-runs on every render while the success screen is mounted.
  useEffect(() => {
    if (state.ok && !cleared.current) {
      cleared.current = true;
      clearEnquiry();
    }
  }, [state.ok]);

  const resolved = lines.flatMap((line) => {
    const product = productBySlug(line.productSlug);
    if (!product) return [];
    const units = unitsIn(line);
    return [{ line, product, units }];
  });

  const totalUnits = resolved.reduce((s, r) => s + r.units, 0);

  if (state.ok) {
    return (
      <div className="rounded-3xl border border-signal-500/30 bg-signal-500/[0.06] p-8 text-center">
        <CheckCircle2
          className="mx-auto size-10 text-signal-600 dark:text-signal-400"
          strokeWidth={1.7}
        />
        <h2 className="mt-5 text-2xl">Quote request received</h2>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
          {state.message}
        </p>
        {state.reference && (
          <p className="mt-4 inline-block rounded-full bg-surface-raised px-3.5 py-1.5 font-mono text-[0.8125rem]">
            Ref {state.reference}
          </p>
        )}
        <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
          <Link
            href="/products"
            className="inline-flex h-12 items-center justify-center rounded-full bg-accent px-6 text-[0.9375rem] font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            Back to the catalogue
          </Link>
          <a
            href={company.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center justify-center rounded-full border border-line-strong px-6 text-[0.9375rem] font-medium transition-colors hover:border-foreground/35"
          >
            Chase it on WhatsApp
          </a>
        </div>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="relative">
      <Honeypot />
      <Attribution params={params} />
      {/* The basket travels with the submission. Server-side it's treated as
          untrusted input and re-parsed defensively. */}
      <input type="hidden" name="basket" value={JSON.stringify(lines)} />

      {/* ---- What we're quoting -------------------------------------- */}
      <section className="rounded-2xl border border-line bg-surface p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-[1.0625rem] font-semibold">Items to quote</h2>
          <Link href="/cart" className="text-[0.8125rem] text-accent-text hover:underline">
            Edit enquiry
          </Link>
        </div>

        {resolved.length === 0 ? (
          <div className="mt-4 flex items-start gap-3 text-[0.875rem] text-muted">
            <PackageOpen className="mt-0.5 size-4 shrink-0" strokeWidth={1.8} />
            <p>
              Your enquiry is empty — that&apos;s fine. Describe what you need
              in the notes below, or{" "}
              <Link href="/products" className="text-accent-text hover:underline">
                pick products from the catalogue
              </Link>
              .
            </p>
          </div>
        ) : (
          <>
            <ul className="mt-4 divide-y divide-line">
              {resolved.map(({ line, product, units }) => (
                <li
                  key={line.id}
                  className="flex items-center justify-between gap-3 py-2.5 text-[0.875rem]"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      {product.name}
                    </span>
                    <span className="text-[0.75rem] text-muted">
                      {line.colourName} · {formatNumber(units)} units
                    </span>
                  </span>
                  <span className="tabular shrink-0 font-mono text-[0.8125rem] text-muted">
                    {formatNumber(units)} u
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex justify-between border-t border-line pt-3 text-[0.875rem]">
              <span className="text-muted">Total requirement</span>
              <span className="tabular font-display text-lg font-bold">
                {formatNumber(totalUnits)} units
              </span>
            </div>
          </>
        )}
      </section>

      {/* ---- Who you are --------------------------------------------- */}
      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <Field
          label="Name"
          name="name"
          required
          error={state.errors.name}
          defaultValue={state.values.name}
        />
        <Field
          label="Company"
          name="company"
          required
          error={state.errors.company}
          defaultValue={state.values.company}
        />
        <Field
          label="Work email"
          name="email"
          type="email"
          required
          error={state.errors.email}
          defaultValue={state.values.email}
        />
        <Field
          label="Phone / WhatsApp"
          name="phone"
          type="tel"
          required
          error={state.errors.phone}
          defaultValue={state.values.phone}
        />
        <Field
          label="Delivery location"
          name="destination"
          required
          hint="City and country"
          error={state.errors.destination}
          defaultValue={state.values.destination}
        />
        <Field
          label="Required by"
          name="deadline"
          type="date"
          /* Greys out past days in the native picker. Not a control on its
             own — Server Actions are reachable by direct POST, so the same
             rule is enforced in submitQuote. */
          min={todayInIndia()}
          hint="Optional — helps us pick the right factory"
          error={state.errors.deadline}
          defaultValue={state.values.deadline}
        />
      </div>

      {/* ---- Branding ------------------------------------------------ */}
      <fieldset className="mt-7">
        <legend className="text-[0.8125rem] font-medium">
          Branding method
        </legend>
        <p className="mt-1 text-[0.75rem] text-muted">
          Select any that apply — we&apos;ll advise if another suits the fabric
          better.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          {brandingLabels.map((method) => (
            <label
              key={method}
              className="group inline-flex cursor-pointer items-center gap-2 rounded-full border border-line-strong px-3.5 py-2 text-[0.8125rem] transition-colors hover:border-accent has-checked:border-accent has-checked:bg-accent has-checked:text-accent-foreground"
            >
              <input
                type="checkbox"
                name="branding"
                value={method}
                defaultChecked={method === preselected}
                className="size-3.5 accent-accent has-checked:accent-white"
              />
              {method}
            </label>
          ))}
        </div>
      </fieldset>

      <TextareaField
        label="Notes"
        name="notes"
        className="mt-7"
        hint="Tech pack link, artwork, Pantone references, packing needs."
        error={state.errors.notes}
        defaultValue={state.values.notes}
      />

      <button
        type="submit"
        disabled={pending}
        className="mt-7 inline-flex h-13 w-full items-center justify-center gap-2 rounded-full bg-accent px-7 text-[0.9375rem] font-medium text-accent-foreground transition-all duration-200 hover:bg-accent-hover active:scale-[0.99] disabled:opacity-60 sm:w-auto"
      >
        {pending ? (
          <>
            <Loader2 className="size-4 animate-spin" strokeWidth={2.2} />
            Sending
          </>
        ) : (
          <>
            Request quote
            <ArrowRight className="size-4" strokeWidth={2.2} />
          </>
        )}
      </button>

      <p className="mt-4 text-[0.75rem] leading-relaxed text-muted">
        Costed options across fabric and volume tiers, back within six hours on
        working days. NDA available on request.
      </p>
    </form>
  );
}
