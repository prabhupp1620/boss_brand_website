"use client";

/**
 * The delivery check itself — input, request and result.
 *
 * Extracted from the utility bar so the desktop popover and the mobile drawer
 * run the same code: two copies of a form that quotes delivery dates would
 * eventually quote two different ones.
 */

import { useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, Truck } from "lucide-react";
import type { PincodeResponse } from "@/app/api/pincode/route";
import { useStoredPincode } from "@/lib/stored-pincode";
import { cn } from "@/lib/utils";

export function PincodeCheck({
  autoFocus = false,
  className,
}: {
  autoFocus?: boolean;
  className?: string;
}) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  /* The last answer is the stored one until this tab gets a newer one, so
     there is no second copy of it in component state to keep in step. */
  const { stored: result, save } = useStoredPincode();

  async function check(event: React.FormEvent) {
    event.preventDefault();
    const code = value.replace(/\D/g, "");
    if (code.length !== 6) {
      setError("Enter a valid 6-digit PIN code.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/pincode?pincode=${code}`);
      const data = await response.json();
      if (!response.ok) {
        setError(data.message ?? "We couldn't check that PIN code.");
      } else {
        save(data as PincodeResponse);
      }
    } catch {
      setError("We couldn't reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={className}>
      <form onSubmit={check} className="flex gap-2">
        <input
          ref={input}
          autoFocus={autoFocus}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          inputMode="numeric"
          maxLength={6}
          placeholder="560001"
          aria-label="PIN code"
          className="w-full rounded-xl border border-line-strong bg-surface-raised px-3 py-2 font-mono text-[0.875rem] tracking-wider outline-none focus:ring-2 focus:ring-accent/25"
        />
        <button
          type="submit"
          disabled={loading}
          className="shrink-0 rounded-xl bg-navy-950 px-4 text-[0.8125rem] font-medium text-white transition-colors hover:bg-gold-500 hover:text-accent-foreground disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" strokeWidth={2.2} />
          ) : (
            "Check"
          )}
        </button>
      </form>

      {error && (
        <p
          role="alert"
          className="mt-3 flex items-start gap-1.5 text-[0.75rem] text-red-600 dark:text-red-400"
        >
          <AlertCircle className="mt-px size-3.5 shrink-0" strokeWidth={2} />
          {error}
        </p>
      )}

      {result && !error && (
        <div
          className={cn(
            "mt-3 rounded-xl border p-3",
            result.serviceable
              ? "border-signal-500/30 bg-signal-500/[0.06]"
              : "border-amber-500/30 bg-amber-500/[0.07]",
          )}
        >
          <p className="flex items-start gap-2 text-[0.8125rem] leading-relaxed">
            {result.serviceable ? (
              <CheckCircle2
                className="mt-0.5 size-4 shrink-0 text-signal-600 dark:text-signal-400"
                strokeWidth={1.9}
              />
            ) : (
              <AlertCircle
                className="mt-0.5 size-4 shrink-0 text-amber-600 dark:text-amber-400"
                strokeWidth={1.9}
              />
            )}
            {result.message}
          </p>
          {result.serviceable && (
            <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 pl-6 text-[0.75rem] text-muted">
              <li className="flex items-center gap-1.5">
                <Truck className="size-3" strokeWidth={1.9} />
                {result.bulkFreight
                  ? "Bulk freight available"
                  : "Surface freight only"}
              </li>
              <li>{result.codAvailable ? "COD available" : "Prepaid only"}</li>
              {result.approximate && <li>Estimate — confirm with us</li>}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

/** The bar's button label: the last result, or a prompt. */
export function pincodeLabel(result: PincodeResponse | null): string {
  if (!result) return "Check delivery";
  return result.serviceable
    ? `${result.city ?? result.pincode} · ${result.minDays}-${result.maxDays} days`
    : `${result.pincode} · not serviced`;
}
