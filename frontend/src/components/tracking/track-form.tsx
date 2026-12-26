"use client";

/**
 * The reference box on /track.
 *
 * Navigates to `/track?ref=...` rather than fetching: the result is a page
 * worth linking to and reloading, so it belongs in the URL. The page itself
 * does the lookup on the server.
 */

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ArrowRight, Search } from "lucide-react";

export function TrackForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [value, setValue] = useState(params.get("ref") ?? "");

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        const reference = value.trim();
        // The API accepts a bare code and adds the prefix, so the box does
        // not insist on one either.
        if (reference) router.push(`/track?ref=${encodeURIComponent(reference)}`);
      }}
      className="flex flex-col gap-3 sm:flex-row"
    >
      <div className="relative flex-1">
        <Search
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-4 size-[1.1rem] -translate-y-1/2 text-muted"
          strokeWidth={1.9}
        />
        <input
          value={value}
          onChange={(event) => setValue(event.target.value)}
          name="ref"
          autoComplete="off"
          spellCheck={false}
          placeholder="RFQ-8TK89V"
          aria-label="Order reference"
          className="w-full rounded-xl border border-line-strong bg-surface-raised py-3.5 pr-4 pl-11 font-mono text-[0.9375rem] tracking-wider text-foreground uppercase outline-none transition-colors placeholder:text-muted/60 placeholder:normal-case focus:ring-2 focus:ring-accent/25"
        />
      </div>
      <button
        type="submit"
        className="inline-flex h-[3.25rem] items-center justify-center gap-2 rounded-xl bg-navy-950 px-6 text-sm font-medium text-white transition-colors duration-200 hover:bg-gold-500 hover:text-accent-foreground"
      >
        Track
        <ArrowRight className="size-4" strokeWidth={2.2} />
      </button>
    </form>
  );
}
