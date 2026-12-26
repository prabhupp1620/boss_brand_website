/**
 * The status timeline on the tracking page.
 *
 * A server component: nothing here is interactive, and the stages arrive
 * fully resolved from the API. Once a sales order exists the API appends its
 * steps (`phase: "order"`); the first of them carries a small heading so the
 * hand-over from quote to order reads as one continuous timeline.
 */

import { Check, CircleDot, CircleSlash, Clock } from "lucide-react";
import type { TrackingStage } from "@/types/tracking";
import { cn } from "@/lib/utils";

const ICON = {
  done: Check,
  current: CircleDot,
  upcoming: Clock,
  halted: CircleSlash,
} as const;

function formatStamp(value: string | null) {
  if (!value) return null;
  return new Date(value).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function OrderProgress({
  stages,
  orderLabel,
}: {
  stages: TrackingStage[];
  /** Heading shown above the first order step, e.g. "Order BB-2026-0012". */
  orderLabel?: string;
}) {
  return (
    <ol className="relative">
      {stages.map((stage, index) => {
        const Icon = ICON[stage.state];
        const last = index === stages.length - 1;
        const stamp = formatStamp(stage.at);
        const firstOrderStep =
          stage.phase === "order" && stages[index - 1]?.phase !== "order";
        return (
          <li key={stage.key} className="relative flex gap-4 pb-8 last:pb-0">
            {/* Connector. Drawn behind the markers and stopped at the last
                one so the line does not dangle past the final step. */}
            {!last && (
              <span
                aria-hidden
                className={cn(
                  "absolute top-9 left-[1.0625rem] h-[calc(100%-2.25rem)] w-px",
                  stage.state === "done" ? "bg-accent" : "bg-line-strong",
                )}
              />
            )}
            <span
              className={cn(
                "relative z-10 grid size-9 shrink-0 place-items-center rounded-full border",
                stage.state === "done" &&
                  "border-transparent bg-accent text-accent-foreground",
                stage.state === "current" &&
                  "border-accent bg-background text-accent-text ring-4 ring-accent/15",
                stage.state === "upcoming" &&
                  "border-line-strong bg-background text-muted",
                stage.state === "halted" &&
                  "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400",
              )}
            >
              <Icon className="size-4" strokeWidth={2.2} />
            </span>
            <div className="min-w-0 pt-1">
              {firstOrderStep && (
                <p className="eyebrow mb-1.5 text-accent-text">
                  {orderLabel ?? "Your order"}
                </p>
              )}
              <p
                className={cn(
                  "text-[0.9375rem] font-medium",
                  stage.state === "upcoming" && "text-muted",
                )}
              >
                {stage.label}
              </p>
              <p className="mt-1 text-[0.875rem] leading-relaxed text-muted">
                {stage.description}
              </p>
              {stamp && (
                <p className="mt-1.5 font-mono text-[0.75rem] text-muted">
                  {stamp}
                </p>
              )}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
