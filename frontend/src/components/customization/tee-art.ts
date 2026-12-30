/**
 * The garment artwork for the /customization designer, as SVG markup.
 *
 * One generator feeds both the live editor and the exported mockup, so the
 * picture a buyer approves is exactly the picture the sales team receives.
 *
 * Everything lives in a 1000x1000 space. The garment is split in two layers
 * and the buyer's artwork goes BETWEEN them:
 *
 *   base     the cloth in the chosen colour, plus what sits behind it
 *   (artwork)
 *   overlay  shading, folds, knit texture, seams, collar, stitching
 *
 * That ordering is what makes a logo look printed rather than stuck on: the
 * folds and the knit run across the artwork exactly as they run across the
 * cloth. Shadows and highlights are black/white at low opacity, so the same
 * markup reads correctly on white, navy or anything between.
 *
 * Ids are prefixed per instance because the page can show more than one
 * garment at once, and SVG ids are document-global.
 */

export type Side = "front" | "back";
export type Cut = "round-neck" | "oversized" | "full-sleeve" | "polo";

export const CUTS: readonly Cut[] = ["round-neck", "oversized", "full-sleeve", "polo"];

export function isCut(value: string): value is Cut {
  return (CUTS as readonly string[]).includes(value);
}

interface Geo {
  nh: number; // half neck width
  neckY: number; // neck points
  frontDip: number;
  backDip: number;
  sx: number; // shoulder point, offset from centre
  sy: number;
  ax: number; // armpit
  ay: number;
  waist: number;
  hx: number; // hem corner
  hy: number;
  hemDip: number;
  /** short sleeve: outer end + inner end (offset, y) */
  so: [number, number];
  si: [number, number];
  long?: {
    elbowOut: [number, number];
    cuffOut: [number, number];
    cuffIn: [number, number];
    elbowIn: [number, number];
  };
  collar: "crew" | "polo";
  /** pit-to-pit on an adult L, cm — sets the cm scale */
  chestCm: number;
}

const GEO: Record<Cut, Geo> = {
  "round-neck": {
    nh: 92, neckY: 138, frontDip: 226, backDip: 166, sx: 230, sy: 186, ax: 206, ay: 332,
    waist: 200, hx: 214, hy: 872, hemDip: 12, so: [400, 352], si: [334, 420], collar: "crew", chestCm: 54,
  },
  oversized: {
    nh: 100, neckY: 146, frontDip: 232, backDip: 172, sx: 268, sy: 212, ax: 244, ay: 392,
    waist: 240, hx: 250, hy: 906, hemDip: 10, so: [432, 410], si: [362, 482], collar: "crew", chestCm: 61,
  },
  "full-sleeve": {
    nh: 92, neckY: 138, frontDip: 226, backDip: 166, sx: 230, sy: 186, ax: 206, ay: 332,
    waist: 200, hx: 214, hy: 872, hemDip: 12, so: [400, 352], si: [334, 420], collar: "crew", chestCm: 54,
    long: { elbowOut: [318, 470], cuffOut: [366, 800], cuffIn: [292, 814], elbowIn: [252, 520] },
  },
  polo: {
    nh: 86, neckY: 140, frontDip: 204, backDip: 164, sx: 230, sy: 188, ax: 206, ay: 334,
    waist: 200, hx: 214, hy: 872, hemDip: 12, so: [400, 354], si: [334, 422], collar: "polo", chestCm: 54,
  },
};

/** Centimetres per unit of the 1000-space, from the adult-L chest width. */
export function cmPerUnit(cut: Cut) {
  const g = GEO[cut];
  return g.chestCm / (2 * g.ax);
}

/** Where "below the collar" is measured from: centre front/back neck seam. */
export function collarY(cut: Cut, side: Side) {
  const g = GEO[cut];
  return side === "front" ? g.frontDip : g.backDip;
}

/** Comfortable print zone per side: guides, clamping and presets. */
export function printArea(cut: Cut, side: Side) {
  const g = GEO[cut];
  const half = g.ax - 46;
  const top = (side === "front" ? g.frontDip : g.backDip) + 30;
  return { x1: 500 - half, x2: 500 + half, y1: top, y2: g.hy - 70 };
}

export interface Preset {
  id: string;
  label: string;
  x: number;
  y: number;
  /** box width as a share of the print area width */
  share: number;
}

export function presets(cut: Cut, side: Side): Preset[] {
  const a = printArea(cut, side);
  const w = a.x2 - a.x1;
  const top = a.y1;
  if (side === "front") {
    return [
      // The wearer's left chest — the right-hand side as you look at it.
      { id: "left-chest", label: "Left chest", x: 500 + w * 0.27, y: top + 70, share: 0.3 },
      { id: "centre-chest", label: "Centre chest", x: 500, y: top + 110, share: 0.62 },
      { id: "full-front", label: "Full front", x: 500, y: top + (a.y2 - top) * 0.42, share: 0.92 },
    ];
  }
  return [
    { id: "back-yoke", label: "Below collar", x: 500, y: top + 40, share: 0.42 },
    { id: "upper-back", label: "Upper back", x: 500, y: top + 130, share: 0.75 },
    { id: "full-back", label: "Full back", x: 500, y: top + (a.y2 - top) * 0.45, share: 0.95 },
  ];
}

/**
 * Which tee shape to draw for a catalogue product, or null if it isn't a tee.
 *
 * The catalogue's `garment` tag is not reliable enough on its own: today
 * "Mug", aprons and lab coats are tagged round-neck or polo, and a polo-neck
 * tee is tagged round-neck. The product name is what the buyer reads, so a
 * clear name wins, and anything that names another kind of product is left
 * out rather than drawn as a T-shirt.
 */
const NOT_TEE =
  /\b(coats?|overcoats?|aprons?|caps?|uniforms?|scrubs?|suits?|pants?|mugs?|bottles?|tumblers?|waistcoats?|nurse|blazers?|jackets?|hoodies?)\b|(?<!\bt[- ]?)\bshirts?\b/i;

export function teeCut(name: string, garment: string): Cut | null {
  if (!isCut(garment) || NOT_TEE.test(name)) return null;
  if (/\bpolo\b/i.test(name)) return "polo";
  if (/oversize/i.test(name)) return "oversized";
  if (/round[- ]neck/i.test(name)) return "round-neck";
  if (/(full|long)[- ]sleeve/i.test(name)) return "full-sleeve";
  return garment;
}

/* ------------------------------------------------------------- colour */

export function luminance(hex: string) {
  const n = parseInt(hex.replace("#", "").slice(0, 6), 16);
  if (Number.isNaN(n)) return 0.8;
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

export function safeHex(hex: string | undefined | null, fallback = "#ffffff") {
  return hex && /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.toLowerCase() : fallback;
}

/* ----------------------------------------------------------- geometry */

const R = (x: number) => Math.round(x * 10) / 10;
const L = (dx: number) => R(500 - dx);
const Rt = (dx: number) => R(500 + dx);

function neckCurve(g: Geo, dip: number, dir: "ltr" | "rtl") {
  const ctrlY = R(g.neckY + (dip - g.neckY) * 0.78);
  return dir === "rtl"
    ? `C ${Rt(g.nh - 8)} ${ctrlY} ${Rt(34)} ${dip} 500 ${dip} C ${L(34)} ${dip} ${L(g.nh - 8)} ${ctrlY} ${L(g.nh)} ${g.neckY}`
    : `C ${L(g.nh - 8)} ${ctrlY} ${L(34)} ${dip} 500 ${dip} C ${Rt(34)} ${dip} ${Rt(g.nh - 8)} ${ctrlY} ${Rt(g.nh)} ${g.neckY}`;
}

/** Closed outline of one side, neck opening cut out. */
export function outlinePath(cut: Cut, side: Side) {
  const g = GEO[cut];
  const dip = side === "front" ? g.frontDip : g.backDip;
  const shoulderCtrl = (s: 1 | -1) => `${R(500 + s * (g.nh + g.sx) / 2)} ${R(g.neckY + (g.sy - g.neckY) * 0.3)}`;

  const sleeveLeft = g.long
    ? `Q ${L(g.long.elbowOut[0] - 12)} ${R((g.sy + g.long.elbowOut[1]) / 2)} ${L(g.long.elbowOut[0])} ${g.long.elbowOut[1]} ` +
      `Q ${L(g.long.cuffOut[0] - 4)} ${R((g.long.elbowOut[1] + g.long.cuffOut[1]) / 2)} ${L(g.long.cuffOut[0])} ${g.long.cuffOut[1]} ` +
      `L ${L(g.long.cuffIn[0])} ${g.long.cuffIn[1]} ` +
      `Q ${L(g.long.elbowIn[0] + 6)} ${R((g.long.cuffIn[1] + g.long.elbowIn[1]) / 2)} ${L(g.long.elbowIn[0])} ${g.long.elbowIn[1]} ` +
      `Q ${L(g.ax + 10)} ${R((g.long.elbowIn[1] + g.ay) / 2)} ${L(g.ax)} ${g.ay} `
    : `Q ${L((g.sx + g.so[0]) / 2 + 8)} ${R((g.sy + g.so[1]) / 2 - 12)} ${L(g.so[0])} ${g.so[1]} ` +
      `L ${L(g.si[0])} ${g.si[1]} ` +
      `Q ${L((g.si[0] + g.ax) / 2)} ${R((g.si[1] + g.ay) / 2 + 10)} ${L(g.ax)} ${g.ay} `;

  const sleeveRight = g.long
    ? `Q ${Rt(g.ax + 10)} ${R((g.long.elbowIn[1] + g.ay) / 2)} ${Rt(g.long.elbowIn[0])} ${g.long.elbowIn[1]} ` +
      `Q ${Rt(g.long.elbowIn[0] + 6)} ${R((g.long.cuffIn[1] + g.long.elbowIn[1]) / 2)} ${Rt(g.long.cuffIn[0])} ${g.long.cuffIn[1]} ` +
      `L ${Rt(g.long.cuffOut[0])} ${g.long.cuffOut[1]} ` +
      `Q ${Rt(g.long.cuffOut[0] - 4)} ${R((g.long.elbowOut[1] + g.long.cuffOut[1]) / 2)} ${Rt(g.long.elbowOut[0])} ${g.long.elbowOut[1]} ` +
      `Q ${Rt(g.long.elbowOut[0] - 12)} ${R((g.sy + g.long.elbowOut[1]) / 2)} ${Rt(g.sx)} ${g.sy} `
    : `Q ${Rt((g.si[0] + g.ax) / 2)} ${R((g.si[1] + g.ay) / 2 + 10)} ${Rt(g.si[0])} ${g.si[1]} ` +
      `L ${Rt(g.so[0])} ${g.so[1]} ` +
      `Q ${Rt((g.sx + g.so[0]) / 2 + 8)} ${R((g.sy + g.so[1]) / 2 - 12)} ${Rt(g.sx)} ${g.sy} `;

  return (
    `M ${L(g.nh)} ${g.neckY} ` +
    `Q ${shoulderCtrl(-1)} ${L(g.sx)} ${g.sy} ` +
    sleeveLeft +
    `C ${L(g.ax - 2)} ${g.ay + 120} ${L(g.waist)} 560 ${L(g.waist)} 620 ` +
    `C ${L(g.waist)} 720 ${L(g.hx)} ${g.hy - 72} ${L(g.hx)} ${g.hy} ` +
    `Q 500 ${g.hy + g.hemDip * 2} ${Rt(g.hx)} ${g.hy} ` +
    `C ${Rt(g.hx)} ${g.hy - 72} ${Rt(g.waist)} 720 ${Rt(g.waist)} 620 ` +
    `C ${Rt(g.waist)} 560 ${Rt(g.ax - 2)} ${g.ay + 120} ${Rt(g.ax)} ${g.ay} ` +
    (g.long ? "" : "") +
    sleeveRight +
    `Q ${shoulderCtrl(1)} ${Rt(g.nh)} ${g.neckY} ` +
    neckCurve(g, dip, "rtl") +
    " Z"
  );
}

/** A segment parallel to a-b, moved `d` units towards point `toward`. */
function offsetSeg(a: [number, number], b: [number, number], d: number, toward: [number, number]) {
  const vx = b[0] - a[0], vy = b[1] - a[1];
  const len = Math.hypot(vx, vy) || 1;
  let nx = -vy / len, ny = vx / len;
  const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
  if ((toward[0] - mx) * nx + (toward[1] - my) * ny < 0) { nx = -nx; ny = -ny; }
  return `M ${R(a[0] + nx * d)} ${R(a[1] + ny * d)} L ${R(b[0] + nx * d)} ${R(b[1] + ny * d)}`;
}

/* ------------------------------------------------------------- markup */

export interface TeeOptions {
  cut: Cut;
  side: Side;
  colour: string;
  /** unique per rendered instance */
  id: string;
}

export interface TeeMarkup {
  defs: string;
  /** clip-path value that keeps artwork on the cloth */
  clipRef: string;
  base: string;
  overlay: string;
}

export function teeMarkup({ cut, side, colour: raw, id }: TeeOptions): TeeMarkup {
  const g = GEO[cut];
  const colour = safeHex(raw);
  const lum = luminance(colour);
  const dark = lum < 0.42;
  const outline = outlinePath(cut, side);
  const dip = side === "front" ? g.frontDip : g.backDip;

  // Thread and edge tones follow the cloth: dark lines on light, light on dark.
  const seamDark = dark ? 0.45 : 0.24;
  const seamLight = dark ? 0.16 : 0.32;
  const edge = dark ? "rgba(0,0,0,0.55)" : "rgba(0,0,0,0.22)";

  const clip = `${id}-clip`;
  const defs = `
    <clipPath id="${clip}"><path d="${outline}"/></clipPath>
    <filter id="${id}-blur8" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="8"/></filter>
    <filter id="${id}-blur16" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="16"/></filter>
    <filter id="${id}-shadow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="18"/></filter>
    <filter id="${id}-knit" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="0.85 1.25" numOctaves="2" seed="7" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.9 -0.32"/>
    </filter>
    <filter id="${id}-knitlight" x="0" y="0" width="100%" height="100%">
      <feTurbulence type="fractalNoise" baseFrequency="1.1 0.7" numOctaves="1" seed="11" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.8 -0.38"/>
    </filter>
    <linearGradient id="${id}-sides" x1="0" x2="1" y1="0" y2="0">
      <stop offset="0" stop-color="#000" stop-opacity="${dark ? 0.32 : 0.16}"/>
      <stop offset="0.2" stop-color="#000" stop-opacity="0"/>
      <stop offset="0.8" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="${dark ? 0.32 : 0.16}"/>
    </linearGradient>
    <linearGradient id="${id}-vert" x1="0" x2="0" y1="0" y2="1">
      <stop offset="0" stop-color="#fff" stop-opacity="${dark ? 0.1 : 0.16}"/>
      <stop offset="0.45" stop-color="#fff" stop-opacity="0"/>
      <stop offset="0.8" stop-color="#000" stop-opacity="0"/>
      <stop offset="1" stop-color="#000" stop-opacity="${dark ? 0.22 : 0.1}"/>
    </linearGradient>
    <radialGradient id="${id}-chest" cx="0.5" cy="0.32" r="0.42">
      <stop offset="0" stop-color="#fff" stop-opacity="${dark ? 0.1 : 0.14}"/>
      <stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>`;

  /* ---------- base: shadow on the ground, the inside of the neck, the cloth */
  let behind = "";
  if (side === "front" && g.collar === "crew") {
    // The inside back of the neck, seen through the front opening.
    behind = `<path d="M ${L(g.nh)} ${g.neckY} C ${L(g.nh - 10)} ${g.backDip - 6} ${L(40)} ${g.backDip} 500 ${g.backDip} C ${Rt(40)} ${g.backDip} ${Rt(g.nh - 10)} ${g.backDip - 6} ${Rt(g.nh)} ${g.neckY} ${neckCurve(g, g.frontDip, "rtl")} Z"
       fill="${colour}"/>
     <path d="M ${L(g.nh)} ${g.neckY} C ${L(g.nh - 10)} ${g.backDip - 6} ${L(40)} ${g.backDip} 500 ${g.backDip} C ${Rt(40)} ${g.backDip} ${Rt(g.nh - 10)} ${g.backDip - 6} ${Rt(g.nh)} ${g.neckY} ${neckCurve(g, g.frontDip, "rtl")} Z"
       fill="#000" fill-opacity="${dark ? 0.45 : 0.3}"/>
     <rect x="${R(500 - 22)}" y="${R(g.backDip + 6)}" width="44" height="22" rx="2" fill="#f4f2ec" fill-opacity="0.9"/>`;
  } else if (side === "back" && g.collar === "crew") {
    behind = `<path d="M ${L(g.nh)} ${g.neckY} Q 500 ${g.neckY - 10} ${Rt(g.nh)} ${g.neckY} ${neckCurve(g, g.backDip, "rtl")} Z" fill="${colour}"/>
      <path d="M ${L(g.nh)} ${g.neckY} Q 500 ${g.neckY - 10} ${Rt(g.nh)} ${g.neckY} ${neckCurve(g, g.backDip, "rtl")} Z" fill="#000" fill-opacity="${dark ? 0.5 : 0.34}"/>`;
  }

  const base = `
    <ellipse cx="500" cy="${g.hy + 26}" rx="${g.hx + 60}" ry="30" fill="#000" fill-opacity="0.2" filter="url(#${id}-shadow)"/>
    ${behind}
    <path d="${outline}" fill="${colour}"/>`;

  /* ---------- overlay: everything that falls ACROSS the artwork */
  const folds: string[] = [];
  const fold = (d: string, w: number, op: number, light = false) =>
    folds.push(`<path d="${d}" fill="none" stroke="${light ? "#fff" : "#000"}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" filter="url(#${id}-blur8)"/>`);
  // Shading strength: dark cloth hides shadow, white cloth shows every mark.
  const pale = lum > 0.8;
  const S = dark ? 1.5 : pale ? 0.6 : 1;
  const HL = pale ? 0.05 : 0.12;
  // armpit drapes, both sides
  for (const s of [-1, 1] as const) {
    const ax = 500 + s * g.ax, ay = g.ay;
    fold(`M ${R(ax - s * 16)} ${ay + 26} Q ${R(ax - s * 46)} ${ay + 96} ${R(ax - s * 104)} ${ay + 150}`, 16, 0.1 * S);
    fold(`M ${R(ax - s * 30)} ${ay + 18} Q ${R(ax - s * 62)} ${ay + 82} ${R(ax - s * 122)} ${ay + 128}`, 10, HL, true);
    // sleeve crease
    if (!g.long) {
      fold(`M ${R(500 + s * (g.sx + 14))} ${g.sy + 40} Q ${R(500 + s * (g.sx + 70))} ${g.sy + 92} ${R(500 + s * (g.so[0] - 26))} ${g.so[1] + 16}`, 12, 0.09 * S);
    } else {
      fold(`M ${R(500 + s * (g.long.elbowOut[0] - 40))} ${g.long.elbowOut[1] - 40} Q ${R(500 + s * (g.long.elbowOut[0] - 20))} ${g.long.elbowOut[1] + 10} ${R(500 + s * (g.long.elbowIn[0] + 20))} ${g.long.elbowIn[1] + 30}`, 14, 0.12 * S);
      fold(`M ${R(500 + s * (g.long.cuffIn[0] + 10))} ${g.long.cuffIn[1] - 90} Q ${R(500 + s * (g.long.cuffOut[0] - 30))} ${g.long.cuffOut[1] - 70} ${R(500 + s * (g.long.cuffOut[0] - 8))} ${g.long.cuffOut[1] - 110}`, 10, 0.1 * S);
    }
  }
  // soft waves across the lower body and folds into the hem
  fold(`M ${L(150)} 668 Q ${L(40)} 640 ${Rt(70)} 684`, 22, 0.07 * S);
  fold(`M ${L(140)} 650 Q ${L(40)} 624 ${Rt(70)} 664`, 10, HL, true);
  fold(`M ${L(104)} ${g.hy - 110} Q ${L(96)} ${g.hy - 50} ${L(118)} ${g.hy + 4}`, 10, 0.07 * S);
  fold(`M ${Rt(140)} ${g.hy - 130} Q ${Rt(150)} ${g.hy - 60} ${Rt(134)} ${g.hy + 6}`, 10, 0.06 * S);
  fold(`M ${Rt(126)} ${g.hy - 120} Q ${Rt(134)} ${g.hy - 60} ${Rt(122)} ${g.hy}`, 6, HL * 0.8, true);

  // armhole seams (where the sleeve joins the body)
  const seams: string[] = [];
  const seamLine = (d: string, dash?: string) => {
    seams.push(`<path d="${d}" fill="none" stroke="#000" stroke-opacity="${seamDark}" stroke-width="2.2"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`);
    seams.push(`<path d="${d}" fill="none" stroke="#fff" stroke-opacity="${seamLight}" stroke-width="1.6" transform="translate(1.6 1.6)"${dash ? ` stroke-dasharray="${dash}"` : ""}/>`);
  };
  for (const s of [-1, 1] as const) {
    const x0 = 500 + s * g.sx, x1 = 500 + s * g.ax;
    seamLine(`M ${R(x0)} ${g.sy} Q ${R(x0 - s * 34)} ${R((g.sy + g.ay) / 2)} ${R(x1)} ${g.ay}`);
  }
  // double-needle hem
  for (const d of [16, 25]) {
    seamLine(`M ${L(g.hx - 3)} ${g.hy - d} Q 500 ${g.hy + g.hemDip * 2 - d} ${Rt(g.hx - 3)} ${g.hy - d}`, "7 5");
  }
  // sleeve hems / cuffs
  let cuffs = "";
  for (const s of [-1, 1] as const) {
    const P = (p: [number, number]): [number, number] => [500 + s * p[0], p[1]];
    if (!g.long) {
      const a = P(g.so), b = P(g.si), toward: [number, number] = [500 + s * g.sx, g.sy];
      seamLine(offsetSeg(a, b, 14, toward), "7 5");
      seamLine(offsetSeg(a, b, 23, toward), "7 5");
    } else {
      const a = P(g.long.cuffOut), b = P(g.long.cuffIn), toward: [number, number] = P(g.long.elbowOut);
      // ribbed cuff: a thick dashed stroke reads as knit ribs across the band
      const band = offsetSeg(a, b, 22, toward);
      cuffs += `<path d="${band}" stroke="#000" stroke-opacity="${dark ? 0.32 : 0.14}" stroke-width="40" stroke-dasharray="2.2 3.2" fill="none" clip-path="url(#${clip})"/>`;
      seamLine(offsetSeg(a, b, 44, toward));
    }
  }

  // collar
  let collar = "";
  if (g.collar === "crew") {
    const inner = side === "front" ? neckCurve(g, dip, "ltr") : neckCurve(g, dip, "ltr");
    const bandPath = `M ${L(g.nh)} ${g.neckY} ${inner}`;
    collar = `
      <path d="${bandPath}" fill="none" stroke="${colour}" stroke-width="30" transform="translate(0 13)" clip-path="url(#${clip})"/>
      <path d="${bandPath}" fill="none" stroke="#000" stroke-opacity="${dark ? 0.34 : 0.14}" stroke-width="28" stroke-dasharray="2.2 3.4" transform="translate(0 13)" clip-path="url(#${clip})"/>
      <path d="${bandPath}" fill="none" stroke="#000" stroke-opacity="${dark ? 0.4 : 0.18}" stroke-width="3" transform="translate(0 28)" filter="url(#${id}-blur8)" clip-path="url(#${clip})"/>`;
    seamLine(`M ${L(g.nh + 6)} ${g.neckY + 2} ${inner.replace(/(-?\d+(\.\d+)?) (-?\d+(\.\d+)?)/g, (_m, x, _a, y) => `${x} ${R(Number(y) + 28)}`)}`, "6 4");
  } else {
    // polo: placket + buttons on the front, a collar band and flaps
    if (side === "front") {
      const top = g.frontDip - 10, bottom = g.frontDip + 150;
      collar += `<rect x="474" y="${top}" width="52" height="${bottom - top}" fill="${colour}"/>
        <rect x="474" y="${top}" width="52" height="${bottom - top}" fill="#000" fill-opacity="0.05" stroke="#000" stroke-opacity="${seamDark}" stroke-width="2"/>`;
      seamLine(`M 481 ${top + 4} L 481 ${bottom - 4} L 519 ${bottom - 4} L 519 ${top + 4}`, "6 4");
      for (const by of [top + 40, top + 85, top + 130]) {
        collar += `<circle cx="500" cy="${by}" r="9" fill="#f3f0e8" stroke="#000" stroke-opacity="0.35" stroke-width="1.5"/>
          <circle cx="497" cy="${by}" r="1.4" fill="#000" fill-opacity="0.5"/><circle cx="503" cy="${by}" r="1.4" fill="#000" fill-opacity="0.5"/>`;
      }
      // back stand (inside) + two flaps
      collar += `<path d="M ${L(g.nh - 4)} ${g.neckY - 16} Q 500 ${g.neckY - 34} ${Rt(g.nh - 4)} ${g.neckY - 16} L ${Rt(g.nh + 6)} ${g.neckY + 4} Q 500 ${g.neckY - 12} ${L(g.nh + 6)} ${g.neckY + 4} Z" fill="${colour}"/>
        <path d="M ${L(g.nh - 4)} ${g.neckY - 16} Q 500 ${g.neckY - 34} ${Rt(g.nh - 4)} ${g.neckY - 16} L ${Rt(g.nh + 6)} ${g.neckY + 4} Q 500 ${g.neckY - 12} ${L(g.nh + 6)} ${g.neckY + 4} Z" fill="#000" fill-opacity="${dark ? 0.45 : 0.25}"/>`;
      for (const s of [-1, 1] as const) {
        const X = (dx: number) => R(500 + s * dx);
        const flap = `M ${X(g.nh + 18)} ${g.neckY - 2} Q ${X(g.nh + 10)} ${g.neckY + 70} ${X(74)} ${g.frontDip + 44} L ${X(4)} ${g.frontDip - 4} Q ${X(g.nh - 30)} ${g.neckY + 14} ${X(g.nh - 6)} ${g.neckY - 18} Z`;
        collar += `<path d="${flap}" fill="${colour}"/>
          <path d="${flap}" fill="#000" fill-opacity="0.04" stroke="#000" stroke-opacity="${dark ? 0.55 : 0.28}" stroke-width="2.2" stroke-linejoin="round"/>
          <path d="${flap}" fill="none" stroke="#000" stroke-opacity="0.18" stroke-width="14" filter="url(#${id}-blur8)" transform="translate(${s * 4} 10)"/>`;
      }
    } else {
      const band = `M ${L(g.nh + 18)} ${g.neckY - 2} Q 500 ${g.neckY - 16} ${Rt(g.nh + 18)} ${g.neckY - 2} L ${Rt(g.nh + 16)} ${g.neckY + 38} Q 500 ${g.neckY + 24} ${L(g.nh + 16)} ${g.neckY + 38} Z`;
      collar = `<path d="${band}" fill="${colour}"/>
        <path d="${band}" fill="#000" fill-opacity="0.05" stroke="#000" stroke-opacity="${dark ? 0.5 : 0.25}" stroke-width="2"/>
        <path d="${band}" fill="none" stroke="#000" stroke-opacity="${dark ? 0.3 : 0.12}" stroke-width="40" stroke-dasharray="2.2 3.4" clip-path="url(#${id}-band)"/>
        <clipPath id="${id}-band"><path d="${band}"/></clipPath>
        <path d="M ${L(g.nh + 16)} ${g.neckY + 40} Q 500 ${g.neckY + 26} ${Rt(g.nh + 16)} ${g.neckY + 40}" fill="none" stroke="#000" stroke-opacity="0.25" stroke-width="10" filter="url(#${id}-blur8)"/>`;
    }
  }

  const overlay = `
    <g clip-path="url(#${clip})">
      <rect x="0" y="0" width="1000" height="1000" fill="url(#${id}-sides)"/>
      <rect x="0" y="0" width="1000" height="1000" fill="url(#${id}-vert)"/>
      <rect x="0" y="0" width="1000" height="1000" fill="url(#${id}-chest)"/>
      ${folds.join("")}
      <path d="${outline}" fill="none" stroke="#000" stroke-opacity="${dark ? 0.5 : 0.2}" stroke-width="44" filter="url(#${id}-blur16)"/>
      <rect x="0" y="0" width="1000" height="1000" filter="url(#${id}-knit)" opacity="${dark ? 0.9 : pale ? 0.26 : 0.55}"/>
      <rect x="0" y="0" width="1000" height="1000" filter="url(#${id}-knitlight)" opacity="${dark ? 0.35 : pale ? 0.12 : 0.25}"/>
      ${cuffs}
      ${seams.join("")}
    </g>
    ${collar}
    <path d="${outline}" fill="none" stroke="${edge}" stroke-width="2.4" stroke-linejoin="round"/>`;

  return { defs, clipRef: `url(#${clip})`, base, overlay };
}
