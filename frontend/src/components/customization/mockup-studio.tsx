"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  ImageUp,
  Info,
  Lock,
  RotateCcw,
  Trash2,
} from "lucide-react";
import type { GarmentType, Product } from "@/types";
import type { BrandingMethod } from "@/data/customization";
import { cn } from "@/lib/utils";
import { brightness, Garment, GarmentRealistic } from "@/components/product/garment";
import { GarmentPhoto, hasMockupPhoto } from "@/components/product/garment-photo";
import { Button } from "@/components/ui/button";
import { addToEnquiry } from "@/lib/enquiry-store";

/* ------------------------------------------------------------- placement */

/**
 * Where a logo physically lands, in the garment SVG's own 200x200 coordinate
 * space.
 *
 * `x`/`y` are the centre of the print area and `w` its width, all in SVG
 * units, so the numbers can be read against the paths in
 * components/product/garment.tsx rather than being tuned by eye. The preview
 * frame is square and the SVG fills it, so a unit converts to a percentage by
 * halving — see `pct` below.
 *
 * Anchors differ per silhouette because the silhouettes differ: an oversized
 * tee has dropped shoulders and a longer body, so the same chest placement
 * sits lower on it, and a polo's placket runs down the middle of the chest,
 * which is why its centre print is dropped below the buttons.
 */
interface Anchor {
  x: number;
  y: number;
  w: number;
}

type PlacementId = "left-chest" | "centre-chest" | "full-front" | "sleeve";

const PLACEMENTS: { id: PlacementId; label: string }[] = [
  { id: "left-chest", label: "Left chest" },
  { id: "centre-chest", label: "Centre chest" },
  { id: "full-front", label: "Full front" },
  { id: "sleeve", label: "Sleeve" },
];

const ANCHORS: Record<string, Record<PlacementId, Anchor>> = {
  "round-neck": {
    "left-chest": { x: 82, y: 78, w: 22 },
    "centre-chest": { x: 100, y: 94, w: 48 },
    "full-front": { x: 100, y: 114, w: 74 },
    sleeve: { x: 43, y: 76, w: 16 },
  },
  "full-sleeve": {
    "left-chest": { x: 82, y: 78, w: 22 },
    "centre-chest": { x: 100, y: 94, w: 48 },
    "full-front": { x: 100, y: 114, w: 74 },
    sleeve: { x: 30, y: 120, w: 16 },
  },
  oversized: {
    "left-chest": { x: 80, y: 86, w: 24 },
    "centre-chest": { x: 100, y: 104, w: 52 },
    "full-front": { x: 100, y: 126, w: 80 },
    sleeve: { x: 36, y: 88, w: 18 },
  },
  polo: {
    "left-chest": { x: 80, y: 76, w: 20 },
    // Below the placket and buttons, which run 60-94 down the centre.
    "centre-chest": { x: 100, y: 112, w: 44 },
    "full-front": { x: 100, y: 126, w: 68 },
    sleeve: { x: 43, y: 78, w: 16 },
  },
};

/**
 * Only silhouettes with their own anchors can be mocked up.
 *
 * Falling back to the round-neck set for anything else would offer a "left
 * chest" print on a mug or a tote, and place it over thin air. The catalogue
 * is API data and already carries mugs, bottles and kit boxes as garment
 * types, so this is a filter, not a hypothetical.
 */
function canMockUp(garment: GarmentType) {
  return garment in ANCHORS;
}

function anchorsFor(garment: GarmentType) {
  return ANCHORS[garment] ?? ANCHORS["round-neck"];
}

/** SVG unit -> percentage of the square preview frame. */
const pct = (units: number) => `${units / 2}%`;

/* --------------------------------------------------------------- methods */

/**
 * How each technique is rendered, and what it cannot do.
 *
 * This is the honest part of the feature. A browser cannot show thread, so
 * the preview does not pretend to: it applies the one visual difference that
 * is true at a glance (embroidery loses fine detail and sits slightly proud
 * of the fabric; screen print lays down flat spot colours) and states the
 * real constraint in words underneath. `filter` is deliberately subtle —
 * anything stronger would be a fabricated product shot.
 */
const METHOD_RENDER: Record<string, { filter?: string; caveat: string }> = {
  embroidery: {
    filter: "saturate(0.82) contrast(1.06) drop-shadow(0 1px 0 rgb(0 0 0 / 0.35))",
    caveat:
      "Stitched in thread, so colours are matched to the nearest shade and detail below ~5mm is lost. Gradients cannot be embroidered.",
  },
  "dtf-printing": {
    caveat:
      "Full colour with no per-colour setup, so the artwork prints as supplied — gradients and photographic detail included.",
  },
  "screen-printing": {
    filter: "saturate(1.08) contrast(1.04)",
    caveat:
      "Flat spot colours with a screen per colour. Best over 100 units; gradients need a halftone.",
  },
  sublimation: {
    filter: "saturate(1.05)",
    caveat:
      "Dyes the fabric itself, so it needs light polyester. It will not show on cotton or on dark garments.",
  },
  "heat-transfer": {
    caveat:
      "A pressed vinyl or transfer sheet. Crisp edges on small runs; a large solid block will sit as a layer on the fabric.",
  },
};

const DEFAULT_RENDER = {
  caveat: "We'll confirm the technique against your artwork and fabric.",
};

/**
 * The seamless behind the garment.
 *
 * A navy polo on the dark hero panel was all but invisible, and a white tee
 * on a pale one would be the same problem mirrored. The garment's own
 * outlines already flip on brightness, so the backdrop flips with them — a
 * dark product gets a light sweep and a light product a dark one, which is
 * what a photographer would do. Both are fixed values rather than theme
 * tokens: this is a product shot, and it should not change when the visitor
 * switches to dark mode.
 */
const BACKDROPS = {
  light:
    "bg-[radial-gradient(120%_95%_at_50%_0%,#ffffff_0%,#eeece8_58%,#dcd8d1_100%)]",
  dark: "surface-inverse bg-hero-grad",
} as const;

/**
 * The size a preview should open on.
 *
 * Not the first in the run: these start at XS, and opening a bulk-apparel
 * mockup on XS makes the buyer re-pick every time. Not the midpoint either —
 * a run of XS-5XL puts that at XL. L, then M, then whatever exists.
 */
function defaultSize(sizes: string[]) {
  return sizes.find((s) => s === "L") ?? sizes.find((s) => s === "M") ?? sizes[0];
}

/* ----------------------------------------------------------------- limits */

const MAX_BYTES = 5 * 1024 * 1024;
const ACCEPT = "image/png,image/jpeg,image/webp,image/svg+xml";

/* ================================================================== view */

export function MockupStudio({
  products,
  methods,
}: {
  /** The real catalogue. Fabric, colourways and the size run all come from
      the chosen product, so the mockup can't offer a combination that isn't
      actually made. */
  products: Product[];
  methods: BrandingMethod[];
}) {
  /* Two conditions, both load-bearing. The silhouette needs a garment this
     studio has anchor points for, AND a colourway to tint it with: the
     colour drives the backdrop, the fabric fill and the chip under the
     preview, and `colours[0]` on a product with none is undefined. Today
     every colourless product is a kit-box, which the anchor check already
     excludes - but that is a fact about the catalogue, not a guarantee, and
     the same undefined took the home page down. */
  const wearable = products.filter(
    (p) => canMockUp(p.garment) && p.colours.length > 0,
  );
  const router = useRouter();
  const fileInputId = useId();
  const fileInput = useRef<HTMLInputElement>(null);

  const [productSlug, setProductSlug] = useState(wearable[0]?.slug ?? "");
  const [colourName, setColourName] = useState("");
  const [sizeLabel, setSizeLabel] = useState("");
  const [methodSlug, setMethodSlug] = useState(methods[0]?.slug ?? "");
  const [placement, setPlacement] = useState<PlacementId>("left-chest");
  const [scale, setScale] = useState(1);
  const [logo, setLogo] = useState<{ url: string; name: string } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [units, setUnits] = useState<number | "">("");

  /* Selections are resolved rather than stored, so changing the product can
     never leave a colour or size selected that the new product doesn't make.
     Storing them and correcting in an effect would need a render to settle,
     and would show the invalid state for that frame. */
  const product = wearable.find((p) => p.slug === productSlug) ?? wearable[0];
  const colour =
    product?.colours.find((c) => c.name === colourName) ?? product?.colours[0];
  const size = product?.sizes.includes(sizeLabel)
    ? sizeLabel
    : defaultSize(product?.sizes ?? []);
  const method = methods.find((m) => m.slug === methodSlug) ?? methods[0];
  const render = METHOD_RENDER[method?.slug ?? ""] ?? DEFAULT_RENDER;

  /* The object URL is the only resource here that outlives a render. Revoking
     it in the cleanup covers both replacement and unmount, so `accept` never
     has to remember to revoke the previous one. */
  useEffect(() => {
    const url = logo?.url;
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [logo?.url]);

  function accept(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setFileError("That's not an image. PNG, JPG, WEBP or SVG.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setFileError("Keep it under 5MB — a web-sized PNG is plenty here.");
      return;
    }
    setFileError(null);
    setLogo({ url: URL.createObjectURL(file), name: file.name });
  }

  /* Hooks are all above this line: an early return before them would change
     the hook order between renders. */
  if (!product || !colour || !method) return null;

  const anchor = anchorsFor(product.garment)[placement];
  /* `onLight` is about the BACKDROP, not the garment: a dark garment goes on
     the light sweep. Naming it after the backdrop has caught me out once
     already, so the garment's own darkness gets its own name. */
  const onLight = brightness(colour.hex) < 135;
  const garmentIsDark = onLight;

  function quoteThis() {
    addToEnquiry({
      productSlug: product.slug,
      colourName: colour.name,
      colourHex: colour.hex,
      quantities: { [size]: Number(units) || product.moq },
    });
    router.push(`/quote?branding=${method.slug}`);
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-8">
      {/* ---- Preview ------------------------------------------------- */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div
          className={cn(
            "relative overflow-hidden rounded-3xl border border-line",
            onLight ? BACKDROPS.light : BACKDROPS.dark,
          )}
        >
          <div
            aria-hidden
            className={cn(
              "absolute inset-0 mask-radial-fade",
              onLight ? "bg-grid" : "bg-grid-on-inverse",
            )}
          />

          <div className="relative mx-auto aspect-square w-full max-w-lg">
            {/* A real flat-lay beats anything drawn, so it wins when one
                exists. The vector is the fallback, not the plan. */}
            {hasMockupPhoto(product.garment) ? (
              <GarmentPhoto type={product.garment} colour={colour.hex} />
            ) : (
              <GarmentRealistic
                type={product.garment}
                colour={colour.hex}
                fabric={product.fabric}
                gsm={product.gsm}
              />
            )}

            {logo ? (
              <div
                className="absolute"
                style={{
                  left: pct(anchor.x),
                  top: pct(anchor.y),
                  width: pct(anchor.w * scale),
                  transform: "translate(-50%, -50%)",
                }}
              >
                {/* `multiply` is what puts the artwork ON the fabric: the
                    garment's own shading and weave show through it, so the
                    logo picks up the same light as the cloth instead of
                    floating above it as a flat sticker.

                    It is dropped on a dark garment, where multiply would
                    darken light artwork into the shirt until it vanished —
                    a white logo on a navy tee has to sit on top, which is
                    also what really happens when you print light ink on
                    dark cloth.

                    The img is deliberate: a blob: URL from the visitor's own
                    disk, never uploaded, and next/image would try to optimise
                    a URL the server cannot resolve. */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logo.url}
                  alt="Your logo on the selected garment"
                  className="block w-full"
                  style={{
                    filter: render.filter,
                    mixBlendMode: garmentIsDark ? "normal" : "multiply",
                    opacity: garmentIsDark ? 1 : 0.94,
                  }}
                />
              </div>
            ) : (
              /* The empty state shows the print area rather than nothing, so
                 the placement buttons mean something before a file is
                 chosen. */
              <div
                aria-hidden
                className={cn(
                  "absolute rounded-[3px] border border-dashed",
                  onLight ? "border-black/30" : "border-white/45",
                )}
                style={{
                  left: pct(anchor.x),
                  top: pct(anchor.y),
                  width: pct(anchor.w),
                  height: pct(anchor.w * 0.62),
                  transform: "translate(-50%, -50%)",
                }}
              />
            )}
          </div>

          <div
            className={cn(
              "relative flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t px-5 py-3 font-mono text-[0.6875rem] tracking-wider uppercase",
              onLight
                ? "border-black/10 text-black/55"
                : "border-white/10 text-white/60",
            )}
          >
            <span>
              {colour.name} · {size} · {method.name}
            </span>
            <span>{PLACEMENTS.find((p) => p.id === placement)?.label}</span>
          </div>
        </div>

        <p className="mt-3 flex items-start gap-2 text-[0.75rem] leading-relaxed text-muted">
          <Info className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} />
          <span>
            An indicative placement guide drawn to the garment&apos;s real
            proportions — not a production proof. {render.caveat}
          </span>
        </p>
      </div>

      {/* ---- Controls ------------------------------------------------ */}
      <div className="space-y-6">
        {/* 1 — Style & fabric. One control, because in this catalogue the
            fabric IS the product: a 180 GSM combed cotton round neck and a
            110 GSM polyester round neck are the same silhouette and two
            different things to order. Splitting them into two pickers would
            let a buyer build a combination we don't make. */}
        <Step n={1} title="Product, style and fabric">
          <div className="grid gap-2 sm:grid-cols-2">
            {wearable.map((p) => {
              const on = p.slug === product.slug;
              return (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() => setProductSlug(p.slug)}
                  aria-pressed={on}
                  className={cn(
                    "flex items-center gap-3 rounded-xl border p-2.5 text-left transition-all duration-200",
                    on
                      ? "border-accent bg-accent/[0.07]"
                      : "border-line bg-surface-raised hover:border-line-strong",
                  )}
                >
                  <span className="grid size-11 shrink-0 place-items-center rounded-lg bg-foreground/[0.05] p-1">
                    <Garment type={p.garment} colour="#ffffff" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-[0.8125rem] font-semibold">
                      {p.name}
                    </span>
                    <span className="block truncate text-[0.6875rem] text-muted">
                      {p.fabric}
                      {p.gsm ? ` · ${p.gsm}` : ""}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </Step>

        {/* 2 — Colour */}
        <Step n={2} title="Colour" aside={colour.name}>
          <div className="flex flex-wrap gap-2">
            {product.colours.map((c) => {
              const on = c.name === colour.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColourName(c.name)}
                  aria-pressed={on}
                  aria-label={c.name}
                  title={c.name}
                  className={cn(
                    "size-9 rounded-full border-2 transition-all duration-200",
                    on
                      ? "border-accent ring-2 ring-accent/30"
                      : "border-line-strong hover:border-foreground/40",
                  )}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
          </div>
        </Step>

        {/* 3 — Size */}
        <Step n={3} title="Size">
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <Chip
                key={s}
                on={s === size}
                onClick={() => setSizeLabel(s)}
                className="min-w-12 justify-center"
              >
                {s}
              </Chip>
            ))}
          </div>
        </Step>

        {/* 4 — Branding method */}
        <Step n={4} title="Branding method">
          <div className="flex flex-wrap gap-2">
            {methods.map((m) => (
              <Chip
                key={m.slug}
                on={m.slug === method.slug}
                onClick={() => setMethodSlug(m.slug)}
              >
                {m.name}
              </Chip>
            ))}
          </div>
        </Step>

        {/* 5 — Logo */}
        <Step n={5} title="Your logo">
          <input
            ref={fileInput}
            id={fileInputId}
            type="file"
            accept={ACCEPT}
            className="sr-only"
            onChange={(e) => accept(e.target.files?.[0])}
          />

          {logo ? (
            <div className="rounded-xl border border-line bg-surface-raised p-3">
              <div className="flex items-center gap-3">
                <span className="grid size-11 shrink-0 place-items-center rounded-lg border border-line bg-[repeating-conic-gradient(var(--color-line)_0_25%,transparent_0_50%)] bg-[length:12px_12px] p-1">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local blob URL */}
                  <img src={logo.url} alt="" className="max-h-full max-w-full" />
                </span>
                <span className="min-w-0 flex-1 truncate text-[0.8125rem]">
                  {logo.name}
                </span>
                <button
                  type="button"
                  onClick={() => setLogo(null)}
                  className="grid size-8 shrink-0 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-red-500/50 hover:text-red-500"
                  aria-label="Remove logo"
                >
                  <Trash2 className="size-4" strokeWidth={1.9} />
                </button>
              </div>
            </div>
          ) : (
            <label
              htmlFor={fileInputId}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                accept(e.dataTransfer.files?.[0]);
              }}
              className={cn(
                "flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border border-dashed px-4 py-7 text-center transition-colors",
                dragging
                  ? "border-accent bg-accent/[0.07]"
                  : "border-line-strong bg-surface-raised hover:border-accent",
              )}
            >
              <ImageUp className="size-6 text-accent-text" strokeWidth={1.7} />
              <span className="text-[0.875rem] font-medium">
                Drop your logo, or choose a file
              </span>
              <span className="text-[0.75rem] text-muted">
                PNG, JPG, WEBP or SVG · up to 5MB · a transparent PNG previews
                best
              </span>
            </label>
          )}

          {fileError && (
            <p role="alert" className="mt-2 text-[0.75rem] text-red-600 dark:text-red-400">
              {fileError}
            </p>
          )}

          <p className="mt-2 flex items-start gap-1.5 text-[0.75rem] text-muted">
            <Lock className="mt-0.5 size-3 shrink-0" strokeWidth={2} />
            Your file stays in this browser. Nothing is uploaded until you send
            it with an enquiry.
          </p>

          {/* Placement + size only matter once there's something to place,
              but they stay visible so the dashed print area above can be
              moved around before choosing a file. */}
          <div className="mt-4 space-y-3">
            <div className="flex flex-wrap gap-2">
              {PLACEMENTS.map((p) => (
                <Chip
                  key={p.id}
                  on={p.id === placement}
                  onClick={() => setPlacement(p.id)}
                >
                  {p.label}
                </Chip>
              ))}
            </div>

            <div className="flex items-center gap-3">
              <label
                htmlFor={`${fileInputId}-scale`}
                className="shrink-0 text-[0.75rem] text-muted"
              >
                Print size
              </label>
              <input
                id={`${fileInputId}-scale`}
                type="range"
                min={0.5}
                max={1.6}
                step={0.05}
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-line-strong accent-[var(--accent)]"
              />
              <button
                type="button"
                onClick={() => {
                  setScale(1);
                  setPlacement("left-chest");
                }}
                className="flex shrink-0 items-center gap-1 text-[0.75rem] text-muted transition-colors hover:text-foreground"
              >
                <RotateCcw className="size-3" strokeWidth={2} />
                Reset
              </button>
            </div>
          </div>
        </Step>

        {/* 6 — Act on it. Without this the studio is a toy: the combination a
            buyer just built goes straight into the enquiry basket, and the
            branding method pre-ticks itself on the quote form. */}
        <div className="rounded-2xl border border-line bg-surface-raised p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-32 flex-1">
              <label
                htmlFor={`${fileInputId}-qty`}
                className="block text-[0.75rem] font-medium"
              >
                Quantity
              </label>
              <input
                id={`${fileInputId}-qty`}
                type="number"
                inputMode="numeric"
                min={1}
                placeholder={String(product.moq)}
                value={units}
                onChange={(e) =>
                  setUnits(e.target.value === "" ? "" : Number(e.target.value))
                }
                className="mt-1.5 h-11 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-[0.9375rem] placeholder:text-muted/60 focus:ring-2 focus:ring-accent/25 focus:outline-none"
              />
            </div>
            <Button type="button" size="lg" onClick={quoteThis} className="flex-1">
              Quote this mockup
              <ArrowRight className="size-4" strokeWidth={2.2} />
            </Button>
          </div>
          <p className="mt-2.5 text-[0.75rem] leading-relaxed text-muted">
            Adds {product.name} in {colour.name} ({size}) to your enquiry and
            pre-selects {method.name}. Attach the artwork file in the notes on
            the next step — MOQ is {product.moq}.
          </p>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- fragments */

function Step({
  n,
  title,
  aside,
  children,
}: {
  n: number;
  title: string;
  aside?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="mb-2.5 flex items-baseline gap-2.5">
        <span className="font-mono text-[0.6875rem] text-muted">
          {String(n).padStart(2, "0")}
        </span>
        <h3 className="text-[0.9375rem] font-semibold">{title}</h3>
        {aside && (
          <span className="ml-auto text-[0.75rem] text-muted">{aside}</span>
        )}
      </div>
      {children}
    </section>
  );
}

function Chip({
  on,
  onClick,
  className,
  children,
}: {
  on: boolean;
  onClick: () => void;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "flex items-center rounded-lg border px-3 py-1.5 text-[0.8125rem] font-medium transition-all duration-200",
        on
          ? "border-accent bg-accent text-accent-foreground"
          : "border-line bg-surface-raised text-muted hover:border-line-strong hover:text-foreground",
        className,
      )}
    >
      {children}
    </button>
  );
}
