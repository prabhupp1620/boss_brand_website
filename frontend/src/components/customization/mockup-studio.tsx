"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlignHorizontalJustifyCenter,
  ArrowRight,
  Copy,
  Download,
  ImageUp,
  Info,
  Loader2,
  Lock,
  MousePointer2,
  Palette,
  Plus,
  RotateCcw,
  Trash2,
  Type,
} from "lucide-react";
import type { Product } from "@/types";
import type { BrandingMethod } from "@/data/customization";
import { cn } from "@/lib/utils";
import { Garment } from "@/components/product/garment";
import { Button } from "@/components/ui/button";
import { addToEnquiry } from "@/lib/enquiry-store";
import { luminance, presets, printArea, safeHex, teeCut, type Cut, type Side } from "./tee-art";
import {
  exportSvg,
  FONT_IDS,
  FONTS,
  measure,
  rasterise,
  textWidth,
  uid,
  type FontId,
  type Layer,
  type Logo,
} from "./design-model";
import { DesignEditor, TeeThumb } from "./design-editor";

/* --------------------------------------------------------------- methods */

/**
 * What each technique can and cannot do. The preview applies only the
 * difference that is true at a glance (embroidery is raised thread; prints
 * sink into light cloth) and states the real constraint in words.
 */
const METHOD_CAVEAT: Record<string, string> = {
  embroidery:
    "Stitched in thread, so colours are matched to the nearest shade and detail below ~5mm is lost. Gradients cannot be embroidered.",
  "dtf-printing":
    "Full colour with no per-colour setup, so the artwork prints as supplied — gradients and photographic detail included.",
  "screen-printing":
    "Flat spot colours with a screen per colour. Best over 100 units; gradients need a halftone.",
  sublimation:
    "Dyes the fabric itself, so it needs light polyester. It will not show on cotton or on dark garments.",
  "heat-transfer":
    "A pressed vinyl or transfer sheet. Crisp edges on small runs; a large solid block will sit as a layer on the fabric.",
};
const DEFAULT_CAVEAT = "We'll confirm the technique against your artwork and fabric.";

/** L, then M, then whatever exists — XS is a poor default for bulk apparel. */
function defaultSize(sizes: string[]) {
  return sizes.find((s) => s === "L") ?? sizes.find((s) => s === "M") ?? sizes[0];
}

/* ----------------------------------------------------------------- limits */

const MAX_LOGO_BYTES = 5 * 1024 * 1024;
const MAX_LOGOS = 8;
const ACCEPT = "image/png,image/jpeg,image/webp,image/svg+xml";
const ACCEPT_TYPES = ACCEPT.split(",");
const MAX_LAYERS = 40;

type ColourChoice = { kind: "catalogue"; name: string } | { kind: "custom"; hex: string };

/* ================================================================== view */

export function MockupStudio({
  products,
  methods,
}: {
  /** The real catalogue: fabric, colourways and size run come from the
      chosen product, so the studio can't offer something that isn't made. */
  products: Product[];
  methods: BrandingMethod[];
}) {
  /* Tees only, with at least one colourway: the colour drives the cloth, and
     `colours[0]` on a product with none is undefined. */
  const wearable = products.filter(
    (p) => p.colours.length > 0 && teeCut(p.name, p.garment) !== null,
  );
  const router = useRouter();
  const ids = useId();

  const [productSlug, setProductSlug] = useState(wearable[0]?.slug ?? "");
  const [colourChoice, setColourChoice] = useState<ColourChoice | null>(null);
  const [sizeLabel, setSizeLabel] = useState("");
  const [methodSlug, setMethodSlug] = useState(methods[0]?.slug ?? "");
  const [side, setSide] = useState<Side>("front");
  const [logos, setLogos] = useState<Logo[]>([]);
  const [layers, setLayers] = useState<Layer[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [dropping, setDropping] = useState(false);
  const [draftText, setDraftText] = useState("");
  const [units, setUnits] = useState<number | "">("");
  const [status, setStatus] = useState<{ busy: boolean; error: string | null }>({
    busy: false,
    error: null,
  });

  /* Resolved, not stored: changing product can never leave a colour or size
     selected that the new product doesn't make. */
  const product = wearable.find((p) => p.slug === productSlug) ?? wearable[0];
  const catalogueColour =
    colourChoice?.kind === "catalogue"
      ? product?.colours.find((c) => c.name === colourChoice.name)
      : undefined;
  const custom = colourChoice?.kind === "custom" ? safeHex(colourChoice.hex) : null;
  const colour = custom
    ? { name: `Custom ${custom}`, hex: custom }
    : (catalogueColour ?? product?.colours[0]);
  const size = product?.sizes.includes(sizeLabel)
    ? sizeLabel
    : defaultSize(product?.sizes ?? []);
  const method = methods.find((m) => m.slug === methodSlug) ?? methods[0];

  if (!product || !colour) return null;

  const cut: Cut = teeCut(product.name, product.garment) ?? "round-neck";
  const garmentHex = safeHex(colour.hex);
  const selected = layers.find((l) => l.id === selectedId && l.side === side) ?? null;
  const sideLayers = layers.filter((l) => l.side === side);
  const area = printArea(cut, side);
  const caveat = METHOD_CAVEAT[method?.slug ?? ""] ?? DEFAULT_CAVEAT;

  /* -------------------------------------------------------- layer edits */

  function patch(id: string, p: Partial<Layer>) {
    setLayers((all) => all.map((l) => (l.id === id ? { ...l, ...p } : l)));
  }

  function remove(id: string) {
    setLayers((all) => all.filter((l) => l.id !== id));
    setSelectedId((s) => (s === id ? null : s));
  }

  function add(layer: Omit<Layer, "id">) {
    if (layers.length >= MAX_LAYERS) return;
    const next = { ...layer, id: uid() };
    setLayers((all) => [...all, next]);
    setSelectedId(next.id);
  }

  /** Size a box to a preset's share of the print area, keeping its shape. */
  function boxFor(ratio: number, share: number) {
    const maxH = (area.y2 - area.y1) * 0.7;
    let w = (area.x2 - area.x1) * share;
    let h = w / ratio;
    if (h > maxH) {
      h = maxH;
      w = h * ratio;
    }
    return { w, h };
  }

  function addLogo(logo: Logo) {
    const preset = presets(cut, side)[1];
    add({
      side,
      kind: "image",
      x: preset.x,
      y: preset.y,
      ...boxFor(logo.ratio, preset.share * 0.8),
      rotation: 0,
      logoId: logo.id,
    });
  }

  function addText() {
    const text = draftText.trim();
    if (!text) return;
    const preset = presets(cut, side)[side === "front" ? 1 : 2];
    const h = 64;
    const font: FontId = "block";
    let w = textWidth(text, font, h);
    let hh = h;
    const maxW = (area.x2 - area.x1) * 0.9;
    if (w > maxW) {
      hh = (h * maxW) / w;
      w = maxW;
    }
    add({
      side,
      kind: "text",
      x: preset.x,
      y: side === "front" ? preset.y + 40 : preset.y,
      w,
      h: hh,
      rotation: 0,
      text,
      font,
      colour: luminance(garmentHex) < 0.45 ? "#ffffff" : "#111111",
    });
    setDraftText("");
  }

  function applyPreset(layer: Layer, presetId: string) {
    const p = presets(cut, layer.side).find((x) => x.id === presetId);
    if (!p) return;
    const box = boxFor(layer.w / layer.h, p.share);
    patch(layer.id, { x: p.x, y: p.y, ...box, rotation: 0 });
  }

  function setWidth(layer: Layer, w: number) {
    patch(layer.id, { w, h: (layer.h / layer.w) * w });
  }

  function editText(layer: Layer, p: { text?: string; font?: FontId }) {
    const text = p.text ?? layer.text ?? "";
    const font = p.font ?? layer.font ?? "block";
    patch(layer.id, { ...p, w: textWidth(text, font, layer.h) });
  }

  function duplicate(layer: Layer, toSide: Side = layer.side) {
    add({
      ...layer,
      side: toSide,
      x: toSide === layer.side ? Math.min(900, layer.x + 30) : layer.x,
      y: toSide === layer.side ? Math.min(940, layer.y + 30) : layer.y,
    });
    if (toSide !== layer.side) setSide(toSide);
  }

  function reorder(layer: Layer, dir: 1 | -1) {
    setLayers((all) => {
      const i = all.findIndex((l) => l.id === layer.id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= all.length) return all;
      const next = [...all];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  }

  /* -------------------------------------------------------------- files */

  async function accept(files: FileList | File[] | null | undefined) {
    if (!files) return;
    const list = Array.from(files);
    for (const file of list) {
      if (!ACCEPT_TYPES.includes(file.type)) {
        setFileError(`${file.name}: use a PNG, JPG, WEBP or SVG file.`);
        continue;
      }
      if (file.size > MAX_LOGO_BYTES) {
        setFileError(`${file.name} is over 5MB — a web-sized PNG is plenty here.`);
        continue;
      }
      if (logos.length >= MAX_LOGOS) {
        setFileError(`Up to ${MAX_LOGOS} logo files per design.`);
        break;
      }
      try {
        const src = await readAsDataUrl(file);
        const ratio = await imageRatio(src);
        const logo: Logo = { id: uid(), name: file.name, file, src, ratio };
        setLogos((all) => [...all, logo]);
        setFileError(null);
        addLogo(logo);
      } catch {
        setFileError(`${file.name} could not be read as an image.`);
      }
    }
  }

  function dropLogo(id: string) {
    setLogos((all) => all.filter((l) => l.id !== id));
    setLayers((all) => all.filter((l) => l.logoId !== id));
  }

  /* ------------------------------------------------------------- export */

  function svgFor(s: Side) {
    return exportSvg({ cut, side: s, colour: garmentHex, methodSlug: method?.slug ?? "", layers, logos });
  }

  async function download(s: Side) {
    try {
      const blob = await rasterise(svgFor(s), 1600, "image/png");
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `${product.slug}-${s}.png`;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    } catch (e) {
      setStatus({ busy: false, error: e instanceof Error ? e.message : "Download failed." });
    }
  }

  async function quoteThis() {
    if (!method) return;
    setStatus({ busy: true, error: null });
    const line = {
      productSlug: product.slug,
      colourName: colour!.name,
      colourHex: garmentHex,
      quantities: { [size]: Number(units) || product.moq },
    };
    try {
      if (layers.length === 0) {
        addToEnquiry(line);
        router.push(`/quote?branding=${method.slug}`);
        return;
      }

      const used = logos.filter((lg) => layers.some((l) => l.logoId === lg.id));
      const hasBack = layers.some((l) => l.side === "back");
      const [front, back] = await Promise.all([
        rasterise(svgFor("front"), 1200, "image/jpeg", 0.88),
        hasBack ? rasterise(svgFor("back"), 1200, "image/jpeg", 0.88) : Promise.resolve(null),
      ]);

      const meta = {
        productSlug: product.slug,
        productName: product.name,
        garment: cut,
        colourName: colour!.name,
        colourHex: garmentHex,
        customColour: Boolean(custom),
        methodSlug: method.slug,
        layers: layers.map((l) => {
          const m = measure(l, cut);
          const fileIndex = l.logoId ? used.findIndex((lg) => lg.id === l.logoId) : -1;
          return {
            side: l.side,
            kind: l.kind,
            x: round(l.x),
            y: round(l.y),
            w: round(l.w),
            h: round(l.h),
            rotation: round(l.rotation),
            ...m,
            ...(l.kind === "image"
              ? { fileIndex, fileName: used[fileIndex]?.name.slice(0, 200) }
              : { text: l.text?.slice(0, 200), font: FONTS[l.font ?? "block"].label, colour: l.colour }),
          };
        }),
      };

      const form = new FormData();
      form.append("front", front, "front.jpg");
      if (back) form.append("back", back, "back.jpg");
      for (const lg of used) form.append("logos", lg.file, lg.name);
      form.append("meta", JSON.stringify(meta));

      const response = await fetch("/api/designs", { method: "POST", body: form });
      const body = (await response.json().catch(() => null)) as
        | { success: boolean; message?: string; data?: { token: string; frontUrl: string; backUrl?: string | null } }
        | null;
      if (!response.ok || !body?.success || !body.data) {
        throw new Error(body?.message ?? `Upload failed (${response.status}).`);
      }

      addToEnquiry({ ...line, design: body.data });
      router.push(`/quote?branding=${method.slug}`);
    } catch (e) {
      setStatus({
        busy: false,
        error: e instanceof Error ? e.message : "Something went wrong saving your design.",
      });
    }
  }

  /* --------------------------------------------------------------- view */

  const m = selected ? measure(selected, cut) : null;
  const sideCount = (s: Side) => layers.filter((l) => l.side === s).length;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:gap-10">
      {/* ---- Canvas -------------------------------------------------- */}
      <div className="lg:sticky lg:top-24 lg:self-start">
        <div className="relative overflow-hidden rounded-3xl border border-line shadow-sm">
          <div className="relative mx-auto aspect-square w-full">
            <DesignEditor
              cut={cut}
              side={side}
              colour={garmentHex}
              methodSlug={method?.slug ?? ""}
              layers={layers}
              logos={logos}
              selectedId={selected?.id ?? null}
              onSelect={setSelectedId}
              onChange={patch}
              onRemove={remove}
              showGuide={sideLayers.length === 0 || Boolean(selected)}
              label={`${side === "front" ? "Front" : "Back"} of the ${product.name}. Drag artwork to move it; use the corner handles to resize and the top handle to rotate.`}
            />

            {/* Front / back switch, over the canvas */}
            <div className="absolute top-3 left-3 flex gap-1 rounded-full border border-black/10 bg-white/85 p-1 shadow-sm backdrop-blur">
              {(["front", "back"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setSide(s);
                    setSelectedId(null);
                  }}
                  aria-pressed={side === s}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-[0.75rem] font-semibold capitalize transition-colors",
                    side === s ? "bg-neutral-900 text-white" : "text-neutral-600 hover:text-neutral-900",
                  )}
                >
                  {s}
                  {sideCount(s) > 0 && (
                    <span className="ml-1.5 rounded-full bg-current/15 px-1.5 text-[0.625rem] tabular-nums">
                      {sideCount(s)}
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* The other side, small, so both are always in view */}
            <button
              type="button"
              onClick={() => {
                setSide(side === "front" ? "back" : "front");
                setSelectedId(null);
              }}
              className="absolute right-3 bottom-3 size-24 overflow-hidden rounded-2xl border border-black/10 bg-[#ece9e4] shadow-md transition-transform hover:scale-105 sm:size-28"
              aria-label={`Show the ${side === "front" ? "back" : "front"}`}
            >
              <TeeThumb
                cut={cut}
                side={side === "front" ? "back" : "front"}
                colour={garmentHex}
                methodSlug={method?.slug ?? ""}
                layers={layers}
                logos={logos}
              />
              <span className="absolute inset-x-0 bottom-0 bg-black/55 py-0.5 text-center text-[0.625rem] font-semibold tracking-wider text-white uppercase">
                {side === "front" ? "Back" : "Front"}
              </span>
            </button>

            {sideLayers.length === 0 && (
              <p className="pointer-events-none absolute inset-x-0 bottom-4 mx-auto w-fit max-w-[60%] rounded-full bg-black/60 px-3 py-1 text-center text-[0.6875rem] text-white">
                Add a logo or text — then drag it into place
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-line bg-surface-raised px-5 py-3 font-mono text-[0.6875rem] tracking-wider text-muted uppercase">
            <span>
              {colour.name} · {size} · {method?.name}
            </span>
            {m ? (
              <span className="text-foreground">
                {m.widthCm} × {m.heightCm} cm · {Math.max(0, m.belowCollarCm)} cm below collar
              </span>
            ) : (
              <span>{side} · {sideLayers.length} item{sideLayers.length === 1 ? "" : "s"}</span>
            )}
          </div>
        </div>

        <p className="mt-3 flex items-start gap-2 text-[0.75rem] leading-relaxed text-muted">
          <Info className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} />
          <span>
            A design guide drawn to an adult L — sizes in cm are estimates, and
            our team sends a production proof before anything is made. {caveat}
          </span>
        </p>

        <div className="mt-3 flex flex-wrap gap-2">
          <button type="button" onClick={() => download("front")} className={ghostBtn}>
            <Download className="size-3.5" strokeWidth={2} /> Front PNG
          </button>
          <button type="button" onClick={() => download("back")} className={ghostBtn}>
            <Download className="size-3.5" strokeWidth={2} /> Back PNG
          </button>
          <span className="ml-auto hidden items-center gap-1.5 text-[0.6875rem] text-muted sm:flex">
            <MousePointer2 className="size-3" strokeWidth={2} />
            Arrow keys nudge · Shift = bigger steps · Delete removes
          </span>
        </div>
      </div>

      {/* ---- Controls ------------------------------------------------ */}
      <div className="space-y-7">
        <Step n={1} title="Style and fabric">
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
                    <span className="block truncate text-[0.8125rem] font-semibold">{p.name}</span>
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

        <Step n={2} title="Garment colour" aside={colour.name}>
          <div className="flex flex-wrap items-center gap-2">
            {product.colours.map((c) => {
              const on = !custom && c.name === colour.name;
              return (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setColourChoice({ kind: "catalogue", name: c.name })}
                  aria-pressed={on}
                  aria-label={c.name}
                  title={c.name}
                  className={cn(
                    "size-9 rounded-full border-2 transition-all duration-200",
                    on ? "border-accent ring-2 ring-accent/30" : "border-line-strong hover:border-foreground/40",
                  )}
                  style={{ backgroundColor: c.hex }}
                />
              );
            })}
            <label
              title="Pick any colour"
              className={cn(
                "relative flex h-9 cursor-pointer items-center gap-2 rounded-full border-2 pr-3 pl-1 text-[0.75rem] font-medium transition-all",
                custom ? "border-accent ring-2 ring-accent/30" : "border-line-strong hover:border-foreground/40",
              )}
            >
              <span
                className="grid size-6 place-items-center rounded-full"
                style={{
                  background: custom ?? "conic-gradient(#ef4444,#f59e0b,#22c55e,#06b6d4,#3b82f6,#a855f7,#ef4444)",
                }}
              >
                {!custom && <Palette className="size-3.5 text-white drop-shadow" strokeWidth={2.4} />}
              </span>
              {custom ? custom.toUpperCase() : "Custom"}
              <input
                type="color"
                value={custom ?? garmentHex}
                onChange={(e) => setColourChoice({ kind: "custom", hex: e.target.value })}
                className="absolute inset-0 cursor-pointer opacity-0"
                aria-label="Custom garment colour"
              />
            </label>
          </div>
          {custom && (
            <p className="mt-2 text-[0.75rem] text-muted">
              Custom shades are dyed to order — we&apos;ll match the nearest
              fabric and confirm lead time and MOQ with the quote.
            </p>
          )}
        </Step>

        <Step n={3} title={`Artwork on the ${side}`} aside={`${sideLayers.length} on ${side}`}>
          <input
            id={`${ids}-file`}
            type="file"
            accept={ACCEPT}
            multiple
            className="sr-only"
            onChange={(e) => {
              void accept(e.target.files);
              e.target.value = "";
            }}
          />
          <div className="grid gap-2 sm:grid-cols-2">
            <label
              htmlFor={`${ids}-file`}
              onDragOver={(e) => {
                e.preventDefault();
                setDropping(true);
              }}
              onDragLeave={() => setDropping(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDropping(false);
                void accept(e.dataTransfer.files);
              }}
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed px-3 py-5 text-center transition-colors",
                dropping ? "border-accent bg-accent/[0.07]" : "border-line-strong bg-surface-raised hover:border-accent",
              )}
            >
              <ImageUp className="size-5 text-accent-text" strokeWidth={1.8} />
              <span className="text-[0.8125rem] font-medium">Add a logo</span>
              <span className="text-[0.6875rem] text-muted">PNG, JPG, WEBP, SVG · 5MB</span>
            </label>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                addText();
              }}
              className="flex flex-col gap-2 rounded-xl border border-line bg-surface-raised p-3"
            >
              <label htmlFor={`${ids}-text`} className="flex items-center gap-1.5 text-[0.8125rem] font-medium">
                <Type className="size-4 text-accent-text" strokeWidth={1.9} /> Add text
              </label>
              <div className="flex gap-2">
                <input
                  id={`${ids}-text`}
                  value={draftText}
                  maxLength={60}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder={side === "front" ? "TEAM 2027" : "NAME · 10"}
                  className="h-9 min-w-0 flex-1 rounded-lg border border-line-strong bg-surface px-2.5 text-[0.8125rem] focus:ring-2 focus:ring-accent/25 focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!draftText.trim()}
                  className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-accent-foreground disabled:opacity-40"
                  aria-label="Add text"
                >
                  <Plus className="size-4" strokeWidth={2.4} />
                </button>
              </div>
            </form>
          </div>

          {fileError && (
            <p role="alert" className="mt-2 text-[0.75rem] text-red-600 dark:text-red-400">
              {fileError}
            </p>
          )}

          {logos.length > 0 && (
            <div className="mt-3">
              <p className="mb-1.5 text-[0.6875rem] font-medium tracking-wider text-muted uppercase">
                Your files — tap to place on the {side}
              </p>
              <div className="flex flex-wrap gap-2">
                {logos.map((lg) => (
                  <span key={lg.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => addLogo(lg)}
                      title={`Add ${lg.name} to the ${side}`}
                      className="grid size-14 place-items-center rounded-lg border border-line bg-[repeating-conic-gradient(var(--color-line)_0_25%,transparent_0_50%)] bg-[length:12px_12px] p-1.5 transition-colors hover:border-accent"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- local data URL */}
                      <img src={lg.src} alt={lg.name} className="max-h-full max-w-full" />
                    </button>
                    <button
                      type="button"
                      onClick={() => dropLogo(lg.id)}
                      aria-label={`Remove ${lg.name}`}
                      className="absolute -top-1.5 -right-1.5 hidden size-5 place-items-center rounded-full bg-neutral-900 text-white group-hover:grid"
                    >
                      <Trash2 className="size-3" strokeWidth={2.2} />
                    </button>
                  </span>
                ))}
              </div>
            </div>
          )}

          {sideLayers.length > 0 && (
            <ul className="mt-3 divide-y divide-line rounded-xl border border-line">
              {[...sideLayers].reverse().map((l) => {
                const lm = measure(l, cut);
                const logo = logos.find((x) => x.id === l.logoId);
                return (
                  <li key={l.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(l.id)}
                      className={cn(
                        "flex w-full items-center gap-3 px-3 py-2 text-left text-[0.8125rem] transition-colors",
                        selected?.id === l.id ? "bg-accent/[0.08]" : "hover:bg-foreground/[0.03]",
                      )}
                    >
                      <span className="grid size-8 shrink-0 place-items-center rounded-md border border-line bg-surface p-1">
                        {l.kind === "image" && logo ? (
                          // eslint-disable-next-line @next/next/no-img-element -- local data URL
                          <img src={logo.src} alt="" className="max-h-full max-w-full" />
                        ) : (
                          <Type className="size-4" style={{ color: l.colour }} strokeWidth={2.2} />
                        )}
                      </span>
                      <span className="min-w-0 flex-1 truncate">
                        {l.kind === "image" ? logo?.name : `“${l.text}”`}
                      </span>
                      <span className="shrink-0 font-mono text-[0.6875rem] text-muted tabular-nums">
                        {lm.widthCm}×{lm.heightCm} cm
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}

          <p className="mt-2 flex items-start gap-1.5 text-[0.75rem] text-muted">
            <Lock className="mt-0.5 size-3 shrink-0" strokeWidth={2} />
            Your files stay in this browser until you request a quote.
          </p>
        </Step>

        {selected && m && (
          <section
            aria-label="Selected artwork"
            className="rounded-2xl border border-accent/40 bg-accent/[0.04] p-4"
          >
            <div className="mb-3 flex items-center gap-2">
              <h3 className="text-[0.875rem] font-semibold">
                {selected.kind === "image" ? "Logo" : "Text"} on the {selected.side}
              </h3>
              <div className="ml-auto flex gap-1">
                <IconBtn label="Centre horizontally" onClick={() => patch(selected.id, { x: 500 })}>
                  <AlignHorizontalJustifyCenter className="size-4" />
                </IconBtn>
                <IconBtn label="Duplicate" onClick={() => duplicate(selected)}>
                  <Copy className="size-4" />
                </IconBtn>
                <IconBtn label="Remove" danger onClick={() => remove(selected.id)}>
                  <Trash2 className="size-4" />
                </IconBtn>
              </div>
            </div>

            {selected.kind === "text" && (
              <div className="mb-3 space-y-2">
                <div className="flex gap-2">
                  <input
                    value={selected.text ?? ""}
                    maxLength={60}
                    onChange={(e) => editText(selected, { text: e.target.value })}
                    aria-label="Text"
                    className="h-9 min-w-0 flex-1 rounded-lg border border-line-strong bg-surface px-2.5 text-[0.8125rem] focus:ring-2 focus:ring-accent/25 focus:outline-none"
                  />
                  <label className="relative grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-line-strong" title="Text colour">
                    <span className="size-5 rounded-full border border-black/15" style={{ background: selected.colour }} />
                    <input
                      type="color"
                      value={selected.colour ?? "#111111"}
                      onChange={(e) => patch(selected.id, { colour: e.target.value })}
                      className="absolute inset-0 cursor-pointer opacity-0"
                      aria-label="Text colour"
                    />
                  </label>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {FONT_IDS.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => editText(selected, { font: f })}
                      aria-pressed={selected.font === f}
                      className={cn(
                        "rounded-md border px-2.5 py-1 text-[0.8125rem] transition-colors",
                        selected.font === f
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-line bg-surface-raised hover:border-line-strong",
                      )}
                      style={{ fontFamily: FONTS[f].stack, fontWeight: FONTS[f].weight }}
                    >
                      {FONTS[f].label}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-3 flex flex-wrap gap-1.5">
              {presets(cut, selected.side).map((p) => (
                <Chip key={p.id} on={false} onClick={() => applyPreset(selected, p.id)}>
                  {p.label}
                </Chip>
              ))}
            </div>

            <Slider
              label="Width"
              value={selected.w}
              min={24}
              max={Math.round((area.x2 - area.x1) * 1.1)}
              display={`${m.widthCm} cm`}
              onChange={(v) => setWidth(selected, v)}
            />
            <Slider
              label="Rotate"
              value={selected.rotation}
              min={-180}
              max={180}
              display={`${Math.round(selected.rotation)}°`}
              onChange={(v) => patch(selected.id, { rotation: v })}
            />

            <div className="mt-3 flex flex-wrap items-center gap-2 text-[0.75rem] text-muted">
              <span className="font-mono tabular-nums">
                {m.widthCm} × {m.heightCm} cm · top {m.belowCollarCm} cm below collar ·{" "}
                {Math.abs(m.offsetXCm) < 0.5
                  ? "centred"
                  : `${Math.abs(m.offsetXCm)} cm ${m.offsetXCm < 0 ? "left" : "right"} of centre`}
              </span>
              <span className="ml-auto flex gap-1">
                <button type="button" className={ghostBtn} onClick={() => reorder(selected, -1)}>
                  Send back
                </button>
                <button type="button" className={ghostBtn} onClick={() => reorder(selected, 1)}>
                  Bring forward
                </button>
                <button
                  type="button"
                  className={ghostBtn}
                  onClick={() => duplicate(selected, selected.side === "front" ? "back" : "front")}
                >
                  Copy to {selected.side === "front" ? "back" : "front"}
                </button>
              </span>
            </div>
          </section>
        )}

        <Step n={4} title="Size">
          <div className="flex flex-wrap gap-2">
            {product.sizes.map((s) => (
              <Chip key={s} on={s === size} onClick={() => setSizeLabel(s)} className="min-w-12 justify-center">
                {s}
              </Chip>
            ))}
          </div>
        </Step>

        <Step n={5} title="Branding method">
          <div className="flex flex-wrap gap-2">
            {methods.map((mm) => (
              <Chip key={mm.slug} on={mm.slug === method?.slug} onClick={() => setMethodSlug(mm.slug)}>
                {mm.name}
              </Chip>
            ))}
          </div>
        </Step>

        <div className="rounded-2xl border border-line bg-surface-raised p-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="min-w-32 flex-1">
              <label htmlFor={`${ids}-qty`} className="block text-[0.75rem] font-medium">
                Quantity
              </label>
              <input
                id={`${ids}-qty`}
                type="number"
                inputMode="numeric"
                min={1}
                placeholder={String(product.moq)}
                value={units}
                onChange={(e) => setUnits(e.target.value === "" ? "" : Number(e.target.value))}
                className="mt-1.5 h-11 w-full rounded-xl border border-line-strong bg-surface px-3.5 text-[0.9375rem] placeholder:text-muted/60 focus:ring-2 focus:ring-accent/25 focus:outline-none"
              />
            </div>
            <Button type="button" size="lg" onClick={quoteThis} disabled={status.busy} className="flex-1">
              {status.busy ? (
                <>
                  <Loader2 className="size-4 animate-spin" strokeWidth={2.2} /> Saving your design…
                </>
              ) : (
                <>
                  {layers.length ? "Quote this design" : "Quote this garment"}
                  <ArrowRight className="size-4" strokeWidth={2.2} />
                </>
              )}
            </Button>
          </div>
          {status.error && (
            <p role="alert" className="mt-2 text-[0.75rem] text-red-600 dark:text-red-400">
              {status.error}
            </p>
          )}
          <p className="mt-2.5 text-[0.75rem] leading-relaxed text-muted">
            {layers.length
              ? `Saves the front${layers.some((l) => l.side === "back") ? " and back" : ""} mockup, your logo files and the exact placement, and sends them with your enquiry — our team sees it all with the quote.`
              : `Adds ${product.name} in ${colour.name} (${size}) to your enquiry.`}{" "}
            MOQ is {product.moq}.
          </p>
          {layers.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setLayers([]);
                setSelectedId(null);
              }}
              className="mt-2 flex items-center gap-1 text-[0.75rem] text-muted transition-colors hover:text-foreground"
            >
              <RotateCcw className="size-3" strokeWidth={2} /> Start again
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------- helpers */

const ghostBtn =
  "inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-raised px-2.5 py-1.5 text-[0.75rem] font-medium text-muted transition-colors hover:border-line-strong hover:text-foreground";

function round(v: number) {
  return Math.round(v * 10) / 10;
}

function readAsDataUrl(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

async function imageRatio(src: string) {
  const img = new Image();
  img.src = src;
  await img.decode();
  const w = img.naturalWidth || 1;
  const h = img.naturalHeight || 1;
  return w / h;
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
        <span className="font-mono text-[0.6875rem] text-muted">{String(n).padStart(2, "0")}</span>
        <h3 className="text-[0.9375rem] font-semibold">{title}</h3>
        {aside && <span className="ml-auto text-[0.75rem] text-muted">{aside}</span>}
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

function IconBtn({
  label,
  danger,
  onClick,
  children,
}: {
  label: string;
  danger?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={cn(
        "grid size-8 place-items-center rounded-lg border border-line bg-surface text-muted transition-colors",
        danger ? "hover:border-red-500/50 hover:text-red-500" : "hover:border-line-strong hover:text-foreground",
      )}
    >
      {children}
    </button>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  display,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  display: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="mt-2 flex items-center gap-3">
      <span className="w-14 shrink-0 text-[0.75rem] text-muted">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        step={1}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="h-1.5 flex-1 cursor-pointer appearance-none rounded-full bg-line-strong accent-[var(--accent)]"
      />
      <span className="w-16 shrink-0 text-right font-mono text-[0.75rem] tabular-nums">{display}</span>
    </label>
  );
}
