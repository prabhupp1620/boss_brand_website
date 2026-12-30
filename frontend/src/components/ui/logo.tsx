import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * BossBrand logo lockup: the gold shield monogram beside the BOSSBRAND
 * wordmark, with the tagline rule beneath at larger sizes.
 *
 * The shield is the real mark, extracted from the collection banner artwork
 * (it is not published as a standalone file on bossbrand.in) and keyed off its
 * cream plate.
 *
 * The wordmark is SET AS TEXT rather than shipped as an image, on purpose.
 * The brand lockup renders "BOSS" in white and "BRAND" in gold, which only
 * works on a dark ground — this header is transparent over the dark hero and
 * opaque over the light page, so a fixed image would be illegible in one of
 * those states. As text, "BOSS" follows the foreground token and flips
 * automatically while "BRAND" stays gold, which is the logo's actual
 * construction rather than an approximation of it.
 *
 * It also means the wordmark stays crisp at any size and in print, where an
 * 800px raster would not.
 */
/**
 * Logo artwork set in the CRM (Website content → Logo & favicon). Every field
 * is optional: with nothing set the lockup is the built-in shield + wordmark.
 */
export type Brand = {
  logoUrl?: string | null;
  /** For dark grounds: the navy hero, the footer, dark theme. */
  logoDarkUrl?: string | null;
  /** The BOSS/BRAND text beside the mark. */
  showWordmark?: boolean;
};

export function brandFrom(settings: {
  brandLogoUrl?: string | null;
  brandLogoDarkUrl?: string | null;
  brandShowWordmark?: boolean;
}): Brand {
  return {
    logoUrl: settings.brandLogoUrl ?? null,
    logoDarkUrl: settings.brandLogoDarkUrl ?? null,
    showWordmark: settings.brandShowWordmark ?? true,
  };
}

export function Logo({
  className,
  variant = "lockup",
  tagline = false,
  brand,
}: {
  className?: string;
  /** `lockup` = shield + wordmark. `mark` = the shield alone. */
  variant?: "lockup" | "mark";
  /** Show the "Build your brand like a boss" rule. Footer sizes only. */
  tagline?: boolean;
  brand?: Brand;
}) {
  const custom = brand?.logoUrl;
  const showWordmark = variant === "lockup" && (brand?.showWordmark ?? true);
  const markClass =
    "h-9 w-auto max-w-[11rem] shrink-0 object-contain transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-105";
  return (
    <Link
      href="/"
      aria-label="BossBrand — home"
      className={cn("group inline-flex shrink-0 items-center gap-2.5", className)}
    >
      {custom ? (
        /* A plain <img>: the artwork's size isn't known ahead of time, and a
           logo this small gains nothing from the image optimiser. Two copies
           when there is a dark-ground version; CSS picks one per context
           (see --logo-light / --logo-dark in globals.css). */
        <>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={custom}
            alt=""
            aria-hidden
            className={cn(markClass, brand?.logoDarkUrl && "brand-logo--light")}
          />
          {brand?.logoDarkUrl && (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img
              src={brand.logoDarkUrl}
              alt=""
              aria-hidden
              className={cn(markClass, "brand-logo--dark")}
            />
          )}
        </>
      ) : (
        <Image
          src="/brand/shield.png"
          alt=""
          aria-hidden
          width={518}
          height={512}
          priority
          className="h-9 w-auto shrink-0 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-105"
        />
      )}

      {showWordmark && (
        <span className="flex shrink-0 flex-col">
          <span className="font-display text-[1.15rem] leading-none font-extrabold tracking-[-0.01em]">
            {/* Two spans, no space between them — the lockup is one word split
                by colour, not two words. */}
            <span className="text-foreground">BOSS</span>
            <span className="text-accent-text">BRAND</span>
          </span>

          {tagline && (
            <span className="mt-1.5 flex items-center gap-2 text-[0.5rem] font-medium tracking-[0.18em] text-muted uppercase">
              <span aria-hidden className="h-px w-3 bg-accent/50" />
              Build your brand like a boss
              <span aria-hidden className="h-px w-3 bg-accent/50" />
            </span>
          )}
        </span>
      )}
    </Link>
  );
}
