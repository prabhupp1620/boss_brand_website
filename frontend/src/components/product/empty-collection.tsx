import Link from "next/link";
import { ArrowRight, BellRing, PackageSearch, RotateCcw } from "lucide-react";
import { SlideBackdrop } from "@/components/home/slide-backdrop";

/**
 * Empty state for a product grid.
 *
 * Two genuinely different situations, and conflating them is the usability
 * bug worth avoiding: a collection with nothing in it yet is NOT the same as
 * a filter that excluded everything. The first needs reassurance and a way to
 * be told when stock lands; the second needs the filter cleared. The old
 * state said "Nothing matches that filter." for both, which is actively
 * misleading on an empty collection — there was no filter to blame.
 */
export function EmptyCollection({
  variant,
  collectionName,
  onClear,
}: {
  variant: "coming-soon" | "no-match";
  collectionName?: string;
  /** Only meaningful for `no-match`. */
  onClear?: () => void;
}) {
  const comingSoon = variant === "coming-soon";

  return (
    <div className="relative mt-10 overflow-hidden rounded-2xl border border-line surface-inverse bg-hero-grad px-6 py-16 text-center sm:py-20">
      {/* Decorative layers, clipped by the rounded card above. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <SlideBackdrop
          variant={comingSoon ? "orbits" : "contours"}
          spin={comingSoon}
          className="left-1/2 aspect-square h-[220%] w-auto -translate-x-1/2 opacity-[0.35] [--spin-duration:90s]"
        />
        <div className="absolute inset-0 bg-grid-on-inverse mask-radial-fade" />
        {/* Accent glow behind the icon. */}
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(34% 40% at 50% 34%, var(--accent) 0%, transparent 70%)",
            opacity: 0.2,
            filter: "blur(40px)",
          }}
        />
      </div>

      <div className="relative mx-auto max-w-md">
        {/* The icon breathes rather than sitting still — an empty page with
            zero motion reads as broken rather than as "not yet". */}
        <span className="mx-auto grid size-16 place-items-center rounded-2xl border border-white/15 bg-white/[0.06] backdrop-blur animate-[hold-drift_5s_ease-in-out_infinite]">
          {comingSoon ? (
            <BellRing className="size-7 text-accent-text" strokeWidth={1.7} />
          ) : (
            <PackageSearch className="size-7 text-accent-text" strokeWidth={1.7} />
          )}
        </span>

        <h3 className="mt-6 text-2xl text-white animate-[fade-up_0.6s_var(--ease-out-expo)]">
          {comingSoon ? "Stay tuned — new products landing soon." : "No products match those filters."}
        </h3>

        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted animate-[fade-up_0.7s_var(--ease-out-expo)]">
          {comingSoon ? (
            <>
              We&apos;re still photographing and speccing
              {collectionName ? ` ${collectionName}` : " this collection"}. Tell
              us what you need and we&apos;ll quote it from the factory floor
              before it reaches the catalogue.
            </>
          ) : (
            <>
              Nothing in this collection fits that combination. Clear the
              filters to see everything, or send us the spec and we&apos;ll
              source it.
            </>
          )}
        </p>

        {/* Three dots pulsing in sequence — a "work in progress" cue that
            costs nothing and keeps the block alive. */}
        {comingSoon && (
          <span aria-hidden className="mt-7 flex justify-center gap-1.5">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className="size-1.5 rounded-full bg-accent animate-pulse-dot"
                style={{ animationDelay: `${i * 0.22}s` }}
              />
            ))}
          </span>
        )}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {!comingSoon && onClear && (
            <button
              type="button"
              onClick={onClear}
              className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-white/25 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              <RotateCcw className="size-4" strokeWidth={2} />
              Clear filters
            </button>
          )}

          <Link
            href="/quote"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-accent px-5 text-sm font-medium text-accent-foreground transition-colors hover:bg-accent-hover"
          >
            {comingSoon ? "Ask us what's coming" : "Request this spec"}
            <ArrowRight className="size-4" strokeWidth={2.2} />
          </Link>

          <Link
            href="/products"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-white/25 px-5 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            Browse full catalogue
          </Link>
        </div>
      </div>
    </div>
  );
}
