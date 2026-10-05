"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/**
 * Reveals children one after another once the group scrolls into view.
 *
 * Distinct from `Reveal`, which animates a single block on a fixed delay.
 * This gates on the group's own intersection and then walks an index down the
 * list, which is what makes a row of cards populate rather than appear — the
 * heading above has already landed by the time the first card starts.
 *
 * The stagger is driven by a CSS custom property rather than JS timers, so all
 * the children share one animation clock and a slow frame can't desynchronise
 * them.
 *
 * Content is present in the DOM from the first render — this only animates
 * opacity and transform. Nothing gates whether the cards exist, so crawlers
 * get the full list, and the hidden state is applied only after JS arms the
 * group, so a no-JS visitor sees the cards rather than an empty row.
 */
/**
 * One-shot "has this scrolled into view" latch.
 *
 * Returns a ref to attach and a `shown` flag. It also sets `data-armed` on the
 * element imperatively: the CSS only hides children on an armed group, so
 * without JS nothing is hidden and the content renders normally rather than
 * waiting on an observer that never fires.
 *
 * Exported so a section can drive its own bespoke keyframes off the same latch
 * (see .stagger-group-bars in globals.css) instead of duplicating the observer.
 */
export function useRevealed<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Reduced motion: never arm, so the CSS never hides anything.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    el.dataset.armed = "";

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          io.disconnect(); // one-shot; re-running on every pass is a tic
          setShown(true);
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -8% 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return { ref, shown };
}

export function StaggerIn({
  children,
  step = 90,
  className,
  as: Tag = "div",
}: {
  children: React.ReactNode;
  /** Milliseconds between consecutive children. */
  step?: number;
  className?: string;
  as?: "div" | "ul";
}) {
  const { ref, shown } = useRevealed<HTMLDivElement>();

  return (
    <Tag
      ref={ref as React.Ref<HTMLDivElement & HTMLUListElement>}
      data-shown={shown ? "" : undefined}
      style={{ ["--stagger" as string]: `${step}ms` }}
      className={cn("stagger-group", className)}
    >
      {children}
    </Tag>
  );
}
