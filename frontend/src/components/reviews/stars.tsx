import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * A rating, drawn.
 *
 * Fractional averages are rendered by clipping a filled row over an empty
 * one rather than by rounding: "4.3 out of 5" rounded to four stars quietly
 * overstates a 3.5 and understates a 4.5, and this is the one number on the
 * page a buyer will read as a fact.
 */
export function Stars({
  value,
  size = "md",
  className,
}: {
  value: number;
  size?: "sm" | "md";
  className?: string;
}) {
  const pct = Math.max(0, Math.min(100, (value / 5) * 100));
  const star = size === "sm" ? "size-3.5" : "size-4";

  return (
    <span
      className={cn("relative inline-flex shrink-0", className)}
      role="img"
      aria-label={`${value.toFixed(1)} out of 5`}
    >
      <span aria-hidden className="flex gap-0.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <Star key={i} className={cn(star, "text-foreground/18")} strokeWidth={1.6} />
        ))}
      </span>
      <span
        aria-hidden
        className="absolute inset-0 flex gap-0.5 overflow-hidden"
        style={{ width: `${pct}%` }}
      >
        {[0, 1, 2, 3, 4].map((i) => (
          <Star
            key={i}
            className={cn(star, "shrink-0 fill-current text-accent-text")}
            strokeWidth={1.6}
          />
        ))}
      </span>
    </span>
  );
}
