import type { GarmentType } from "@/types";
import { cn } from "@/lib/utils";

/**
 * Photographic garment mockup: a real flat-lay, tinted to the chosen colour.
 *
 * This is how every serious mockup tool works, and it is the only way to get
 * past "that looks like a drawing". The folds, the weave, the way light rolls
 * off a shoulder — none of it is simulated, because it is a photograph. One
 * base photo serves every colourway.
 *
 * HOW THE TINT WORKS
 * The base must be a garment shot in WHITE or very light grey on a
 * transparent background. Laying the colour over it with `multiply` keeps the
 * photo's own luminance: white cloth takes the colour at full strength, a
 * fold that was 70% grey comes out as 70% of the colour, and a highlight
 * stays a highlight. Multiply against white is the identity, which is why the
 * base has to be white rather than mid-grey — a grey base would mute every
 * colour towards mud.
 *
 * The same image also masks the tint, so the colour cannot leak past the
 * garment's edge onto the backdrop.
 *
 * ADDING A GARMENT
 * Drop the file in `public/mockups/` and add one line to MOCKUP_BASES. No
 * other change is needed: anything without an entry keeps the vector
 * renderer, so a half-finished photo set degrades one garment at a time
 * rather than breaking the studio.
 *
 * WHAT THE PHOTO NEEDS TO BE
 *   - a flat-lay or ghost-mannequin shot, straight on, no model
 *   - WHITE or very light grey garment
 *   - background removed (transparent PNG/WebP)
 *   - no logo, no print, no branding already on the cloth
 *   - square, garment centred, consistent framing across the set
 *
 * THE ALPHA CHANNEL IS NOT OPTIONAL
 * A JPEG, or a PNG saved without transparency, has no alpha for the mask to
 * read. The mask then matches every pixel, the multiply lands on the whole
 * panel, and the backdrop darkens along with the garment — it looks like the
 * page has dimmed rather than like a coloured shirt. Verified by doing
 * exactly that with a test file. Save as PNG or WebP with the background
 * removed, not merely painted white.
 */
export const MOCKUP_BASES: Partial<Record<GarmentType, string>> = {
  /* Empty until real photos land. Each entry switches one garment from the
     vector renderer to its photograph:
       "round-neck": "/mockups/round-neck.png", */
};

export function hasMockupPhoto(type: GarmentType) {
  return Boolean(MOCKUP_BASES[type]);
}

export function GarmentPhoto({
  type,
  colour,
  className,
}: {
  type: GarmentType;
  colour?: string;
  className?: string;
}) {
  const base = MOCKUP_BASES[type];
  if (!base) return null;

  return (
    <div className={cn("relative size-full", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element --
          a static asset whose intrinsic size must match the mask exactly;
          next/image's srcset would hand the mask a different file. */}
      <img
        src={base}
        alt=""
        aria-hidden
        className="absolute inset-0 size-full object-contain"
      />
      {colour && (
        <div
          aria-hidden
          className="absolute inset-0"
          style={{
            backgroundColor: colour,
            mixBlendMode: "multiply",
            WebkitMaskImage: `url(${base})`,
            maskImage: `url(${base})`,
            WebkitMaskSize: "contain",
            maskSize: "contain",
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskPosition: "center",
            maskPosition: "center",
          }}
        />
      )}
    </div>
  );
}
