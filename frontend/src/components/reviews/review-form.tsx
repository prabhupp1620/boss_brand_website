"use client";

import { useActionState, useId, useState } from "react";
import { CheckCircle2, Loader2, Send, Star } from "lucide-react";
import { submitReview } from "@/app/actions";
import { EMPTY_FORM_STATE } from "@/lib/form-state";
import type { Product } from "@/types";
import type { Account } from "@/lib/session";
import { cn } from "@/lib/utils";
import { Field, Honeypot, TextareaField } from "@/components/forms/field";
/* The same list the quote form asks. Reviews and enquiries are only
   comparable while "what was it for" means one thing on both sides. */
import { PURPOSES } from "@/lib/enquiry-options";

const RATING_WORDS = [
  "",
  "Poor",
  "Below expectations",
  "Fine",
  "Good",
  "Excellent",
];

/** The value the product select uses for "not in the list". */
const OTHER = "__other__";

export function ReviewForm({
  products,
  account,
}: {
  products: Product[];
  /** Signed-in customer, if any. Only a first-load default — see below. */
  account: Account | null;
}) {
  const ids = useId();
  const [state, action, pending] = useActionState(submitReview, EMPTY_FORM_STATE);
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [productChoice, setProductChoice] = useState("");

  /* A rejected submit echoes what was typed, and that always wins — an empty
     string the reviewer deliberately cleared must not be refilled from their
     profile on the next render. */
  const prefill = (field: string, fallback?: string | null) =>
    state.values[field] ?? fallback ?? undefined;

  if (state.ok) {
    return (
      <div className="rounded-3xl border border-signal-500/30 bg-signal-500/[0.06] p-8 text-center">
        <CheckCircle2
          className="mx-auto size-10 text-signal-600 dark:text-signal-400"
          strokeWidth={1.7}
        />
        <h2 className="mt-5 text-2xl">Review received</h2>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
          {state.message}
        </p>
        {state.reference && (
          <p className="mt-4 inline-block rounded-full bg-surface-raised px-3.5 py-1.5 font-mono text-[0.8125rem]">
            Ref {state.reference}
          </p>
        )}
      </div>
    );
  }

  const shown = hovered || rating;

  return (
    <form action={action} noValidate className="relative">
      <Honeypot />

      {/* ---- Rating ------------------------------------------------- */}
      <fieldset>
        <legend className="text-[0.8125rem] font-medium">
          Your rating<span className="ml-0.5 text-accent-text">*</span>
        </legend>
        <div
          className="mt-2 flex items-center gap-2"
          onMouseLeave={() => setHovered(0)}
        >
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                onMouseEnter={() => setHovered(n)}
                onFocus={() => setHovered(n)}
                onBlur={() => setHovered(0)}
                aria-pressed={rating === n}
                aria-label={`${n} star${n > 1 ? "s" : ""} — ${RATING_WORDS[n]}`}
                className="rounded-sm p-0.5 transition-transform duration-150 hover:scale-110 focus:ring-2 focus:ring-accent/30 focus:outline-none"
              >
                <Star
                  className={cn(
                    "size-7 transition-colors duration-150",
                    n <= shown
                      ? "fill-current text-accent-text"
                      : "text-foreground/20",
                  )}
                  strokeWidth={1.5}
                />
              </button>
            ))}
          </div>
          <span className="text-[0.8125rem] text-muted">
            {shown ? RATING_WORDS[shown] : "Tap a star"}
          </span>
        </div>
        {/* The stars are buttons, so the value rides along in a hidden input
            rather than in a radio group that would have to be styled out of
            existence. */}
        <input type="hidden" name="rating" value={rating || ""} />
        {state.errors.rating && (
          <p role="alert" className="mt-1.5 text-[0.75rem] text-red-600 dark:text-red-400">
            {state.errors.rating}
          </p>
        )}
      </fieldset>

      {/* ---- What they bought --------------------------------------- */}
      <div className="mt-6 grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor={`${ids}-product`} className="text-[0.8125rem] font-medium">
            What did you order?<span className="ml-0.5 text-accent-text">*</span>
          </label>
          {/* The select posts a catalogue slug so the API can link the review
              to the product; "Something else" swaps in a text input, because a
              reviewer whose item has been delisted still has a review worth
              having. */}
          <select
            id={`${ids}-product`}
            name={productChoice === OTHER ? undefined : "product"}
            value={productChoice}
            onChange={(e) => setProductChoice(e.target.value)}
            className="w-full rounded-xl border border-line-strong bg-surface-raised px-4 py-3 text-[0.9375rem] focus:ring-2 focus:ring-accent/25 focus:outline-none"
          >
            <option value="">Select a product</option>
            {products.map((p) => (
              <option key={p.slug} value={p.slug}>
                {p.name}
              </option>
            ))}
            <option value={OTHER}>Something else</option>
          </select>

          {productChoice === OTHER && (
            <input
              name="product"
              placeholder="What was it?"
              defaultValue={state.values.product}
              className="mt-1.5 w-full rounded-xl border border-line-strong bg-surface-raised px-4 py-3 text-[0.9375rem] placeholder:text-muted/60 focus:ring-2 focus:ring-accent/25 focus:outline-none"
            />
          )}

          {state.errors.product && (
            <p role="alert" className="text-[0.75rem] text-red-600 dark:text-red-400">
              {state.errors.product}
            </p>
          )}
        </div>

        <Field
          label="Quantity"
          name="quantity"
          type="number"
          hint="Roughly how many units"
          placeholder="e.g. 250"
          error={state.errors.quantity}
          defaultValue={state.values.quantity}
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${ids}-purpose`} className="text-[0.8125rem] font-medium">
            What was it for?
          </label>
          <select
            id={`${ids}-purpose`}
            name="purpose"
            defaultValue={state.values.purpose ?? ""}
            className="w-full rounded-xl border border-line-strong bg-surface-raised px-4 py-3 text-[0.9375rem] focus:ring-2 focus:ring-accent/25 focus:outline-none"
          >
            <option value="">Select a purpose</option>
            {PURPOSES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        <TextareaField
          label="Your review"
          name="body"
          required
          className="sm:col-span-2"
          hint="Fit, fabric, branding, delivery — what would you want to have known before you ordered?"
          error={state.errors.body}
          defaultValue={state.values.body}
        />
      </div>

      {/* ---- Who they are ------------------------------------------- */}
      <div className="mt-6 grid gap-5 border-t border-line pt-6 sm:grid-cols-2">
        <Field
          label="Your name"
          name="name"
          required
          autoComplete="name"
          error={state.errors.name}
          defaultValue={prefill("name", account?.name)}
        />
        <Field
          label="Company"
          name="company"
          hint="Shown with your review"
          autoComplete="organization"
          error={state.errors.company}
          defaultValue={prefill("company", account?.company)}
        />
        <Field
          label="City"
          name="city"
          required
          placeholder="Bengaluru"
          autoComplete="address-level2"
          error={state.errors.city}
          defaultValue={state.values.city}
        />
        <Field
          label="Email"
          name="email"
          type="email"
          required
          hint="Never published — we use it to verify the order"
          autoComplete="email"
          error={state.errors.email}
          defaultValue={prefill("email", account?.email)}
        />
        <Field
          label="Order reference"
          name="orderReference"
          className="sm:col-span-2"
          placeholder="RFQ-8TK89V"
          hint="Optional. Give the reference from your enquiry and your review carries a verified badge."
          error={state.errors.orderReference}
          defaultValue={state.values.orderReference}
        />
      </div>

      {state.message && !state.ok && (
        <p role="alert" className="mt-5 text-[0.8125rem] text-red-600 dark:text-red-400">
          {state.message}
        </p>
      )}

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
            Submit review
            <Send className="size-4" strokeWidth={2.2} />
          </>
        )}
      </button>

      <p className="mt-4 text-[0.75rem] leading-relaxed text-muted">
        We read every review before it goes up, and we publish the critical
        ones too. Your email and order reference are never shown.
      </p>
    </form>
  );
}
