import { cn } from "@/lib/utils";

/**
 * Ambient gradient depth layer.
 *
 * Two large, heavily-blurred blobs in the palette's accent hues, drifting on
 * long offset cycles. The movement is slow enough to read as "alive" rather
 * than animated — nothing crosses a boundary, so it never pulls the eye away
 * from copy.
 *
 * Purely decorative: `aria-hidden`, sits behind content, and carries no
 * contrast responsibility. `prefers-reduced-motion` freezes it via the global
 * rule in globals.css.
 *
 * Both blobs are composited on their own layer (`will-change: transform`) so
 * the drift doesn't repaint the section underneath.
 */
export function Aurora({
  className,
  variant = "inverse",
}: {
  className?: string;
  /** `inverse` for dark bands, `light` for washes on the page background. */
  variant?: "inverse" | "light";
}) {
  const strength = variant === "inverse" ? "opacity-[0.55]" : "opacity-[0.4]";

  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 overflow-hidden",
        strength,
        className,
      )}
    >
      <div
        className="animate-float-blob absolute -top-[30%] -left-[15%] size-[55rem] max-w-[120vw] rounded-full blur-[110px] will-change-transform"
        style={{
          background:
            "radial-gradient(circle, var(--accent) 0%, transparent 70%)",
          ["--blob-duration" as string]: "24s",
        }}
      />
      <div
        className="animate-float-blob absolute -right-[20%] -bottom-[35%] size-[48rem] max-w-[120vw] rounded-full blur-[120px] will-change-transform"
        style={{
          background:
            "radial-gradient(circle, var(--accent-2) 0%, transparent 70%)",
          /* Offset duration and delay so the two never sync up into a pulse. */
          ["--blob-duration" as string]: "31s",
          animationDelay: "-9s",
        }}
      />
    </div>
  );
}
