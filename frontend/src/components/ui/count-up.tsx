"use client";

import { useEffect, useRef, useState } from "react";
import { formatNumber } from "@/lib/utils";

/**
 * Number that counts up to its value when it scrolls into view.
 *
 * Starts on intersection rather than on mount: a stat that finishes counting
 * while still below the fold has animated to nobody. It fires once and then
 * disconnects — re-running on every scroll past turns a flourish into a tic.
 *
 * Eased with easeOutExpo so it sprints then settles, which reads as a counter
 * landing on a figure rather than a linear timer. Driven by
 * requestAnimationFrame against wall-clock time, so the duration holds on a
 * slow frame instead of stretching.
 *
 * The server renders the FINAL value, not zero, so anyone without JS and every
 * crawler sees the real figure — the animation is enhancement layered on after
 * hydration. The reset to zero happens inside the observer callback rather
 * than in the effect body; doing it in the body is a synchronous setState in
 * an effect, which cascades an extra render.
 */
export function CountUp({
  to,
  duration = 1600,
  className,
}: {
  to: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(to);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Decorative motion; honour the OS setting and leave the figure as-is.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.disconnect(); // fire once

          const start = performance.now();
          const tick = (now: number) => {
            /* Clamp the low end too. The timestamp rAF passes is the frame's
               own start time, which can PRE-DATE the performance.now() taken
               when scheduling it — a negative t drove easeOutExpo past zero
               and the counter rendered "-215". */
            const t = Math.min(1, Math.max(0, (now - start) / duration));
            // easeOutExpo — fast out of the gate, long settle onto the figure.
            const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
            setValue(Math.round(to * eased));
            if (t < 1) frame = requestAnimationFrame(tick);
          };
          frame = requestAnimationFrame(tick);
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(el);

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [to, duration]);

  return (
    /* The parent sets `tabular`, which fixes digit width — without it the
       number jitters sideways as it counts and drags the label with it. */
    <span ref={ref} className={className}>
      {formatNumber(value)}
    </span>
  );
}
