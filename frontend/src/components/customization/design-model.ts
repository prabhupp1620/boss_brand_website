/**
 * The designer's data model and its SVG output.
 *
 * Kept free of React so the live editor and the exported mockup are built
 * from the same strings: what the buyer approves on screen is, byte for
 * byte, what gets rasterised and sent to the sales team.
 */

import {
  cmPerUnit,
  collarY,
  luminance,
  teeMarkup,
  type Cut,
  type Side,
} from "./tee-art";

export interface Logo {
  id: string;
  name: string;
  file: File;
  /** data: URL — a blob: URL would not survive SVG → canvas export */
  src: string;
  /** natural width / height */
  ratio: number;
}

export interface Layer {
  id: string;
  side: Side;
  kind: "image" | "text";
  /** centre, in the 1000x1000 garment space */
  x: number;
  y: number;
  w: number;
  h: number;
  rotation: number;
  logoId?: string;
  text?: string;
  font?: FontId;
  colour?: string;
}

/* ------------------------------------------------------------------ fonts */

/**
 * System font stacks only. The exported mockup is an SVG drawn into a canvas,
 * and an SVG used as an image cannot load web fonts — a Google font would
 * show in the editor and silently fall back to Times in the file the factory
 * receives.
 */
export const FONTS = {
  block: { label: "Block", stack: "'Arial Black', 'Helvetica Neue', Arial, sans-serif", weight: 900 },
  sans: { label: "Sans", stack: "'Helvetica Neue', Helvetica, Arial, sans-serif", weight: 700 },
  condensed: { label: "Condensed", stack: "Impact, Haettenschweiler, 'Arial Narrow', sans-serif", weight: 400 },
  serif: { label: "Serif", stack: "Georgia, 'Times New Roman', serif", weight: 700 },
  mono: { label: "Typewriter", stack: "'Courier New', Courier, monospace", weight: 700 },
  script: { label: "Script", stack: "'Brush Script MT', 'Snell Roundhand', 'Segoe Script', cursive", weight: 400 },
} as const;

export type FontId = keyof typeof FONTS;
export const FONT_IDS = Object.keys(FONTS) as FontId[];

/** font-size as a share of the layer box height */
const FONT_SHARE = 0.92;

let measurer: CanvasRenderingContext2D | null = null;

/** Box width for a line of text at box height `h`, measured in the real font. */
export function textWidth(text: string, font: FontId, h: number) {
  if (typeof document === "undefined") return h * 0.6 * Math.max(1, text.length);
  measurer ??= document.createElement("canvas").getContext("2d");
  if (!measurer) return h * 0.6 * Math.max(1, text.length);
  const f = FONTS[font];
  measurer.font = `${f.weight} 100px ${f.stack}`;
  const width = measurer.measureText(text || " ").width;
  return Math.max(h * 0.3, (width / 100) * FONT_SHARE * h);
}

/* ----------------------------------------------------------------- markup */

export function esc(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const n = (v: number) => Math.round(v * 100) / 100;

/** One layer's content, centred on 0,0 — the caller adds the transform. */
export function layerInner(layer: Layer, logos: Logo[]) {
  const { w, h } = layer;
  if (layer.kind === "image") {
    const logo = logos.find((l) => l.id === layer.logoId);
    if (!logo) return "";
    return `<image href="${logo.src}" x="${n(-w / 2)}" y="${n(-h / 2)}" width="${n(w)}" height="${n(h)}" preserveAspectRatio="none"/>`;
  }
  const f = FONTS[layer.font ?? "block"];
  return (
    `<text x="0" y="0" text-anchor="middle" dominant-baseline="central" ` +
    `font-family="${esc(f.stack)}" font-weight="${f.weight}" font-size="${n(h * FONT_SHARE)}" ` +
    `fill="${layer.colour ?? "#111111"}" textLength="${n(w)}" lengthAdjust="spacingAndGlyphs">${esc(layer.text ?? "")}</text>`
  );
}

export function layerTransform(layer: Layer) {
  return `translate(${n(layer.x)} ${n(layer.y)}) rotate(${n(layer.rotation)})`;
}

/**
 * How the artwork meets the cloth, per branding method.
 *
 * Only the differences that are true at a glance: embroidery is raised
 * thread with a slight texture and a shadow; prints are flat and, on light
 * cloth, sink into it (multiply) so the knit shows through.
 */
export function artworkTreatment(methodSlug: string, garmentHex: string, id: string) {
  const light = luminance(garmentHex) > 0.75;
  if (methodSlug === "embroidery") {
    return {
      defs: `<filter id="${id}-emb" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" result="t"/>
        <feDisplacementMap in="SourceGraphic" in2="t" scale="3" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feColorMatrix in="d" type="saturate" values="0.85" result="s"/>
        <feDropShadow in="s" dx="0" dy="2" stdDeviation="1.4" flood-color="#000" flood-opacity="0.45"/>
      </filter>`,
      attrs: `filter="url(#${id}-emb)"`,
    };
  }
  return { defs: "", attrs: light ? `style="mix-blend-mode:multiply"` : "" };
}

export const BACKDROP = { from: "#f4f2ee", to: "#d8d4cc" };

/** A complete, standalone SVG of one side — what gets rasterised. */
export function exportSvg(opts: {
  cut: Cut;
  side: Side;
  colour: string;
  methodSlug: string;
  layers: Layer[];
  logos: Logo[];
}) {
  const id = `x${opts.side}`;
  const tee = teeMarkup({ cut: opts.cut, side: opts.side, colour: opts.colour, id });
  const treat = artworkTreatment(opts.methodSlug, opts.colour, id);
  const art = opts.layers
    .filter((l) => l.side === opts.side)
    .map((l) => `<g transform="${layerTransform(l)}">${layerInner(l, opts.logos)}</g>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 1000 1000" width="1000" height="1000">
  <defs>
    <radialGradient id="${id}-bd" cx="0.5" cy="0.1" r="1"><stop offset="0" stop-color="${BACKDROP.from}"/><stop offset="1" stop-color="${BACKDROP.to}"/></radialGradient>
    ${tee.defs}${treat.defs}
  </defs>
  <rect width="1000" height="1000" fill="url(#${id}-bd)"/>
  ${tee.base}
  <g clip-path="${tee.clipRef}"><g ${treat.attrs}>${art}</g></g>
  ${tee.overlay}
  <text x="970" y="975" text-anchor="end" font-family="Helvetica, Arial, sans-serif" font-size="18" fill="#000" fill-opacity="0.35">${opts.side.toUpperCase()}</text>
</svg>`;
}

/** Draw an SVG string into a canvas and encode it. */
export async function rasterise(
  svg: string,
  size: number,
  type: "image/png" | "image/jpeg" = "image/png",
  quality = 0.9,
): Promise<Blob> {
  const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not available in this browser.");
    ctx.drawImage(img, 0, 0, size, size);
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not encode the mockup."))), type, quality),
    );
  } finally {
    URL.revokeObjectURL(url);
  }
}

/* -------------------------------------------------------------- measures */

export interface Measure {
  widthCm: number;
  heightCm: number;
  /** centre of the artwork from the centre line; negative = left as you look */
  offsetXCm: number;
  /** top edge of the artwork below the collar seam */
  belowCollarCm: number;
}

const r1 = (v: number) => Math.round(v * 10) / 10;

export function measure(layer: Layer, cut: Cut): Measure {
  const k = cmPerUnit(cut);
  return {
    widthCm: r1(layer.w * k),
    heightCm: r1(layer.h * k),
    offsetXCm: r1((layer.x - 500) * k),
    belowCollarCm: r1((layer.y - layer.h / 2 - collarY(cut, layer.side)) * k),
  };
}

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}
