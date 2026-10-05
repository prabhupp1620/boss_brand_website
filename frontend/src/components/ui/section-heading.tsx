import { cn } from "@/lib/utils";
import { Reveal } from "./reveal";

interface SectionHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  /** Right-aligned slot, typically a "View all" link. */
  action?: React.ReactNode;
  align?: "left" | "center";
  /**
   * Use scroll-linked reveals instead of the one-shot `Reveal`.
   *
   * The difference matters: `Reveal` fires once on intersection and stays put,
   * whereas these track scroll position continuously, so the heading also
   * animates when the visitor scrolls back UP past it. Parts arrive in
   * sequence via `scroll-step-*`, which shifts each element's range rather
   * than delaying it — a scroll timeline has no meaningful `animation-delay`.
   */
  scroll?: boolean;
  className?: string;
}

/**
 * Section header: eyebrow, title, supporting line, optional action.
 *
 * Two deliberate constraints keep every section title on ONE line at desktop:
 *
 *  1. The title block is unconstrained. It previously sat inside `max-w-2xl`
 *     (672px), which forced even short titles onto two lines.
 *  2. The title caps at `display-sm` (~44px) rather than `display-md` (~64px).
 *     At 64px the longest title on the site — "One network. Whichever way you
 *     need to source." — cannot fit the container on one line at any viewport.
 *
 * The description keeps its own narrow measure, because a 1,200px-wide
 * paragraph is unreadable even when the headline above it is that wide.
 */
export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
  align = "left",
  scroll = false,
  className,
}: SectionHeadingProps) {
  if (scroll) {
    return (
      <div
        className={cn(
          "flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between xl:gap-10",
          align === "center" && "xl:flex-col xl:items-center xl:gap-6 xl:text-center",
          className,
        )}
      >
        <div className={cn("min-w-0", align === "center" && "mx-auto")}>
          {eyebrow && (
            <p
              className={cn(
                "scroll-in-left eyebrow mb-4 flex items-center gap-2.5 text-accent-text",
                align === "center" && "justify-center",
              )}
            >
              <span className="inline-block h-px w-6 bg-current opacity-50" />
              {eyebrow}
            </p>
          )}

          <h2 className="scroll-rise scroll-step-1 text-display-sm text-foreground">
            {title}
          </h2>

          {description && (
            <p
              className={cn(
                "scroll-rise scroll-step-2 mt-4 max-w-[34rem] text-[0.9375rem] leading-[1.75] text-muted sm:text-base",
                align === "center" && "mx-auto",
              )}
            >
              {description}
            </p>
          )}
        </div>

        {action && (
          <div className="scroll-in-right scroll-step-2 shrink-0 xl:pb-1.5">
            {action}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between xl:gap-10",
        align === "center" && "xl:flex-col xl:items-center xl:gap-6 xl:text-center",
        className,
      )}
    >
      <Reveal className={cn("min-w-0", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p
            className={cn(
              "eyebrow mb-4 flex items-center gap-2.5 text-accent-text",
              align === "center" && "justify-center",
            )}
          >
            <span className="inline-block h-px w-6 bg-current opacity-50" />
            {eyebrow}
          </p>
        )}

        <h2 className="text-display-sm text-foreground">{title}</h2>

        {description && (
          <p
            className={cn(
              /* Held to ~58ch: long enough to read as a paragraph, short
                 enough that the eye doesn't lose the line. */
              "mt-4 max-w-[34rem] text-[0.9375rem] leading-[1.75] text-muted sm:text-base",
              align === "center" && "mx-auto",
            )}
          >
            {description}
          </p>
        )}
      </Reveal>

      {action && (
        <Reveal delay={0.1} className="shrink-0 xl:pb-1.5">
          {action}
        </Reveal>
      )}
    </div>
  );
}
