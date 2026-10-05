"use client";

import { useCallback, useRef, useState } from "react";
import { GripVertical, Info } from "lucide-react";
import type { GarmentType } from "@/types";
import { cn } from "@/lib/utils";
import { BRAND_FILL, Garment } from "@/components/product/garment";

const GARMENTS: { type: GarmentType; label: string; colour: string }[] = [
  { type: "polo", label: "Polo", colour: BRAND_FILL },
  { type: "round-neck", label: "Round Neck", colour: "#17191d" },
  { type: "hoodie", label: "Hoodie", colour: BRAND_FILL },
  { type: "cap", label: "Cap", colour: BRAND_FILL },
  { type: "tote", label: "Tote", colour: "#ded3bd" },
];

/**
 * Blank → branded comparison slider (spec §14).
 *
 * Both halves are the same vector garment; the right half adds a chest mark, a
 * sleeve tag and a neck label. Using the illustration rather than a doctored
 * photograph keeps this honest — it demonstrates where branding lands without
 * presenting a fabricated product shot as real.
 *
 * Drag, click anywhere on the track, or focus the handle and use arrow keys.
 */
export function BeforeAfter() {
  const [split, setSplit] = useState(52);
  const [garment, setGarment] = useState(0);
  const frame = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  const setFromClientX = useCallback((clientX: number) => {
    const el = frame.current;
    if (!el) return;
    const { left, width } = el.getBoundingClientRect();
    const pct = ((clientX - left) / width) * 100;
    setSplit(Math.min(96, Math.max(4, pct)));
  }, []);

  const active = GARMENTS[garment];

  return (
    <div>
      {/* Garment selector */}
      <div className="mb-4 flex flex-wrap gap-2">
        {GARMENTS.map((g, i) => (
          <button
            key={g.type}
            type="button"
            onClick={() => setGarment(i)}
            aria-pressed={garment === i}
            className={cn(
              "rounded-sm border px-3 py-1.5 text-[0.8125rem] font-medium transition-all duration-200",
              garment === i
                ? "border-accent bg-accent text-accent-foreground"
                : "border-line text-muted hover:border-line-strong hover:text-foreground",
            )}
          >
            {g.label}
          </button>
        ))}
      </div>

      <div
        ref={frame}
        className="relative aspect-[16/10] w-full cursor-ew-resize overflow-hidden rounded-lg border border-line bg-surface select-none"
        onPointerDown={(e) => {
          dragging.current = true;
          e.currentTarget.setPointerCapture(e.pointerId);
          setFromClientX(e.clientX);
        }}
        onPointerMove={(e) => dragging.current && setFromClientX(e.clientX)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
      >
        <div aria-hidden className="absolute inset-0 bg-grid opacity-60" />

        {/* ---- BEFORE: the blank ---------------------------------- */}
        <div className="absolute inset-0 flex items-center justify-center p-10">
          <Garment type={active.type} colour={active.colour} />
        </div>
        <span className="absolute top-3 left-3 rounded-sm bg-background/85 px-2.5 py-1 font-mono text-[0.625rem] tracking-wider text-muted uppercase backdrop-blur">
          Blank
        </span>

        {/* ---- AFTER: the same garment, branded ------------------- */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 0 0 ${split}%)` }}
        >
          <div className="absolute inset-0 bg-surface-raised" />
          <div aria-hidden className="absolute inset-0 bg-grid opacity-60" />
          <div className="absolute inset-0 flex items-center justify-center p-10">
            <div className="relative size-full">
              <Garment type={active.type} colour={active.colour} />

              {/* Branding marks, positioned as a real mockup would place them */}
              <span
                aria-hidden
                className="absolute top-[42%] left-[57%] flex items-center gap-1 rounded-[2px] bg-gold-500 px-1.5 py-0.5 font-display text-[0.5rem] font-extrabold tracking-tight text-accent-foreground"
              >
                BOSS
              </span>
              <span
                aria-hidden
                className="absolute top-[58%] left-[27%] h-1.5 w-5 rounded-[1px] bg-gold-500/85"
              />
              <span
                aria-hidden
                className="absolute top-[30%] left-[47%] h-1 w-3 rounded-[1px] bg-gold-400/70"
              />
            </div>
          </div>
          <span className="absolute top-3 right-3 rounded-sm bg-gold-500 px-2.5 py-1 font-mono text-[0.625rem] tracking-wider text-accent-foreground uppercase">
            Branded
          </span>
        </div>

        {/* ---- Handle -------------------------------------------- */}
        <div
          className="absolute inset-y-0 z-10 w-0.5 bg-gold-500"
          style={{ left: `${split}%` }}
        >
          <button
            type="button"
            role="slider"
            aria-label="Reveal branded version"
            aria-valuemin={4}
            aria-valuemax={96}
            aria-valuenow={Math.round(split)}
            aria-valuetext={`${Math.round(split)}% branded`}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft") setSplit((v) => Math.max(4, v - 4));
              if (e.key === "ArrowRight") setSplit((v) => Math.min(96, v + 4));
            }}
            className="absolute top-1/2 left-1/2 grid size-10 -translate-x-1/2 -translate-y-1/2 cursor-ew-resize place-items-center rounded-full bg-gold-500 text-accent-foreground shadow-lg"
          >
            <GripVertical className="size-4" strokeWidth={2.2} />
          </button>
        </div>
      </div>

      <p className="mt-3 flex items-start gap-2 text-[0.75rem] leading-relaxed text-muted">
        <Info className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.9} />
        Illustration showing typical branding placement. Your artwork is
        mocked up on the actual product for approval before production.
      </p>
    </div>
  );
}
