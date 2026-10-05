"use client";

import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Scroll-snap carousel controller.
 *
 * Native overflow scrolling does the actual paging — that gives real touch and
 * trackpad inertia, keyboard scrolling, and a working scroller even before
 * hydration. This hook only tracks position so arrows can disable and a
 * progress bar can render.
 *
 * Attach `ref` to the scrolling track and mark each slide `data-slide` so
 * `page()` can measure one step.
 *
 * `autoPlay` (ms) advances one slide at a time and loops back at the end. It
 * suspends while the pointer is over the track, while focus is inside it,
 * while the tab is hidden, and while the track is off-screen — an autoplayer
 * that keeps paging a carousel nobody is looking at burns battery and
 * scroll-jacks the moment it comes back into view.
 */
export function useCarousel({ autoPlay = 0 } = {}) {
  const ref = useRef<HTMLDivElement>(null);
  const [state, setState] = useState({
    atStart: true,
    atEnd: false,
    progress: 0,
  });

  const sync = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setState({
      atStart: el.scrollLeft <= 2,
      atEnd: max <= 2 || el.scrollLeft >= max - 2,
      progress: max > 2 ? el.scrollLeft / max : 1,
    });
  }, []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // ResizeObserver fires on observe, which seeds the initial state without a
    // synchronous setState in the effect body.
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    el.addEventListener("scroll", sync, { passive: true });

    return () => {
      ro.disconnect();
      el.removeEventListener("scroll", sync);
    };
  }, [sync]);

  /* --- visibility, autoplay and reveal ------------------------------ */
  const [suspended, setSuspended] = useState(false);
  const [visible, setVisible] = useState(false);
  /* Latches true the first time the track is seen and never resets — the
     staggered entrance is a one-shot, not something to replay on every pass.
     Shared with autoplay so there is a single observer, not two. */
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    /* Arm the stagger imperatively. The CSS only hides the slides on an armed
       track, so without JS they render normally instead of waiting forever on
       an observer that never fires. */
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.dataset.armed = "";
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          setVisible(e.isIntersecting);
          if (e.isIntersecting) setRevealed(true);
        }
      },
      { threshold: 0.2 },
    );
    io.observe(el);

    const hold = () => setSuspended(true);
    const release = () => setSuspended(false);
    el.addEventListener("pointerenter", hold);
    el.addEventListener("pointerleave", release);
    el.addEventListener("focusin", hold);
    el.addEventListener("focusout", release);
    // A drag or wheel is the visitor taking over; don't fight them for it.
    el.addEventListener("pointerdown", hold);
    el.addEventListener("wheel", hold, { passive: true });

    return () => {
      io.disconnect();
      el.removeEventListener("pointerenter", hold);
      el.removeEventListener("pointerleave", release);
      el.removeEventListener("focusin", hold);
      el.removeEventListener("focusout", release);
      el.removeEventListener("pointerdown", hold);
      el.removeEventListener("wheel", hold);
    };
  }, []);

  const page = useCallback((direction: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const slide = el.querySelector<HTMLElement>("[data-slide]");
    // Slide width + the track's gap. Falls back to most of a viewport.
    const gap = slide
      ? parseFloat(getComputedStyle(el).columnGap || "20") || 20
      : 0;
    const step = slide ? slide.offsetWidth + gap : el.clientWidth * 0.8;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  }, []);

  useEffect(() => {
    if (!autoPlay || suspended || !visible) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const id = setInterval(() => {
      if (document.hidden) return;
      const el = ref.current;
      if (!el) return;
      const max = el.scrollWidth - el.clientWidth;
      // Loop rather than stall on the last slide.
      if (el.scrollLeft >= max - 2) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        page(1);
      }
    }, autoPlay);

    return () => clearInterval(id);
  }, [autoPlay, suspended, visible, page]);

  return {
    ref,
    page,
    revealed,
    playing: Boolean(autoPlay) && visible && !suspended,
    ...state,
  };
}
