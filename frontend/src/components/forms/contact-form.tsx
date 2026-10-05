"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { submitContact } from "@/app/actions";
import { EMPTY_FORM_STATE } from "@/lib/form-state";
import type { Company } from "@/data/company";
import {
  Attribution,
  Field,
  Honeypot,
  SelectField,
  TextareaField,
} from "./field";

export function ContactForm({
  company,
  topics,
}: {
  company: Company;
  /** From `contact_topics` — the labels the API resolves a topic against. */
  topics: string[];
}) {
  const params = useSearchParams();
  const [state, action, pending] = useActionState(
    submitContact,
    EMPTY_FORM_STATE,
  );

  if (state.ok) {
    return (
      <div className="rounded-3xl border border-signal-500/30 bg-signal-500/[0.06] p-8 text-center">
        <CheckCircle2
          className="mx-auto size-10 text-signal-600 dark:text-signal-400"
          strokeWidth={1.7}
        />
        <h2 className="mt-5 text-2xl">Message sent</h2>
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted">
          {state.message}
        </p>
        {state.reference && (
          <p className="mt-4 inline-block rounded-full bg-surface-raised px-3.5 py-1.5 font-mono text-[0.8125rem]">
            Ref {state.reference}
          </p>
        )}
        <p className="mt-6 text-[0.8125rem] text-muted">
          Need an answer sooner?{" "}
          <a
            href={company.whatsapp}
            className="text-accent-text hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            WhatsApp {company.phone}
          </a>
        </p>
      </div>
    );
  }

  return (
    <form action={action} noValidate className="relative">
      <Honeypot />
      <Attribution params={params} />

      <div className="grid gap-5 sm:grid-cols-2">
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
          label="Phone"
          name="phone"
          type="tel"
          hint="Optional — fastest if you prefer WhatsApp"
          error={state.errors.phone}
          defaultValue={state.values.phone}
        />
        <SelectField
          label="What's this about?"
          name="topic"
          options={topics}
          placeholder="Select a topic"
          className="sm:col-span-2"
          defaultValue={state.values.topic}
        />
        <TextareaField
          label="Message"
          name="message"
          required
          className="sm:col-span-2"
          hint="Quantities, sizes, deadline — whatever you already know."
          error={state.errors.message}
          defaultValue={state.values.message}
        />
      </div>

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
            Send message
            <ArrowRight className="size-4" strokeWidth={2.2} />
          </>
        )}
      </button>

      <p className="mt-4 text-[0.75rem] leading-relaxed text-muted">
        B2B enquiries only. We reply within one business day, Monday to
        Saturday.
      </p>
    </form>
  );
}
