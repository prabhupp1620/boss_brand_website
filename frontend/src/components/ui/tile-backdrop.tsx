import Image from "next/image";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The background layer of a content-block tile.
 *
 * - **With an image** (uploaded in the CRM: Website content → card →
 *   Background image) it sits faded behind the text, lifting a little on
 *   hover, under a scrim that keeps the text side readable.
 * - **Without one** the tile's own icon is drawn large and faint in the
 *   corner over a soft glow, so a tile is never a flat panel and the
 *   decoration is always about what the tile says.
 *
 * Render it as the FIRST child of a `relative overflow-hidden group/tile`
 * box, and give the content after it `relative` so it paints on top.
 *
 * `tone` follows the section: `muted` (grey, desaturated) for the problem
 * cards, `accent` for everything that sells.
 */
export function TileBackdrop({
  image,
  icon: Icon,
  tone = "accent",
  size = "md",
}: {
  image?: string | null;
  icon?: LucideIcon | null;
  tone?: "accent" | "muted";
  /** `sm` for the compact trust-strip tiles. */
  size?: "sm" | "md";
}) {
  if (image) {
    return (
      <span aria-hidden className="pointer-events-none absolute inset-0">
        <Image
          src={image}
          alt=""
          fill
          sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw"
          className={cn(
            "object-cover opacity-[0.22] transition-[opacity,transform] duration-700 ease-[var(--ease-out-expo)] group-hover/tile:scale-[1.04] group-hover/tile:opacity-[0.32]",
            tone === "muted" && "grayscale",
          )}
        />
        {/* Readability: solid where the text starts, open where it ends. */}
        <span className="absolute inset-0 bg-gradient-to-r from-surface-raised/85 via-surface-raised/55 to-surface-raised/10" />
      </span>
    );
  }

  return (
    <span aria-hidden className="pointer-events-none absolute inset-0">
      <span
        className="absolute inset-0 transition-opacity duration-700 group-hover/tile:opacity-100"
        style={{
          opacity: 0.75,
          background:
            tone === "muted"
              ? "radial-gradient(120% 90% at 100% 100%, color-mix(in oklab, var(--foreground) 6%, transparent) 0%, transparent 60%)"
              : "radial-gradient(120% 90% at 100% 100%, color-mix(in oklab, var(--accent) 14%, transparent) 0%, transparent 62%)",
        }}
      />
      {Icon && (
        <Icon
          strokeWidth={1.15}
          className={cn(
            "absolute -rotate-12 transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover/tile:-rotate-6",
            size === "sm" ? "-right-3 -bottom-4 size-20" : "-right-5 -bottom-6 size-32",
            tone === "muted" ? "text-foreground opacity-[0.05]" : "text-accent-text opacity-[0.09]",
          )}
        />
      )}
    </span>
  );
}
