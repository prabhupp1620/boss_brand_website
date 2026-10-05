"use client";

import { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, PackageCheck } from "lucide-react";
import type { Collection } from "@/types";
import { formatNumber } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SlideBackdrop } from "./slide-backdrop";

const INTERVAL = 2000;

/* Only collections with a transparent cutout can appear — the banner puts the
   product straight on the hero with no plate behind it. */
type Slide = Collection & { cutout: string };

function slidesFrom(collections: Collection[]): Slide[] {
  return collections.filter((c): c is Slide => typeof c.cutout === "string");
}

/**
 * The banner carousel.
 *
 * Both columns are driven by one index: the copy on the left and the product
 * on the right change together, so each slide is one complete pitch rather
 * than a headline with a slideshow bolted beside it.
 *
 * Structure follows the reference banner — small label, product title over two
 * lines, a sentence of description, two buttons, and a caption beside the
 * image. The caption there is a trust badge ("Trusted by 250+ Brands"); here it
 * carries the collection's real MOQ and SKU count instead, because a client
 * count we cannot substantiate is exactly what the stats strip already renders
 * as [XXXX]+ placeholders.
 *
 * Advances every 2s, as specified. Note the trade-off: a slide carries a
 * title, a sentence and two CTAs, which is more than most people finish
 * reading in two seconds. Hover and keyboard focus both pause it, and the dots
 * let anyone hold a slide, so the content stays reachable — but if the CTAs
 * turn out to be under-clicked, this interval is the first thing to raise.
 *
 * The entrance animations are shortened to match: at a 2s cadence a 1.1s fade
 * leaves the frame mid-transition more than half the time.
 */
export function HeroCarousel({ collections }: { collections: Collection[] }) {
  const SLIDES = slidesFrom(collections);
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);

  const goTo = useCallback((from: number, to: number) => {
    const target = ((to % SLIDES.length) + SLIDES.length) % SLIDES.length;
    if (target === from) return;
    setPrev(from);
    setIndex(target);
  }, []);

  useEffect(() => {
    /* Auto-advance is decorative motion, and it also moves a link out from
       under the pointer — both reasons to stop when the OS asks. */
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (paused) return;
    const id = setTimeout(() => goTo(index, index + 1), INTERVAL);
    return () => clearTimeout(id);
  }, [index, paused, goTo]);

  /* Every slide needs a transparent cut-out, and a collection may not have
     one yet. Render nothing rather than crash on SLIDES[index] — the hero
     copy and CTAs below this carousel still stand on their own. */
  const active = SLIDES[index];
  if (!active) return null;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="Featured collections"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[1.02fr_1fr] lg:gap-16">
        {/* ---- Left: the slide's own pitch ------------------------- */}
        <div
          /* Keyed on the slug so the whole block re-mounts and replays its
             entrance on every slide. */
          key={`copy-${active.slug}`}
          className="animate-[fade-up_0.55s_var(--ease-out-expo)]"
        >
          <span className="inline-flex items-center gap-2.5 rounded-sm border border-white/15 bg-white/[0.06] py-1.5 pr-4 pl-1.5 text-[0.8125rem] text-white/80 backdrop-blur">
            <span className="rounded-sm bg-gold-500 px-2.5 py-0.5 text-[0.6875rem] font-semibold tracking-wide text-accent-foreground">
              B2B
            </span>
            Bulk pricing, custom branding, PAN India delivery
          </span>

          {/* One h1 for the page; its text rotates with the carousel. The
              server renders slide 1, so crawlers still get a real heading. */}
          <h1 className="mt-7 text-display-lg text-balance">{active.name}</h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            {active.tagline}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/quote" size="lg" variant="hero">
              Get a quote
              <ArrowRight className="size-4" strokeWidth={2.2} />
            </ButtonLink>
            <ButtonLink
              href={`/collections/${active.slug}`}
              size="lg"
              variant="ghost"
              className="border border-white/20 text-white/85 hover:bg-white/[0.08] hover:text-white"
            >
              View details
              <ArrowUpRight className="size-4" strokeWidth={2.2} />
            </ButtonLink>
          </div>
        </div>

        {/* ---- Right: the product ---------------------------------- */}
        <div className="relative">
          <div className="relative aspect-[4/3.2] w-full">
            {/* Accent glow, re-keyed per slide so the colour swells on change. */}
            <div
              key={`glow-${active.slug}`}
              aria-hidden
              className="pointer-events-none absolute inset-0 animate-[glow-in_1.6s_var(--ease-out-expo)]"
              style={{
                background:
                  "radial-gradient(46% 42% at 50% 52%, var(--accent) 0%, transparent 70%)",
                opacity: 0.24,
                filter: "blur(40px)",
              }}
            />

            {/* Abstract backdrop, one shape per category, behind the glow. */}
            <SlideBackdrop
              key={`bg-${active.slug}`}
              index={index}
              className="animate-[glow-in_1.2s_var(--ease-out-expo)]"
            />

            {SLIDES.map((c, i) => {
              const on = i === index;
              const leaving = i === prev && !on;
              return (
                <div
                  key={c.slug}
                  aria-hidden={!on}
                  onAnimationEnd={() => {
                    if (leaving) setPrev(null);
                  }}
                  className={cn(
                    "absolute inset-0",
                    on &&
                      "z-10 animate-[product-in_0.7s_var(--ease-out-expo)_both]",
                    leaving &&
                      "z-0 animate-[product-out_0.55s_var(--ease-out-expo)_both]",
                    !on && !leaving && "opacity-0",
                  )}
                >
                  <span className="relative block size-full animate-[hold-drift_14s_ease-in-out_infinite]">
                    <Image
                      src={c.cutout}
                      alt={c.name}
                      fill
                      sizes="(min-width: 1024px) 46vw, 92vw"
                      priority={i === 0}
                      className="object-contain drop-shadow-[0_28px_46px_rgb(0_0_0/0.45)]"
                    />
                  </span>
                </div>
              );
            })}
          </div>

          {/* Caption beside the image. The reference puts a trust badge here;
              this carries the collection's actual order terms. */}
          <p
            key={`meta-${active.slug}`}
            className="relative z-10 mt-2 flex animate-[fade-up_0.55s_var(--ease-out-expo)] items-center justify-center gap-2 font-mono text-[0.75rem] tracking-wide text-white/70"
          >
            <PackageCheck className="size-4 shrink-0 text-accent-text" strokeWidth={1.9} />
            MOQ {formatNumber(active.moq)} · {active.skuCount} SKUs
          </p>
        </div>
      </div>

      {/* ---- Slide controls ---------------------------------------- */}
      <div className="mt-10 flex items-center gap-2 lg:mt-12">
        {SLIDES.map((c, i) => (
          <button
            key={c.slug}
            type="button"
            onClick={() => goTo(index, i)}
            aria-label={c.name}
            aria-current={i === index}
            className="group/dot h-6 flex-1 py-2.5"
          >
            <span className="block h-0.5 overflow-hidden rounded-full bg-white/20">
              <span
                className={cn(
                  "block h-full rounded-full transition-all duration-700 ease-[var(--ease-out-expo)]",
                  i === index
                    ? "w-full bg-accent"
                    : "w-0 bg-white/40 group-hover/dot:w-full",
                )}
              />
            </span>
          </button>
        ))}
        <span className="tabular ml-2 shrink-0 font-mono text-[0.6875rem] text-muted">
          {String(index + 1).padStart(2, "0")} / {SLIDES.length}
        </span>
      </div>
    </div>
  );
}
