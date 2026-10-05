"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";

/**
 * Cycles the last word of the hero headline.
 *
 * Width reservation: every word is stacked invisibly in the same grid cell, so
 * the column is sized to the widest *rendered* word and the headline never
 * reflows mid-cycle. Picking the longest string by character count is not
 * enough — "campaign." and "business." are both nine characters but render
 * ~30px apart in this typeface.
 *
 * The animated word is real text in the DOM, so no duplicate copy is needed
 * for crawlers or screen readers; adding one made the H1 read the final word
 * twice.
 *
 * Under prefers-reduced-motion it renders the first word statically.
 */
export function RotatingWord({
  words,
  className,
  intervalMs = 2600,
}: {
  words: string[];
  className?: string;
  intervalMs?: number;
}) {
  const reduced = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reduced) return;
    const id = window.setInterval(
      () => setIndex((i) => (i + 1) % words.length),
      intervalMs,
    );
    return () => window.clearInterval(id);
  }, [reduced, words.length, intervalMs]);

  if (reduced) return <span className={className}>{words[0]}</span>;

  return (
    <span className="relative inline-grid align-bottom">
      {/* Sizes the cell to the widest rendered word. Never visible. */}
      {words.map((w) => (
        <span key={w} aria-hidden className="invisible col-start-1 row-start-1">
          {w}
        </span>
      ))}

      <AnimatePresence mode="wait" initial={false}>
        <motion.span
          key={words[index]}
          initial={{ opacity: 0, y: "0.35em" }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: "-0.35em" }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className={`col-start-1 row-start-1 ${className ?? ""}`}
        >
          {words[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}
