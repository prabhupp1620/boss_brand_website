"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The carousel's first slide: a film where the other slides have a cut-out.
 *
 * Three things make it sit with its neighbours rather than beside them:
 *
 * 1. **It floats on the same drift** (`hold-drift`) as the product cut-outs,
 *    so the banner has one rhythm rather than one per slide type.
 * 2. **The rim lights up in response to the visitor**, not on a timer —
 *    brighter while the film is playing, brighter again while the carousel
 *    is being dragged. A frame that pulses on its own is decoration; one
 *    that answers a gesture reads as a control.
 * 3. **It holds the carousel while it plays.** The banner doesn't rotate
 *    away from a film someone is watching: it waits for the film to end
 *    (then moves on) or to be paused (then rotates as normal). It only loops
 *    when it is the carousel's only slide, and it rewinds each time the
 *    carousel comes back round to it.
 *
 * Muted autoplay, because every browser blocks sound without a gesture and
 * an unmuted banner is the fastest way to lose a tab.
 */
export function HeroVideoSlide({
  src,
  poster,
  label,
  /** 0–1. Raised by the carousel while a drag is in progress. */
  dragGlow = 0,
  /** Whether this is the slide on screen. Off screen the film is paused. */
  active = true,
  /** Loop only when nothing else would follow it. */
  loop = true,
  /** Reports play/pause so the carousel can hold while the film runs. */
  onPlayingChange,
  /** The film reached its end (never fires while looping). */
  onEnded,
  className,
}: {
  src: string;
  poster?: string | null;
  label?: string | null;
  dragGlow?: number;
  active?: boolean;
  loop?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  onEnded?: () => void;
  className?: string;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(true);

  /** Whether the one automatic start has already happened. */
  const autostarted = useRef(false);
  /* Read inside the ref callback, which must keep a stable identity (see
     below), so it can't take `active` as a dependency. */
  const activeRef = useRef(active);
  const wasActive = useRef(active);

  /* Leaving the screen pauses the film; coming back round rewinds it and
     starts it again, muted — the same courtesy as the first autoplay. */
  useEffect(() => {
    activeRef.current = active;
    const el = video.current;
    if (!el || active === wasActive.current) return;
    wasActive.current = active;
    if (!active) {
      el.pause();
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    autostarted.current = true;
    el.currentTime = 0;
    void el.play().catch(() => {});
  }, [active]);

  /**
   * Start muted playback once the element is attached.
   *
   * A ref callback rather than `onCanPlay`: this is server-rendered, so the
   * browser has usually fired its readiness events before React hydrates,
   * and React does not replay events it missed. Reading `readyState` is the
   * only reliable way to catch the case where we are already too late.
   *
   * `useCallback` and `autostarted` are both load-bearing, for the same
   * reason: React re-runs a ref callback whenever its identity changes, so
   * an inline function here was detached and re-attached on EVERY render —
   * and re-attaching autoplays. Pressing pause set `playing` to false, which
   * re-rendered, which re-attached, which played the film again about a
   * frame later. The button looked dead. The guard keeps that true even if
   * the callback is ever re-run for another reason: autoplay is something
   * this slide does once, not a state it enforces.
   */
  const attach = useCallback((el: HTMLVideoElement | null) => {
    video.current = el;
    if (!el) return;
    if (autostarted.current || !activeRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    autostarted.current = true;
    const start = () => void el.play().catch(() => {});
    if (el.readyState >= HTMLMediaElement.HAVE_METADATA) start();
    else el.addEventListener("loadedmetadata", start, { once: true });
  }, []);

  function toggle() {
    const el = video.current;
    if (!el) return;
    if (el.paused) void el.play();
    else el.pause();
  }

  function toggleMute() {
    const el = video.current;
    if (!el) return;
    el.muted = !el.muted;
    setMuted(el.muted);
  }

  /* Resting, playing, dragging — and the drag ADDS to the play state rather
     than competing with it. Taking the larger of the two meant a drag did
     nothing visible while the film was playing, because playing was already
     the brighter value; the gesture has to read on top of whatever the
     frame is already doing. */
  const rim = Math.min(1, (playing ? 0.62 : 0.22) + dragGlow * 0.38);

  return (
    <div className={cn("relative size-full", className)}>
      <span className="relative block size-full animate-[hold-drift_14s_ease-in-out_infinite]">
        {/* Two elements, not one.
            `rim-glow` draws its light in ::before/::after which sit OUTSIDE
            the box — and pseudo-elements are children, so putting
            `overflow-hidden` on the same element clipped the entire glow
            away. It looked like the CSS was not applying at all. The
            rounding and the clipping belong to the inner frame; the glow
            belongs to the outer one. */}
        <div
          className="rim-glow relative size-full rounded-2xl"
          /* Inline because it is a live value, not a state the stylesheet
             could enumerate — see `rim-glow` in globals.css. */
          style={{ ["--rim" as string]: rim }}
        >
        <div className="group/film relative size-full overflow-hidden rounded-2xl">
          <video
            ref={attach}
            /* No thumbnail: ask for the first frame, or browsers that only
               fetch metadata show an empty box until playback starts. */
            src={poster ? src : `${src}#t=0.001`}
            poster={poster ?? undefined}
            muted
            loop={loop}
            playsInline
            preload="metadata"
            onPlay={() => {
              setPlaying(true);
              onPlayingChange?.(true);
            }}
            onPause={() => {
              setPlaying(false);
              onPlayingChange?.(false);
            }}
            onEnded={() => onEnded?.()}
            className="size-full object-cover"
          />

          {/* Readability scrim for the chip and the controls. Kept to the
              edges so the middle of the frame stays the film. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--p-navy-950)]/70 via-transparent to-[var(--p-navy-950)]/35"
          />

          {label && (
            <span className="absolute top-3 left-3 rounded-full border border-white/20 bg-black/45 px-3 py-1 font-mono text-[0.625rem] tracking-wider text-white/85 uppercase backdrop-blur-sm">
              {label}
            </span>
          )}

          <div className="absolute right-3 bottom-3 flex gap-1.5">
            <Control onClick={toggle} label={playing ? "Pause" : "Play"}>
              {playing ? (
                <Pause className="size-3.5 fill-current" strokeWidth={0} />
              ) : (
                <Play className="ml-0.5 size-3.5 fill-current" strokeWidth={0} />
              )}
            </Control>
            <Control onClick={toggleMute} label={muted ? "Unmute" : "Mute"}>
              {muted ? (
                <VolumeX className="size-3.5" strokeWidth={2} />
              ) : (
                <Volume2 className="size-3.5" strokeWidth={2} />
              )}
            </Control>
          </div>
        </div>
        </div>
      </span>
    </div>
  );
}

function Control({
  onClick,
  label,
  children,
}: {
  onClick: () => void;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      /* The carousel listens for pointer drags on its container; without
         this a press on a control would start one and the click would be
         swallowed as a gesture. */
      onPointerDown={(e) => e.stopPropagation()}
      className="grid size-8 place-items-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-sm transition-colors duration-200 hover:bg-black/75"
    >
      {children}
    </button>
  );
}
