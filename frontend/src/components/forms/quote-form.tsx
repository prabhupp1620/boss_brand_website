"use client";

import { useActionState, useEffect, useId, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  PackageOpen,
} from "lucide-react";
import { submitQuote } from "@/app/actions";
import { EMPTY_FORM_STATE } from "@/lib/form-state";
import type { Company } from "@/data/company";
import type { Collection, Product } from "@/types";
import type { Account } from "@/lib/session";
import { clearEnquiry, designTokens, unitsIn, useEnquiry } from "@/lib/enquiry-store";
import { cn, formatNumber, todayInIndia } from "@/lib/utils";
import {
  INDIAN_STATES,
  LANGUAGES,
  MIN_ORDER_UNITS,
  PURPOSES,
} from "@/lib/enquiry-options";
import {
  Attribution,
  Field,
  Honeypot,
  SelectField,
  TextareaField,
} from "./field";

export function QuoteForm({
  company,
  products,
  brandingLabels,
  brandingBySlug,
  account,
  collections,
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
  /**
   * The signed-in customer, if any. Their details prefill the contact block
   * so a returning buyer doesn't retype what we already hold — which is what
   * the account dialog promises when it asks them to register.
   */
  account: Account | null;
  /** Product categories, from `collections` — the list of things we sell. */
  collections: Collection[];
}) {
  const ids = useId();
  const productBySlug = (slug: string) => products.find((p) => p.slug === slug);

  const lines = useEnquiry();
  /* Pre-tick the method when arriving from a /customization card. Those
     links previously carried ?branding= and nothing read it, so the CTA
     looked wired but wasn't. */
  const params = useSearchParams();
  const preselected = brandingBySlug[params.get("branding") ?? ""] ?? null;

  const [state, action, pending] = useActionState(submitQuote, EMPTY_FORM_STATE);
  const cleared = useRef(false);
  const [quantity, setQuantity] = useState(state.values.quantity ?? "");
  /* `state.values` is a new object every time the action returns, so an
     identity check tells us a submit came back. Adjusting state during
     render is React's documented answer to "reset state when a prop
     changes"; an effect would lag a frame AND trip set-state-in-effect.
     Without this the quantity is the one field a rejected submit wipes,
     because it is the only controlled input on the form. */
  const [seenValues, setSeenValues] = useState(state.values);
  if (seenValues !== state.values) {
    setSeenValues(state.values);
    setQuantity(state.values.quantity ?? "");
  }

  /* A rejected submit echoes what was typed, and that always wins — an empty
     string the buyer deliberately cleared must not be refilled from their
     profile on the next render. The account is only the first-load default. */
  const prefill = (field: string, fallback?: string | null) =>
    state.values[field] ?? fallback ?? undefined;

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
  const belowMoq = quantity !== "" && Number(quantity) > 0
    && Number(quantity) < MIN_ORDER_UNITS;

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
      {/* Designs saved from the /customization studio; the API links them to
          this quote so the artwork shows on the lead in the CRM. */}
      <input type="hidden" name="designTokens" value={JSON.stringify(designTokens(lines))} />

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
                      {line.colourName ? `${line.colourName} · ` : ""}{`${formatNumber(units)} units`}
                    </span>
                    {line.designs && line.designs.length > 0 && (
                      <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
                        {line.designs.flatMap((d) =>
                          [d.frontUrl, d.backUrl].filter(Boolean).map((src) => (
                            /* eslint-disable-next-line @next/next/no-img-element -- bucket URL, small thumb */
                            <img
                              key={src as string}
                              src={src as string}
                              alt="Your design"
                              className="size-10 rounded-md border border-line object-cover"
                            />
                          )),
                        )}
                        <span className="text-[0.6875rem] text-signal-600 dark:text-signal-400">
                          Design attached
                        </span>
                      </span>
                    )}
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
          defaultValue={prefill("name", account?.name)}
        />
        <Field
          label="Company"
          name="company"
          required
          error={state.errors.company}
          defaultValue={prefill("company", account?.company)}
        />
        <Field
          label="Work email"
          name="email"
          type="email"
          required
          error={state.errors.email}
          defaultValue={prefill("email", account?.email)}
        />
        <Field
          label="Phone / WhatsApp"
          name="phone"
          type="tel"
          required
          error={state.errors.phone}
          defaultValue={prefill("phone", account?.phone)}
        />
      </div>

      {/* ---- What you need -------------------------------------------
          Sales were reading all of this out of the notes field, which meant
          it could not be filtered or routed. Each answer is its own column
          on the enquiry now. */}
      <div className="mt-7 grid gap-5 sm:grid-cols-2">
        <SelectField
          label="Product category"
          name="productCategory"
          className="sm:col-span-2"
          options={collections.map((c) => c.name)}
          placeholder="Select a category"
          hint="Not sure? Pick the closest — we'll steer you."
          error={state.errors.productCategory}
          defaultValue={state.values.productCategory}
        />

        <SelectField
          label="State"
          name="state"
          required
          options={[...INDIAN_STATES]}
          placeholder="Select a state"
          error={state.errors.state}
          defaultValue={state.values.state}
        />
        <Field
          label="City"
          name="city"
          required
          placeholder="Bengaluru"
          error={state.errors.city}
          defaultValue={state.values.city}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${ids}-qty`} className="text-[0.8125rem] font-medium">
            Quantity<span className="ml-0.5 text-accent-text">*</span>
          </label>
          <input
            id={`${ids}-qty`}
            name="quantity"
            type="number"
            inputMode="numeric"
            min={1}
            required
            placeholder={String(MIN_ORDER_UNITS)}
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            aria-invalid={Boolean(state.errors.quantity)}
            className={cn(
              "w-full rounded-xl border bg-surface-raised px-4 py-3 text-[0.9375rem] transition-colors placeholder:text-muted/60 focus:ring-2 focus:ring-accent/25 focus:outline-none",
              state.errors.quantity ? "border-red-500/60" : "border-line-strong",
            )}
          />
          {/* Under the minimum is a warning, not a block. A buyer who needs
              60 is a conversation worth having, and a form that refuses them
              either loses the lead or teaches them to type 100 and sort it
              out on the phone. Sales sees the real number either way. */}
          {/* One message, in priority order: a hard error beats the soft
              under-minimum warning, which beats the resting hint. Showing
              "Quantity is required" and "our minimum is 100" together just
              asks the buyer to work out which one to act on.

              The whole sentence is one template literal rather than JSX
              text around `{MIN_ORDER_UNITS}`. This toolchain drops the
              space wherever an expression meets a word across a line
              break — the first attempt rendered "100units", and moving the
              number into its own literal just moved the problem to
              "units.Send". collections/page.tsx works around the same
              thing with an explicit `{" "}`. One literal has no seam to
              lose. */}
          {state.errors.quantity ? (
            <p
              role="alert"
              className="flex items-start gap-1.5 text-[0.75rem] text-red-600 dark:text-red-400"
            >
              <AlertCircle className="mt-0.5 size-3 shrink-0" strokeWidth={2.2} />
              <span>{state.errors.quantity}</span>
            </p>
          ) : belowMoq ? (
            <p className="flex items-start gap-1.5 text-[0.75rem] leading-relaxed text-amber-600 dark:text-amber-400">
              <AlertTriangle className="mt-0.5 size-3 shrink-0" strokeWidth={2.2} />
              <span>
                {`Our minimum is ${MIN_ORDER_UNITS} units. Send it anyway and we'll tell you what we can do.`}
              </span>
            </p>
          ) : (
            <p className="text-[0.75rem] text-muted">
              {`Minimum order ${MIN_ORDER_UNITS} units`}
            </p>
          )}
        </div>

        <SelectField
          label="Purpose"
          name="purpose"
          required
          options={[...PURPOSES]}
          placeholder="What is it for?"
          error={state.errors.purpose}
          defaultValue={state.values.purpose}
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
        <SelectField
          label="Preferred language"
          name="language"
          options={[...LANGUAGES]}
          placeholder="Select a language"
          hint="Which language should we call or write in?"
          error={state.errors.language}
          defaultValue={state.values.language}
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
        label="Additional details"
        name="notes"
        className="mt-7"
        hint="Fabric, sizes, colours, logo placement, packing — plus any tech pack or artwork link."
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
