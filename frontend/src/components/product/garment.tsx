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
export function brightness(hex: string) {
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
  /* Optional: a product with no colourways - a gift set, say - has no hex to
     tint the silhouette with, and falls back to the brand fill. */
  colour?: string;
  className?: string;
}) {
  const spec = GARMENTS[type];
  const isBrand = !colour || colour === BRAND_FILL;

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

/* ===========================================================================
   Realistic rendering
   ---------------------------------------------------------------------------
   The flat fill above is right for a 120px catalogue thumbnail, where shading
   is just noise. It is wrong for the customisation preview, where the buyer is
   deciding whether their logo looks good on a real garment — and a flat shape
   with an outline reads as a diagram of a t-shirt, not a t-shirt.

   Everything here is colour-agnostic ON PURPOSE. Shading is white and black
   laid over the garment colour at low alpha and clipped to the silhouette,
   never a hand-picked lighter/darker hex. That is what lets one renderer serve
   all eight colourways and every silhouette: white tees, navy polos and black
   hoodies all pick up the same light without a per-colour table that would
   drift the moment someone adds a ninth swatch in the CRM.

   Light comes from the upper left throughout, because inconsistent light is
   what makes a rendering feel fake even when every individual layer is right.

   The ids are shared rather than per-instance: every realistic garment wants
   the identical gradients, so two on one page resolving to the same def is
   correct, not a collision. Only the clip path varies, and it is keyed by
   silhouette.
   ======================================================================== */

/**
 * How a given cloth behaves under light, derived from the product's own
 * fabric and weight fields.
 *
 * This is what makes the preview answer to "Product, style and fabric"
 * rather than only to the silhouette. Three of the six products are
 * round-neck tees; before this they rendered identically, so picking
 * 110 GSM polyester over 180 GSM combed cotton changed nothing on screen.
 *
 * The differences are the ones you can actually see across a room:
 * polyester has a sheen and cotton does not; a light jersey falls into many
 * soft folds while a 220 GSM heavyweight holds its shape and breaks into a
 * few broad ones; pique is a visibly textured knit where jersey is smooth.
 */
export interface FabricProfile {
  sheen: number;
  weave: "jersey" | "pique";
  foldAlpha: number;
  foldWidth: number;
}

export function fabricProfile(fabric?: string, gsm?: string | null): FabricProfile {
  const grams = Number.parseInt((gsm ?? "").replace(/[^0-9]/g, ""), 10) || 180;
  const synthetic = /polyester|poly\b|sublimation/i.test(fabric ?? "");
  const pique = /pique|piqué/i.test(fabric ?? "");

  return {
    /* Polyester throws a specular highlight; combed cotton scatters it. */
    sheen: synthetic ? 0.26 : 0.1,
    weave: pique ? "pique" : "jersey",
    /* Heavier cloth resists folding: fewer, broader, shallower creases. */
    foldAlpha: grams >= 210 ? 0.13 : grams <= 140 ? 0.26 : 0.19,
    foldWidth: grams >= 210 ? 11 : grams <= 140 ? 6 : 8,
  };
}

function GarmentDefs({ uid, profile }: { uid: string; profile: FabricProfile }) {
  return (
    <defs>
      {/* Form: a broad highlight down the left of the chest. */}
      <linearGradient id={`${uid}-hi`} x1="0" y1="0" x2="1" y2="0.6">
        <stop offset="0%" stopColor="#fff" stopOpacity="0.30" />
        <stop offset="38%" stopColor="#fff" stopOpacity="0.10" />
        <stop offset="100%" stopColor="#fff" stopOpacity="0" />
      </linearGradient>

      {/* Form: the body turning away on the right, and the hem falling into
          shadow. Two stops rather than one so the midriff stays open. */}
      <linearGradient id={`${uid}-sh`} x1="1" y1="0.1" x2="0.15" y2="0.9">
        <stop offset="0%" stopColor="#000" stopOpacity="0.26" />
        <stop offset="45%" stopColor="#000" stopOpacity="0.06" />
        <stop offset="100%" stopColor="#000" stopOpacity="0.18" />
      </linearGradient>

      {/* Fabric grain. Tiny and almost invisible by design: at 0.055 it reads
          as cloth, at 0.15 it reads as a dirty screen. */}
      <filter id={`${uid}-grain`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" result="n" />
        <feColorMatrix type="saturate" values="0" in="n" result="g" />
      </filter>

      {/* Knit structure. Jersey is a fine vertical wale; pique is the boxy
          waffle you can see on a polo from arm's length. Both are drawn as
          patterns rather than noise because a knit is regular, and noise at
          this scale reads as grain on the lens instead of structure in the
          cloth. */}
      {profile.weave === "pique" ? (
        <pattern id={`${uid}-weave`} width="5" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 0h5v5H0z" fill="none" />
          <path d="M0 2.5h5M2.5 0v5" stroke="#000" strokeOpacity="0.32" strokeWidth="0.45" />
          <circle cx="1.2" cy="1.2" r="0.32" fill="#fff" fillOpacity="0.3" />
        </pattern>
      ) : (
        <pattern id={`${uid}-weave`} width="2.4" height="4" patternUnits="userSpaceOnUse">
          <path d="M1.2 0v4" stroke="#000" strokeOpacity="0.5" strokeWidth="0.5" />
          <path d="M0 2h2.4" stroke="#fff" strokeOpacity="0.28" strokeWidth="0.35" />
        </pattern>
      )}

      {/* The sheen band on a synthetic. Angled, because a flat horizontal
          highlight looks like a scanner artefact. */}
      <linearGradient id={`${uid}-spec`} x1="0.12" y1="0" x2="0.78" y2="1">
        <stop offset="0%" stopColor="#fff" stopOpacity="0" />
        <stop offset="34%" stopColor="#fff" stopOpacity={profile.sheen} />
        <stop offset="52%" stopColor="#fff" stopOpacity="0" />
      </linearGradient>

      {/* Soft blur shared by the edge shadow and the drape creases. */}
      {/* Generous filter regions. The defaults (-10%/120%) clip a blur this
          wide, and the cut edge renders as hard rectangular banding across
          the chest — which looked like a broken gradient, not a fold. */}
      <filter id={`${uid}-soft`} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="4.5" />
      </filter>
      <filter id={`${uid}-softer`} x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="6" />
      </filter>
    </defs>
  );
}

/**
 * Drape creases per silhouette, in the 200x200 garment space.
 *
 * Drawn as blurred strokes clipped to the body, so they darken the cloth
 * without ever escaping the outline. Few and shallow: real jersey on a
 * hanger has soft folds under the arms and a little pooling at the hem, not
 * the deep diagonal creases of a shirt that has been worn all day.
 */
const CREASES: Partial<Record<GarmentType, string[]>> = {
  /* Folds fall, so they run broadly downward. The first attempt used curves
     that doubled back on themselves and rendered as hooks under each arm —
     they read as smudges on the lens, not as cloth. Soft, near-vertical
     strokes that fade before the hem are what a hanging jersey actually
     does. */
  "round-neck": [
    "M78 96C76 118 77 140 76 162",
    "M122 96C124 118 123 140 124 162",
    "M66 100C64 120 65 138 64 154",
    "M134 100C136 120 135 138 136 154",
  ],
  "full-sleeve": [
    "M78 100C76 122 77 142 76 164",
    "M122 100C124 122 123 142 124 164",
    "M40 104C38 120 37 134 36 146",
    "M160 104C162 120 163 134 164 146",
  ],
  oversized: [
    "M80 108C78 130 79 152 78 174",
    "M120 108C122 130 121 152 122 174",
    "M66 112C64 132 65 150 64 166",
    "M134 112C136 132 135 150 136 166",
  ],
  polo: [
    "M78 104C76 124 77 144 76 162",
    "M122 104C124 124 123 144 124 162",
    "M66 106C64 124 65 140 64 154",
  ],
};

/**
 * Higher-fidelity outlines, used only by the realistic renderer.
 *
 * The flat `GARMENTS` paths are built from straight segments, which is fine
 * at thumbnail size and is exactly why the preview read as a diagram: real
 * garments have no straight edges. A shoulder slopes and softens, a sleeve
 * hem curves, the side seam pulls in at the waist and flares over the hip,
 * and the bottom hem hangs lower in the middle than at the seams.
 *
 * Kept separate rather than replacing the originals: the catalogue thumbnails
 * are 120px, where this detail is invisible and the extra path data is only
 * weight. A silhouette with no entry here falls back to its flat path, so
 * caps, mugs and totes still render.
 */
const REALISTIC_BODIES: Partial<Record<GarmentType, string>> = {
  "round-neck":
    "M82 46C75 46 68 48 61 52C51 57 41 65 32 75C37 83 42 90 48 97C53 93 57 89 61 86C60 110 59 142 60 176C76 180 124 180 140 176C141 142 140 110 139 86C143 89 147 93 152 97C158 90 163 83 168 75C159 65 149 57 139 52C132 48 125 46 118 46C117 56 111 60 100 60C89 60 83 56 82 46Z",
  "full-sleeve":
    "M82 46C75 46 68 48 61 52C50 58 40 66 32 76C27 100 23 126 20 148C28 152 36 154 44 155C48 132 53 108 58 90C59 116 58 146 59 176C76 180 124 180 141 176C142 146 141 116 142 90C147 108 152 132 156 155C164 154 172 152 180 148C177 126 173 100 168 76C160 66 150 58 139 52C132 48 125 46 118 46C117 56 111 60 100 60C89 60 83 56 82 46Z",
  oversized:
    "M80 44C72 44 64 47 56 52C44 59 32 69 22 81C28 90 34 98 41 106C47 101 52 96 57 92C56 120 55 154 56 184C76 188 124 188 144 184C145 154 144 120 143 92C148 96 153 101 159 106C166 98 172 90 178 81C168 69 156 59 144 52C136 47 128 44 120 44C119 56 112 61 100 61C88 61 81 56 80 44Z",
  polo:
    "M84 44C76 45 69 47 62 52C52 57 42 65 33 75C38 83 43 90 49 97C54 93 58 89 62 86C61 110 60 142 61 174C77 178 123 178 139 174C140 142 139 110 138 86C142 89 146 93 151 97C157 90 162 83 167 75C158 65 148 57 138 52C131 47 124 45 116 44L100 70L84 44Z",
};

/**
 * The neckline, drawn as a band rather than a line.
 *
 * A crew neck is a separate strip of ribbed fabric sewn on, and it is the
 * detail the eye checks first: without it the opening reads as a hole cut in
 * a sheet. Stroked, not filled, so it follows the same curve as the body's
 * own neckline and cannot drift out of register with it.
 */
/**
 * The neck opening as a closed shape, filled with the garment colour in deep
 * shadow.
 *
 * Without it the opening is a hole in the artwork and the backdrop shows
 * through: a navy tee on the light sweep grew a white collar, a white tee on
 * the dark sweep grew a black one. What you actually see through a neck hole
 * is the inside back of the same shirt, which is the same cloth with almost
 * no light on it.
 */
const NECK_HOLES: Partial<Record<GarmentType, string>> = {
  "round-neck": "M82 46C83 56 89 60 100 60C111 60 117 56 118 46Z",
  "full-sleeve": "M82 46C83 56 89 60 100 60C111 60 117 56 118 46Z",
  oversized: "M80 44C81 56 88 61 100 61C112 61 119 56 120 44Z",
  polo: "M84 44L100 70L116 44Z",
};

/**
 * Where the sleeve is sewn to the body.
 *
 * Without it the sleeve and the chest are one uninterrupted field of colour,
 * which is the strongest remaining tell that this is a drawing: on a real
 * tee the armhole seam catches light on one side and shadow on the other,
 * and it is what separates a tube of cloth from a flat panel.
 */
/**
 * The polo's fold-over collar, as two flaps either side of the placket.
 *
 * Without it the V opening reads as a tunic neckline: a polo is defined by
 * its collar more than by its buttons, and leaving it off made the one
 * silhouette in the range that should be unmistakable the most ambiguous.
 *
 * The flaps lie ACROSS the chest, fanning out from the top of the placket
 * towards each shoulder. The first attempt ran them up towards the neck
 * instead and rendered as two small tabs standing above the shoulder line —
 * an open collar falls onto the garment, it does not stick up off it.
 */
const POLO_COLLAR = [
  "M84 44L75 54L94 76L100 70Z",
  "M116 44L125 54L106 76L100 70Z",
];

const ARMHOLES: Partial<Record<GarmentType, string[]>> = {
  "round-neck": ["M61 52C58 66 58 76 61 86", "M139 52C142 66 142 76 139 86"],
  "full-sleeve": ["M61 52C58 66 58 78 59 90", "M139 52C142 66 142 78 141 90"],
  oversized: ["M57 54C54 70 54 80 57 92", "M143 54C146 70 146 80 143 92"],
  polo: ["M62 52C59 66 59 76 62 86", "M138 52C141 66 141 76 138 86"],
};

const COLLARS: Partial<Record<GarmentType, string>> = {
  "round-neck": "M82 46C83 56 89 60 100 60C111 60 117 56 118 46",
  "full-sleeve": "M82 46C83 56 89 60 100 60C111 60 117 56 118 46",
  oversized: "M80 44C81 56 88 61 100 61C112 61 119 56 120 44",
};

/** Collar, placket and hem detail drawn only in the realistic renderer, to
 *  match the curved bodies above. */
const REALISTIC_LINES: Partial<Record<GarmentType, string[]>> = {
  "round-neck": ["M62 168C78 172 122 172 138 168"],
  "full-sleeve": [
    "M61 168C78 172 122 172 139 168",
    "M22 142C30 146 38 148 45 149",
    "M178 142C170 146 162 148 155 149",
  ],
  oversized: ["M57 176C77 180 123 180 143 176"],
  polo: [
    "M84 44L100 70L116 44",
    "M100 70V112",
    "M63 166C78 170 122 170 137 166",
  ],
};


/**
 * The same silhouettes, rendered as cloth rather than as a shape.
 *
 * Layer order matters and is the whole trick: colour, grain, form shading,
 * creases, then the edge shadow last so nothing sits on top of the garment's
 * own border.
 */
export function GarmentRealistic({
  type,
  colour,
  fabric,
  gsm,
  className,
}: {
  type: GarmentType;
  colour?: string;
  /** Product's own fabric and weight, so the cloth answers to the choice. */
  fabric?: string;
  gsm?: string | null;
  className?: string;
}) {
  const profile = fabricProfile(fabric, gsm);
  const spec = GARMENTS[type];
  const isBrand = !colour || colour === BRAND_FILL;
  const fill = isBrand ? "var(--p-navy-950)" : colour;
  const dark = isBrand || brightness(colour) < 110;

  /* Curved outline where one exists; the flat path otherwise, so a cap or a
     mug still draws. */
  const body = REALISTIC_BODIES[type] ?? spec.body;
  const lines = REALISTIC_LINES[type] ?? spec.lines ?? [];

  const uid = `gr-${type}`;
  const clip = `${uid}-clip`;

  /* Seams read as thread on light cloth and as a lit edge on dark cloth —
     a dark stitch line on a black tee is invisible, which is why this flips
     rather than using one colour at two opacities. */
  const stitch = dark ? "rgb(255 255 255 / 0.22)" : "rgb(60 40 28 / 0.26)";
  const creaseInk = dark ? "#000" : "#2a1d14";
  const creaseAlpha = dark ? 0.34 : 0.19;

  return (
    <svg
      viewBox="0 0 200 200"
      className={cn("size-full", className)}
      role="img"
      aria-hidden="true"
    >
      <GarmentDefs uid={uid} profile={profile} />
      <clipPath id={clip}>
        <path d={body} />
      </clipPath>

      {/* Contact shadow on the backdrop. Sits outside the clip because it
          belongs to the scene, not to the garment. */}
      <ellipse
        cx="100" cy="182" rx="52" ry="7"
        fill="#000" opacity={dark ? 0.3 : 0.14}
        filter={`url(#${uid}-softer)`}
      />

      {/* Accents (hood, brim, box lid) stay behind the body. */}
      {spec.accents?.map((d) => (
        <path key={d} d={d} fill={fill} opacity="0.86" />
      ))}

      <g clipPath={`url(#${clip})`}>
        <path d={body} fill={fill} />

        {/* Knit structure, then a whisper of grain over it so the pattern
            does not read as a printed grid. */}
        <rect
          x="0" y="0" width="200" height="200"
          fill={`url(#${uid}-weave)`}
          opacity={profile.weave === "pique" ? 0.085 : 0.07}
        />
        <rect
          x="0" y="0" width="200" height="200"
          filter={`url(#${uid}-grain)`}
          opacity="0.04"
          style={{ mixBlendMode: "multiply" }}
        />

        <rect x="0" y="0" width="200" height="200" fill={`url(#${uid}-hi)`} />
        <rect x="0" y="0" width="200" height="200" fill={`url(#${uid}-sh)`} />
        <rect x="0" y="0" width="200" height="200" fill={`url(#${uid}-spec)`} />

        {/* Drape, in two passes.
            A fold is a ridge: one flank turns away from the light and one
            turns into it. Drawing only the shadow gives dark smears on a
            flat sheet; the highlight is the same curve nudged towards the
            light, and it is what gives the cloth a surface.

            Width and depth come from the fabric profile, so a 220 GSM
            heavyweight breaks into a few broad folds while a 110 GSM
            polyester falls into many soft ones. */}
        <g
          fill="none"
          strokeLinecap="round"
          stroke={creaseInk}
          strokeOpacity={creaseAlpha + profile.foldAlpha * 0.5}
          strokeWidth={profile.foldWidth}
          filter={`url(#${uid}-soft)`}
        >
          {(CREASES[type] ?? []).map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
        {/* The lit flank of each fold, blurred on its own group rather than
            through a filtered parent that also carries a transform: that
            arrangement rasterised in hard rectangular bands across the
            chest, which read as a broken gradient rather than as cloth. */}
        <g
          fill="none"
          strokeLinecap="round"
          stroke="#fff"
          strokeOpacity={dark ? 0.07 : 0.18}
          strokeWidth={profile.foldWidth * 0.45}
          filter={`url(#${uid}-soft)`}
        >
          {(CREASES[type] ?? []).map((d) => (
            <path key={`h${d}`} d={d.replace(/M(\d+)/, (_m, n) => `M${Number(n) - 3}`)} />
          ))}
        </g>

        {/* Armhole seams. Without them the sleeve and the chest are one
            uninterrupted field of colour, which is the loudest remaining
            tell that this is a drawing rather than a tube of cloth. */}
        <g fill="none" strokeLinecap="round">
          <g
            stroke="#000"
            strokeOpacity={dark ? 0.3 : 0.18}
            strokeWidth="3.2"
            filter={`url(#${uid}-soft)`}
          >
            {(ARMHOLES[type] ?? []).map((d) => (
              <path key={d} d={d} />
            ))}
          </g>
          <g stroke={stitch} strokeWidth="1.1" strokeDasharray="2.6 2.2">
            {(ARMHOLES[type] ?? []).map((d) => (
              <path key={`s${d}`} d={d} />
            ))}
          </g>
        </g>

        {/* Ambient occlusion along the inside of the silhouette. This single
            layer does more for believability than the rest together: a shape
            with a hard edge is a diagram, a shape whose edge falls away is an
            object. */}
        <path
          d={body}
          fill="none"
          stroke="#000"
          strokeOpacity={dark ? 0.42 : 0.26}
          strokeWidth="7"
          filter={`url(#${uid}-soft)`}
        />

        {/* Neck opening: the inside back of the garment, in shadow. */}
        <path
          d={body}
          fill="none"
          stroke="#000"
          strokeOpacity={dark ? 0.3 : 0.16}
          strokeWidth="3"
        />
      </g>

      {/* Polo collar: flaps over the opening, their fold edge catching the
          light. Drawn after the neck hole so they lie on top of it, which is
          how a collar sits. */}
      {type === "polo" && (
        <g>
          {POLO_COLLAR.map((d) => (
            <path
              key={d}
              d={d}
              fill={fill}
              stroke="#000"
              strokeOpacity={dark ? 0.34 : 0.2}
              strokeWidth="1.4"
              strokeLinejoin="round"
            />
          ))}
          {POLO_COLLAR.map((d) => (
            <path
              key={`hl${d}`}
              d={d}
              fill={dark ? "rgb(255 255 255 / 0.08)" : "rgb(255 255 255 / 0.22)"}
              stroke="none"
            />
          ))}
        </g>
      )}

      {/* The inside of the garment, seen through the neck opening. Drawn
          before the collar so the band sits over its edge, as it does on a
          real shirt. */}
      {NECK_HOLES[type] && (
        <>
          <path d={NECK_HOLES[type]!} fill={fill} />
          <path d={NECK_HOLES[type]!} fill="#000" opacity={dark ? 0.55 : 0.42} />
        </>
      )}

      {/* Ribbed collar: a soft band under the opening, then the stitch line
          that holds it on. Inside no clip because it follows the body's own
          neckline exactly. */}
      {COLLARS[type] && (
        <>
          {/* Butt caps, not round: a 7px round cap on a band that ends at the
              shoulder seam renders as a small knob poking out past the
              shoulder on each side. The band should stop flush where the
              seam does. */}
          <path
            d={COLLARS[type]!}
            fill="none"
            stroke="#000"
            strokeOpacity={dark ? 0.3 : 0.16}
            strokeWidth="7"
            strokeLinecap="butt"
          />
          <path
            d={COLLARS[type]!}
            fill="none"
            stroke={dark ? "rgb(255 255 255 / 0.16)" : "rgb(255 255 255 / 0.45)"}
            strokeWidth="2.5"
            strokeLinecap="butt"
          />
        </>
      )}

      {/* Seams and hems, over the shading so stitching stays crisp. */}
      {lines.map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke={stitch}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="3 2.4"
        />
      ))}

      {spec.handles?.map((d) => (
        <path
          key={d}
          d={d}
          fill="none"
          stroke={fill}
          strokeWidth="8"
          strokeLinecap="round"
        />
      ))}

      {spec.dots?.map(([cx, cy, r]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx} cy={cy} r={r}
          fill={dark ? "rgb(255 255 255 / 0.5)" : "rgb(40 28 20 / 0.45)"}
        />
      ))}
    </svg>
  );
}
