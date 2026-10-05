import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Collection } from "@/types";

/**
 * Brand hub: the shield on the left, a line fanning out to every collection.
 *
 * It makes the band's argument visually — one supplier, every category, one
 * purchase order — so the diagram is the point rather than decoration.
 *
 * WHY A FAN AND NOT A WHEEL. The first version put the collections in a ring
 * around the logo. In a half-width column that cannot work: eight labels as
 * long as "Hoodies, Sweatshirts & Jackets" collide with each other, and scaled
 * to a phone the text rendered at 4.5px. A fan into a stacked list keeps every
 * label at full size at any width.
 *
 * HOW THE LINES LINE UP WITH THE CHIPS. The rows are evenly spaced, so a
 * chip's vertical centre is `(i + 0.5) / n` of the height — which is exactly
 * what the SVG uses, in a 0-100 viewBox with `preserveAspectRatio="none"`.
 * Nothing is measured at runtime; the geometry is the same arithmetic on both
 * sides. `vector-effect="non-scaling-stroke"` keeps the 1px line from being
 * stretched by that non-uniform scale.
 */
export function BrandHub({ collections }: { collections: Collection[] }) {
  const items = collections.slice(0, 8);
  if (items.length < 3) return null;

  const n = items.length;
  const HUB_X = 11; // logo centre, in viewBox units
  const CHIP_X = 40; // where a line meets its chip

  return (
    <div className="relative w-full">
      {/* Lines. Behind the chips, and aria-hidden — the chips carry the
          meaning and are real links. */}
      <svg
        aria-hidden
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 hidden size-full lg:block"
      >
        {items.map((c, i) => {
          const y = ((i + 0.5) / n) * 100;
          // A flat S-curve rather than a straight line: at these angles a
          // straight fan reads as a starburst, which fights the grid behind.
          const d = `M ${HUB_X} 50 C ${(HUB_X + CHIP_X) / 2} 50, ${(HUB_X + CHIP_X) / 2} ${y}, ${CHIP_X} ${y}`;
          return (
            <g key={c.slug} className="hub-branch" style={{ ["--i" as string]: i }}>
              <path
                d={d}
                fill="none"
                stroke="var(--accent)"
                strokeWidth="1.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                opacity="0.6"
                className="hub-line"
              />
              <circle
                cx={CHIP_X}
                cy={y}
                r="1"
                fill="var(--accent)"
                vectorEffect="non-scaling-stroke"
                className="hub-node"
              />
            </g>
          );
        })}
      </svg>

      {/* Shield */}
      <Link
        href="/products"
        aria-label="Browse the full catalogue"
        className="group/hub absolute top-1/2 hidden aspect-square w-[16%] -translate-x-1/2 -translate-y-1/2 place-items-center lg:grid rounded-full border border-white/15 bg-[var(--p-navy-950)]/85 backdrop-blur transition-transform duration-500 ease-[var(--ease-out-expo)] hover:scale-105"
        style={{ left: `${HUB_X}%` }}
      >
        <span aria-hidden className="hub-pulse absolute inset-0 rounded-full border border-accent/40" />
        <Image
          src="/brand/shield.png"
          alt=""
          aria-hidden
          width={518}
          height={512}
          className="w-[58%] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/hub:scale-110"
        />
      </Link>

      {/* Chips — one row each, evenly spaced, matching the SVG arithmetic. */}
      {/* Below lg the shield sits above the list instead of beside it. */}
      <span className="relative mx-auto mb-4 grid size-14 place-items-center rounded-full border border-white/15 bg-[var(--p-navy-950)]/85 backdrop-blur lg:hidden">
        <span aria-hidden className="hub-pulse absolute inset-0 rounded-full border border-accent/40" />
        <Image src="/brand/shield.png" alt="" aria-hidden width={518} height={512} className="w-8" />
      </span>

      <ul className="flex flex-col gap-1.5 lg:ml-[42%] lg:gap-0">
        {items.map((c, i) => (
          <li
            key={c.slug}
            className="hub-chip flex flex-1 items-center"
            style={{ ["--i" as string]: i, minHeight: "2.75rem" }}
          >
            <Link
              href={`/collections/${c.slug}`}
              className="group/chip inline-flex w-full items-center gap-2.5 rounded-lg border border-white/12 bg-white/[0.05] py-2 pr-3 pl-3 text-left backdrop-blur-sm transition-all duration-400 ease-[var(--ease-out-expo)] hover:translate-x-1 hover:border-accent/50 hover:bg-white/[0.1]"
            >
              {/* A dot, not a thumbnail: the cutouts are dark garments and
                  at 28px on a dark chip they read as smudges. */}
              <span
                aria-hidden
                className="size-1.5 shrink-0 rounded-full bg-accent transition-transform duration-300 group-hover/chip:scale-150"
              />
              <span className="min-w-0 flex-1 truncate text-[0.8125rem] font-semibold text-white/85 transition-colors group-hover/chip:text-white">
                {c.name}
              </span>
              <span className="shrink-0 font-mono text-[0.625rem] text-white/40">
                {c.skuCount}
              </span>
              <ArrowUpRight
                className="size-3.5 shrink-0 -translate-x-1 text-accent-text opacity-0 transition-all duration-300 group-hover/chip:translate-x-0 group-hover/chip:opacity-100"
                strokeWidth={2.4}
              />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
