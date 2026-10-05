import type { GarmentType } from "@/types";
import { cn } from "@/lib/utils";

/**
 * Vector garment illustrations, one per product silhouette.
 *
 * These exist so the catalogue reads as a clothing store: a polo has a collar
 * and placket, a hoodie has a hood and kangaroo pocket, an oversized tee has
 * dropped shoulders. They also recolour instantly from the swatch picker,
 * which product photography can't do without one image per colourway.
 *
 * Replace with real photography later by swapping this component for
 * <Image fill /> inside ProductCard — nothing else needs to change.
 */

interface Spec {
  /** Filled with the garment colour. */
  body: string;
  /** Filled with a shaded version of the colour (hood, lid, brim, cap). */
  accents?: string[];
  /** Stroke-only detail: seams, plackets, ribs, pockets. */
  lines?: string[];
  /** Stroke-only, heavier weight: bag handles, mug handle. */
  handles?: string[];
  /** Buttons and eyelets: [cx, cy, r]. */
  dots?: [number, number, number][];
}

const GARMENTS: Record<GarmentType, Spec> = {
  "round-neck": {
    body:
      "M72 34C65 35 58 37 53 41L24 62L41 92L57 82V174h86V82l16 10l17-30l-29-21c-5-4-12-6-19-7c-2 16-54 16-56 0Z",
    lines: ["M76 41C83 54 117 54 124 41", "M57 166h86"],
  },

  "full-sleeve": {
    body:
      "M72 34C65 35 58 37 53 41L26 60L12 146l32 8l13-66v126h86V88l13 66l32-8L174 60l-27-19c-5-4-12-6-19-7c-2 16-54 16-56 0Z",
    lines: [
      "M76 41C83 54 117 54 124 41",
      "M57 166h86",
      "M14 138l31 8",
      "M186 138l-31 8",
    ],
  },

  /* Dropped shoulders, wider sleeve openings and a boxier, longer body —
     otherwise this is indistinguishable from a regular round neck. */
  oversized: {
    body:
      "M74 36C66 37 56 39 48 44L16 78L38 106L52 93V182h96V93l14 13l22-28L152 44c-8-5-18-7-26-8c-2 16-50 16-52 0Z",
    lines: ["M78 43C85 56 115 56 122 43", "M52 172h96", "M52 93h96"],
  },

  polo: {
    body:
      "M74 36C67 37 60 39 55 43L26 64L43 94l16-10v90h82V84l16 10l17-30l-29-21c-5-4-12-6-19-7l-14 11l-12 16l-12-16Z",
    lines: [
      "M76 37L90 48L78 60",
      "M124 37L110 48L122 60",
      "M92 60v34",
      "M108 60v34",
      "M59 166h82",
    ],
    dots: [
      [100, 70, 3],
      [100, 86, 3],
    ],
  },

  hoodie: {
    body:
      "M72 44C64 45 57 48 52 52L26 72L14 152l32 8l12-64v82h84V96l12 64l32-8L174 72l-26-20c-5-4-12-7-20-8c-2 18-54 18-56 0Z",
    accents: ["M70 46C68 16 132 16 130 46C124 32 76 32 70 46Z"],
    lines: [
      "M74 120h52l4 28H70Z",
      "M92 46l-2 30",
      "M108 46l2 30",
      "M18 148l29 7",
      "M182 148l-29 7",
      "M58 168h84",
    ],
    dots: [
      [90, 78, 2.6],
      [110, 78, 2.6],
    ],
  },

  sweatshirt: {
    body:
      "M72 38C64 39 57 42 52 46L26 66L14 146l32 8l12-64v84h84V90l12 64l32-8L174 66l-26-20c-5-4-12-7-20-8c-2 16-54 16-56 0Z",
    lines: [
      "M76 45C84 58 116 58 124 45",
      "M58 164h84",
      "M16 142l31 7",
      "M184 142l-31 7",
    ],
  },

  jacket: {
    body:
      "M72 40C64 41 57 44 52 48L26 68L14 148l32 8l12-64v84h84V92l12 64l32-8L174 68l-26-20c-5-4-12-7-20-8c-2 16-54 16-56 0Z",
    accents: ["M74 34C82 46 118 46 126 34C120 44 80 44 74 34Z"],
    lines: [
      "M100 48v128",
      "M74 41C82 54 118 54 126 41",
      "M66 130h20",
      "M134 130h-20",
      "M16 144l31 7",
      "M184 144l-31 7",
    ],
  },

  "formal-shirt": {
    body:
      "M74 40C67 41 60 43 55 47L28 66L16 144l30 8l13-60v124h82V92l13 60l30-8L172 66l-27-19c-5-4-12-6-19-7l-14 12l-12 14l-12-14Z",
    lines: [
      "M76 41L90 53L78 64",
      "M124 41L110 53L122 64",
      "M93 64v112",
      "M107 64v112",
      "M18 140l29 7",
      "M182 140l-29 7",
    ],
    dots: [
      [100, 86, 2.8],
      [100, 108, 2.8],
      [100, 130, 2.8],
      [100, 152, 2.8],
    ],
  },

  cap: {
    body: "M42 116C42 62 158 62 158 116Z",
    accents: ["M36 114C36 136 164 136 164 114C150 122 50 122 36 114Z"],
    lines: ["M100 66v50", "M72 72l5 44", "M128 72l-5 44", "M42 116h116"],
    dots: [[100, 66, 4]],
  },

  tote: {
    body: "M54 78h92l8 98H46Z",
    handles: ["M76 78C76 46 124 46 124 78"],
    lines: ["M54 94h92"],
  },

  mug: {
    body:
      "M58 76h76l-7 86c-1 8-7 12-15 12H80c-8 0-14-4-15-12Z",
    handles: ["M134 96C164 96 164 138 134 138"],
    lines: ["M58 90h76"],
  },

  bottle: {
    body:
      "M86 48h28v16c14 6 20 20 20 36v66c0 7-6 12-13 12H79c-7 0-13-5-13-12v-66c0-16 6-30 20-36Z",
    accents: ["M84 30h32v18H84Z"],
    lines: ["M66 122h68", "M66 136h68"],
  },

  "kit-box": {
    body: "M42 86h116v88H42Z",
    accents: ["M34 62h132v24H34Z"],
    lines: [
      "M100 86v88",
      "M100 62C88 50 74 54 80 64",
      "M100 62C112 50 126 54 120 64",
    ],
  },
};

/* ------------------------------------------------------------ colour maths */

function toRgb(hex: string) {
  const h = hex.replace("#", "");
  const full =
    h.length === 3
      ? h
          .split("")
          .map((c) => c + c)
          .join("")
      : h;
  return [
    parseInt(full.slice(0, 2), 16),
    parseInt(full.slice(2, 4), 16),
    parseInt(full.slice(4, 6), 16),
  ] as const;
}

/** Perceived brightness, 0–255. Used to flip stroke colour on dark garments. */
function brightness(hex: string) {
  const [r, g, b] = toRgb(hex);
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

/** Mix toward black (negative) or white (positive) by `amount` 0–1. */
function shade(hex: string, amount: number) {
  const [r, g, b] = toRgb(hex);
  const target = amount > 0 ? 255 : 0;
  const t = Math.abs(amount);
  const mix = (c: number) => Math.round(c + (target - c) * t);
  return `rgb(${mix(r)} ${mix(g)} ${mix(b)})`;
}

/**
 * Pass a hex for a real product colourway, or the literal "brand" for
 * decorative use — "brand" resolves to the active palette's deep navy via CSS
 * variables, so illustrations follow a palette swap instead of freezing on
 * whichever hex was hardcoded at the call site.
 */
export const BRAND_FILL = "brand";

export function Garment({
  type,
  colour,
  className,
}: {
  type: GarmentType;
  colour: string;
  className?: string;
}) {
  const spec = GARMENTS[type];
  const isBrand = colour === BRAND_FILL;

  // Brand navy is always dark, so its luminance needn't be measured — which
  // matters because a CSS var can't be parsed as a hex.
  const dark = isBrand || brightness(colour) < 110;
  const fill = isBrand ? "var(--p-navy-950)" : colour;

  // Outlines must read against both a white tee and a black hoodie.
  const outline = dark ? "rgb(255 255 255 / 0.42)" : "rgb(24 16 12 / 0.32)";
  const detail = dark ? "rgb(255 255 255 / 0.34)" : "rgb(24 16 12 / 0.26)";
  const accentFill = isBrand
    ? "var(--p-navy-800)"
    : dark
      ? shade(colour, 0.16)
      : shade(colour, -0.1);

  return (
    <svg
      viewBox="0 0 200 200"
      className={cn("size-full", className)}
      role="img"
      aria-hidden="true"
    >
      {/* Accents sit behind the body (hood, cap brim, box lid). */}
      {spec.accents?.map((d) => (
        <path key={d} d={d} fill={accentFill} stroke={outline} strokeWidth="2" />
      ))}

      <path
        d={spec.body}
        fill={fill}
        stroke={outline}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />

      {spec.handles?.map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke={outline}
          strokeWidth="8"
          strokeLinecap="round"
        />
      ))}

      {spec.lines?.map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke={detail}
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      ))}

      {spec.dots?.map(([cx, cy, r]) => (
        <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={r} fill={detail} />
      ))}
    </svg>
  );
}

/** Human-readable silhouette name, used in the filter chips. */
export const GARMENT_LABELS: Record<GarmentType, string> = {
  "round-neck": "Round neck",
  "full-sleeve": "Full sleeve",
  oversized: "Oversized",
  polo: "Polo",
  hoodie: "Hoodie",
  sweatshirt: "Sweatshirt",
  jacket: "Jacket",
  "formal-shirt": "Formal shirt",
  cap: "Cap",
  tote: "Tote",
  mug: "Mug",
  bottle: "Bottle",
  "kit-box": "Kit box",
};
