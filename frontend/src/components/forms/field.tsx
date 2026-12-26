"use client";

import { useId, useSyncExternalStore } from "react";
import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const CONTROL =
  "w-full rounded-xl border bg-surface-raised px-4 py-3 text-[0.9375rem] text-foreground " +
  "transition-colors placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent/25";

interface BaseProps {
  label: string;
  name: string;
  error?: string;
  hint?: string;
  required?: boolean;
  defaultValue?: string;
  className?: string;
}

function Shell({
  id,
  label,
  error,
  hint,
  required,
  className,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-[0.8125rem] font-medium">
        {label}
        {required && <span className="ml-0.5 text-accent-text">*</span>}
      </label>
      {children}
      {hint && !error && (
        <p className="text-[0.75rem] text-muted">{hint}</p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          className="flex items-center gap-1.5 text-[0.75rem] text-red-600 dark:text-red-400"
        >
          <AlertCircle className="size-3.5 shrink-0" strokeWidth={2} />
          {error}
        </p>
      )}
    </div>
  );
}

export function Field({
  type = "text",
  min,
  max,
  autoComplete,
  placeholder,
  ...props
}: BaseProps & {
  type?: string;
  /** Range bounds — `type="date"` uses these to block invalid days. */
  min?: string;
  max?: string;
  /** Password managers need this on the sign-in and register forms; without
      it browsers guess, and they guess badly on a combined auth dialog. */
  autoComplete?: string;
  placeholder?: string;
}) {
  const id = useId();
  const { label, name, error, hint, required, defaultValue, className } = props;
  return (
    <Shell {...{ id, label, error, hint, required, className }}>
      <input
        id={id}
        name={name}
        type={type}
        required={required}
        min={min}
        max={max}
        autoComplete={autoComplete}
        placeholder={placeholder}
        defaultValue={defaultValue}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(CONTROL, error ? "border-red-500/60" : "border-line-strong")}
      />
    </Shell>
  );
}

export function TextareaField({
  rows = 5,
  ...props
}: BaseProps & { rows?: number }) {
  const id = useId();
  const { label, name, error, hint, required, defaultValue, className } = props;
  return (
    <Shell {...{ id, label, error, hint, required, className }}>
      <textarea
        id={id}
        name={name}
        rows={rows}
        required={required}
        defaultValue={defaultValue}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          CONTROL,
          "resize-y",
          error ? "border-red-500/60" : "border-line-strong",
        )}
      />
    </Shell>
  );
}

export function SelectField({
  options,
  placeholder,
  ...props
}: BaseProps & { options: string[]; placeholder?: string }) {
  const id = useId();
  const { label, name, error, hint, required, defaultValue, className } = props;
  return (
    <Shell {...{ id, label, error, hint, required, className }}>
      <select
        id={id}
        name={name}
        required={required}
        /* With no empty option a select submits its first entry, so every
           untouched form records that topic as a deliberate choice. Default
           to the placeholder instead and let the value stay empty. */
        defaultValue={defaultValue ?? (placeholder ? "" : undefined)}
        aria-invalid={Boolean(error)}
        className={cn(CONTROL, error ? "border-red-500/60" : "border-line-strong")}
      >
        {placeholder && (
          <option value="">{placeholder}</option>
        )}
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </Shell>
  );
}

/** Hidden honeypot. Bots fill it; real users never see it. */
export function Honeypot() {
  return (
    <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
      <label htmlFor="website-hp">Website</label>
      <input id="website-hp" name="website" type="text" tabIndex={-1} autoComplete="off" />
    </div>
  );
}

/**
 * Attribution carried through the form.
 *
 * Where an enquiry came from — the campaign, the referring page, and the
 * product/quantity/branding a /customization or builder link pre-filled — is
 * only knowable in the browser, and a Server Action cannot see the URL. So
 * these ride along as hidden inputs.
 *
 * `referrer` is filled in after mount: `document.referrer` does not exist on
 * the server, and rendering it directly would mismatch during hydration. It
 * is held in state rather than written onto the node through a ref — the ref
 * version set the DOM value but React overwrote it on the next render, so the
 * field submitted empty.
 *
 * Note what `referrer` can and cannot tell you: Next navigates between pages
 * on the client, so an internal hop does not change it. What survives is the
 * *external* origin that sent the visitor to the site, which is the thing
 * worth recording anyway.
 */
/* `document.referrer` is fixed for the life of the document, so there is
   nothing to subscribe to — hence the no-op subscribe. Read through
   `useSyncExternalStore` rather than an effect that calls setState: the
   effect version renders once with "" and then immediately again with the
   real value, which is both a wasted render and the thing
   `react-hooks/set-state-in-effect` exists to catch. The server snapshot is
   "" because there is no referrer to read during SSR. */
const subscribeToReferrer = () => () => {};
const getReferrer = () => document.referrer;
const getServerReferrer = () => "";

export function Attribution({ params }: { params: URLSearchParams }) {
  const referrer = useSyncExternalStore(
    subscribeToReferrer,
    getReferrer,
    getServerReferrer,
  );

  const passthrough: [string, string][] = [
    // Which button was pressed. The homepage's "Schedule a call" and a plain
    // /contact visit otherwise submit an identical payload, so sales cannot
    // tell a call request from a general enquiry.
    ["intent", params.get("intent") ?? ""],
    ["prefillProduct", params.get("product") ?? ""],
    ["prefillQty", params.get("qty") ?? ""],
    ["prefillBranding", params.get("branding") ?? ""],
    ["utmSource", params.get("utm_source") ?? ""],
    ["utmMedium", params.get("utm_medium") ?? ""],
    ["utmCampaign", params.get("utm_campaign") ?? ""],
  ];

  return (
    <>
      {passthrough.map(([name, value]) => (
        <input key={name} type="hidden" name={name} defaultValue={value} />
      ))}
      <input
        type="hidden"
        name="referrer"
        value={referrer}
        readOnly
      />
    </>
  );
}
