"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import {
  ArrowRight,
  ArrowUpRight,
  Clapperboard,
  PackageCheck,
} from "lucide-react";
import type { Collection } from "@/types";
import { formatNumber } from "@/lib/utils";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SlideBackdrop } from "./slide-backdrop";
import { HeroVideoSlide } from "./hero-video-slide";

const INTERVAL = 2000;

/* The film gets its own dwell.
   A collection slide is a product shot and a line of copy — two seconds is
   already brisk but it reads. A showreel in two seconds is nothing: the
   viewer sees a frame and a half and the slide is gone, which makes the
   whole panel look like a glitch rather than a film. Eight seconds is
   enough to register that it IS moving footage and to reach for the
   controls if it is worth watching. */
const FILM_INTERVAL = 8000;

/* How far a pointer must travel before the gesture counts as a swipe rather
   than a mis-aimed click on a CTA. 60px is roughly a thumb's width of
   intent; below it the slide springs back and the click goes through. */
const SWIPE_PX = 60;
/* The drag is damped past this, so the frame never flies off its column. */
const DRAG_MAX = 140;

/* Only collections with a transparent cutout can appear — the banner puts the
   product straight on the hero with no plate behind it. */
type Collectionslide = Collection & { cutout: string; kind: "product" };

/** The film that leads the carousel. Shaped to carry the same copy slots. */
export interface HeroVideo {
  src: string;
  poster: string | null;
  title: string;
  tagline: string;
  label: string | null;
  href: string;
}

type VideoSlide = HeroVideo & { kind: "video"; slug: string };
type Slide = Collectionslide | VideoSlide;

function slidesFrom(
  collections: Collection[],
  video: HeroVideo | null,
): Slide[] {
  const products = collections
    .filter((c): c is Collection & { cutout: string } =>
      typeof c.cutout === "string",
    )
    .map((c): Collectionslide => ({ ...c, kind: "product" }));

  /* The film leads, so the banner opens on motion rather than on a static
     cut-out — and so the slug-keyed re-mount animations below still have a
     unique key for it. */
  return video
    ? [{ ...video, kind: "video", slug: "__film" } as VideoSlide, ...products]
    : products;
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
export function HeroCarousel({
  collections,
  video = null,
}: {
  collections: Collection[];
  /** Leads the carousel when present; omit it and nothing changes. */
  video?: HeroVideo | null;
}) {
  const SLIDES = slidesFrom(collections, video);
  const count = SLIDES.length;
  const [index, setIndex] = useState(0);
  const [prev, setPrev] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  /* True while the banner film is actually playing. The carousel holds on
     the film until it ends (onEnded moves on) or is paused, so nobody has a
     film they are watching rotated out from under them. */
  const [filmPlaying, setFilmPlaying] = useState(false);
  /* Live horizontal offset while a drag is in progress, in px. */
  const [dragX, setDragX] = useState(0);
  const [dragging, setDragging] = useState(false);
  /* Where the pointer went down. A ref, not state: it is read inside move
     handlers and must never schedule a render of its own. */
  const start = useRef<number | null>(null);

  /* Read before the effect below, which depends on it. SLIDES is rebuilt
     each render but this is a number, so the effect is not re-armed on
     every render the way depending on the array would. */
  const dwell = SLIDES[index]?.kind === "video" ? FILM_INTERVAL : INTERVAL;
  const holdForFilm = SLIDES[index]?.kind === "video" && filmPlaying;

  const goTo = useCallback(
    (from: number, to: number) => {
      if (count === 0) return;
      const target = ((to % count) + count) % count;
      if (target === from) return;
      setPrev(from);
      setIndex(target);
    },
    /* `count` rather than the SLIDES array: the array is rebuilt every
       render, so depending on it would rebuild this callback every render
       too — and the effect below depends on it. */
    [count],
  );

  useEffect(() => {
    /* Auto-advance is decorative motion, and it also moves a link out from
       under the pointer — both reasons to stop when the OS asks. */
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (paused || holdForFilm) return;
    const id = setTimeout(() => goTo(index, index + 1), dwell);
    return () => clearTimeout(id);
  }, [index, paused, holdForFilm, goTo, dwell]);

  function onPointerDown(e: React.PointerEvent) {
    /* Ignore a secondary button, and anything that began on a control —
       the video slide's play/pause stops propagation for exactly this. */
    if (e.button !== 0) return;
    start.current = e.clientX;
    setDragging(true);
    setPaused(true);
  }

  function onPointerMove(e: React.PointerEvent) {
    if (start.current === null) return;
    const raw = e.clientX - start.current;
    /* Damped rather than clamped: the frame keeps responding past the
       limit, it just stops keeping up, which is what tells a thumb it has
       reached the end of the gesture. */
    setDragX(Math.sign(raw) * DRAG_MAX * Math.tanh(Math.abs(raw) / DRAG_MAX));
  }

  function endDrag() {
    const travelled = start.current === null ? 0 : dragX;
    start.current = null;
    setDragging(false);
    setDragX(0);
    setPaused(false);
    if (Math.abs(travelled) < SWIPE_PX) return;
    // Dragging left (negative) moves forward, like a filmstrip.
    goTo(index, index + (travelled < 0 ? 1 : -1));
  }

  /* Every slide needs a transparent cut-out, and a collection may not have
     one yet. Render nothing rather than crash on SLIDES[index] — the hero
     copy and CTAs below this carousel still stand on their own. */
  const active = SLIDES[index];
  if (!active) return null;

  /* 0 at rest, 1 at the point the drag would commit. Fed to the film's rim
     so the frame lights up as the gesture passes the threshold. */
  const dragGlow = dragging ? Math.min(1, Math.abs(dragX) / SWIPE_PX) : 0;

  return (
    <div
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      /* Keyboard focus only. A mouse click on the film's pause button
         leaves focus on it, and pausing for that kept the carousel stuck
         after the pointer had left — exactly when it should rotate again. */
      onFocusCapture={(e) => {
        let keyboard = true;
        try {
          keyboard = (e.target as Element).matches(":focus-visible");
        } catch {
          /* Browser without :focus-visible: keep the old behaviour. */
        }
        if (keyboard) setPaused(true);
      }}
      onBlurCapture={() => setPaused(false)}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      /* Links and images are natively draggable, and starting one cancels
         the click that would have followed — so a twelve-pixel wobble on
         "Get a quote" did nothing at all: too small to count as a swipe,
         big enough for the browser to treat it as dragging the URL. Both
         are turned off here rather than per element, so a link added to a
         slide later is covered without anyone remembering. */
      className="[&_a]:[-webkit-user-drag:none] [&_img]:[-webkit-user-drag:none]"
      /* Let the browser own vertical scrolling; we only claim the
         horizontal axis. Without this a swipe on a phone fights the page
         scroll and neither wins. */
      style={{ touchAction: "pan-y" }}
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
          <h1 className="mt-7 text-display-lg text-balance">
            {active.kind === "video" ? active.title : active.name}
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            {active.tagline}
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/quote" size="lg" variant="hero">
              Get a quote
              <ArrowRight className="size-4" strokeWidth={2.2} />
            </ButtonLink>
            <ButtonLink
              href={
                active.kind === "video"
                  ? active.href
                  : `/collections/${active.slug}`
              }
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
          <div
            className="relative aspect-[4/3.2] w-full select-none"
            style={{
              transform: `translate3d(${dragX}px, 0, 0)`,
              /* No transition while the finger is down — the frame has to
                 track the pointer exactly, and an eased follow feels like
                 lag. The spring back when it lifts is the only animation. */
              transition: dragging
                ? "none"
                : "transform 450ms var(--ease-out-expo)",
            }}
          >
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
                  {c.kind === "video" ? (
                    <HeroVideoSlide
                      src={c.src}
                      poster={c.poster}
                      label={c.label}
                      dragGlow={on ? dragGlow : 0}
                      active={on}
                      loop={count <= 1}
                      onPlayingChange={setFilmPlaying}
                      onEnded={() => goTo(i, i + 1)}
                    />
                  ) : (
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
                  )}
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
            {active.kind === "video" ? (
              <>
                <Clapperboard
                  className="size-4 shrink-0 text-accent-text"
                  strokeWidth={1.9}
                />
                {active.label ?? "Showreel"}
              </>
            ) : (
              <>
                <PackageCheck
                  className="size-4 shrink-0 text-accent-text"
                  strokeWidth={1.9}
                />
                {`MOQ ${formatNumber(active.moq)} · ${active.skuCount} SKUs`}
              </>
            )}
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
            aria-label={c.kind === "video" ? c.title : c.name}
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
