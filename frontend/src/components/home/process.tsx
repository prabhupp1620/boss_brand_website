"use client";

import { useState } from "react";
import { ArrowRight, CalendarCheck, PackageCheck } from "lucide-react";
import type { ProcessStep } from "@/types";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import type { PageSection } from "@/data/site";
import { useRevealed } from "@/components/ui/stagger-in";
import { SlideBackdrop } from "./slide-backdrop";
import { SectionHeading } from "@/components/ui/section-heading";

/** Total span of the schedule, taken from the last step's end. */
function totalDays(steps: ProcessStep[]) {
  return steps.length ? steps[steps.length - 1].endDay : 0;
}

/**
 * Gold ramp, light -> dark, so the bar reads as progress toward dispatch.
 * Hex literals rather than classes because they're applied via inline style
 * for proportional widths — which is why the rebrand's class sweep missed them.
 */
/* Tints only, no step 500. Across all eight palettes the dark ink clears
   4.6:1 on 100-400 but only 3.1:1 on the raw accent, so a bar filled with
   500 could not carry its own label. */
const RAMP = [
  "var(--p-gold-100)",
  "var(--p-gold-200)",
  "var(--p-gold-300)",
  "var(--p-gold-400)",
];

/** Axis ticks in days. */
const TICKS = [0, 7, 14, 21, 28, 37];

/**
 * Production schedule.
 *
 * The claim is a timeline ("Brief on Monday. Sampled by Friday."), so the
 * steps are drawn on a shared day axis as a Gantt-style bar — the widths are
 * the real durations, so Bulk Production visibly dominates and Brief & Quote
 * is the sliver it actually is. Four equal columns hid exactly that.
 */
export function Process({
  steps,
  section,
}: {
  steps: ProcessStep[];
  section: PageSection;
}) {
  const TOTAL_DAYS = totalDays(steps);
  const [active, setActive] = useState<string>(steps[0]?.id ?? "");
  const step = steps.find((s) => s.id === active) ?? steps[0];
  const { ref: barsRef, shown: barsShown } = useRevealed<HTMLDivElement>();

  return (
    <section
      id="how-it-works"
      /* scroll-mt clears the fixed header when the hero link lands here */
      className="relative scroll-mt-24 bg-background bg-wash section-y"
    >
      {/* Contour lines for a schedule — the shape reads as elapsed distance,
          which is what a lead-time section is about. Left-anchored so it sits
          under the copy rather than under the Gantt bars, which need a clean
          field to be legible. */}
      {/* Decorative layers are clipped HERE, not on the <section>.
          `overflow-hidden` on the section makes it a scroll container, and
          every `animation-timeline: view()` inside then resolves against
          the section instead of the page — the timeline never advances and
          the animation silently sits at its start frame. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <SlideBackdrop
          variant="contours"
          className="scroll-drift -top-1/3 -left-1/4 hidden aspect-square h-[170%] w-auto opacity-[0.14] lg:block"
        />
      </div>

      <Container className="relative">
        <SectionHeading
          scroll
          eyebrow={section.eyebrow ?? undefined}
          title={section.title}
          description={section.description ?? undefined}
          action={
            <span className="inline-flex items-center gap-2 rounded-full border border-line-strong px-4 py-2.5 text-[0.8125rem]">
              <CalendarCheck className="size-4 text-accent-text" strokeWidth={1.9} />
              <span className="tabular font-mono">~{TOTAL_DAYS} days</span>
              <span className="text-muted">brief to dock</span>
            </span>
          }
        />

        <div className="scroll-rise scroll-step-2 mt-14">
          <div className="rounded-3xl border border-line bg-surface p-5 sm:p-7">
            {/* ---- Day axis ------------------------------------------ */}
            <div
              aria-hidden
              className="relative mb-2 hidden h-4 sm:block"
            >
              {TICKS.map((d) => (
                <span
                  key={d}
                  className="absolute -translate-x-1/2 font-mono text-[0.625rem] text-muted"
                  style={{ left: `${(d / TOTAL_DAYS) * 100}%` }}
                >
                  {d === 0 ? "Day 0" : `D${d}`}
                </span>
              ))}
            </div>

            {/* ---- Schedule bar --------------------------------------
                A stagger group: each bar scales out from its left edge in
                sequence, so the row reads as a schedule being laid down
                rather than a chart that was always there. */}
            <div
              ref={barsRef}
              data-shown={barsShown ? "" : undefined}
              className="stagger-group-bars relative hidden h-12 gap-1 sm:flex"
            >
              {/* Tick guides behind the bars */}
              <div aria-hidden className="absolute inset-0">
                {TICKS.slice(1, -1).map((d) => (
                  <span
                    key={d}
                    className="absolute top-0 bottom-0 w-px bg-foreground/[0.06]"
                    style={{ left: `${(d / TOTAL_DAYS) * 100}%` }}
                  />
                ))}
              </div>

              {steps.map((s, i) => {
                const width = ((s.endDay - s.startDay) / TOTAL_DAYS) * 100;
                const dim = active !== s.id;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onMouseEnter={() => setActive(s.id)}
                    onFocus={() => setActive(s.id)}
                    onClick={() => setActive(s.id)}
                    aria-pressed={active === s.id}
                    aria-label={`${s.title}: day ${s.startDay} to ${s.endDay}`}
                    style={{ width: `${width}%`, backgroundColor: RAMP[i] }}
                    className={cn(
                      "relative grid shrink-0 place-items-center overflow-hidden rounded-lg transition-all duration-400 ease-[var(--ease-out-expo)]",
                      dim
                        ? "opacity-70 saturate-75"
                        : "opacity-100 ring-2 ring-accent shadow-[0_8px_28px_-8px_var(--shadow-accent)]",
                    )}
                  >
                    {width > 14 && (
                      <span className="px-2 text-center font-mono text-[0.6875rem] font-semibold text-navy-950">
                        {s.id}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* ---- Steps -------------------------------------------- */}
            <ol className="mt-4 grid gap-3 sm:mt-5 lg:grid-cols-4">
              {steps.map((s, i) => {
                const selected = active === s.id;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onMouseEnter={() => setActive(s.id)}
                      onFocus={() => setActive(s.id)}
                      onClick={() => setActive(s.id)}
                      aria-pressed={selected}
                      className={cn(
                        "h-full w-full rounded-2xl border p-4 text-left transition-all duration-300",
                        selected
                          ? "border-accent/50 bg-surface-raised shadow-[0_18px_40px_-24px_var(--shadow-brand)]"
                          : "border-line bg-surface-raised/60 hover:border-line-strong",
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-2.5">
                          <span
                            aria-hidden
                            className="size-2.5 rounded-full"
                            style={{ backgroundColor: RAMP[i] }}
                          />
                          <span className="font-mono text-[0.6875rem] text-muted">
                            {s.id}
                          </span>
                        </span>
                        <span className="tabular font-mono text-[0.6875rem] text-muted">
                          D{s.startDay}–{s.endDay}
                        </span>
                      </div>

                      <p className="mt-2.5 text-[1.0625rem] leading-snug font-semibold">
                        {s.title}
                      </p>
                      <p className="mt-1 font-mono text-[0.6875rem] tracking-wider text-accent-text uppercase">
                        {s.duration}
                      </p>
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* ---- Detail for the selected step --------------------- */}
            <div
              className="mt-5 grid gap-5 rounded-2xl border border-line bg-surface-raised p-5 sm:grid-cols-[1fr_auto] sm:items-center sm:p-6"
              aria-live="polite"
            >
              <div>
                <p className="eyebrow text-muted">Step {step.id}</p>
                <p className="mt-2 text-[0.9375rem] leading-relaxed text-foreground/85">
                  {step.description}
                </p>
              </div>
              <p className="flex items-start gap-2.5 rounded-xl bg-signal-500/[0.08] px-4 py-3 text-[0.8125rem] leading-snug text-signal-600 sm:max-w-[15rem] dark:text-signal-400">
                <PackageCheck className="mt-0.5 size-4 shrink-0" strokeWidth={1.9} />
                <span>
                  <span className="block text-[0.6875rem] tracking-wider uppercase opacity-70">
                    You receive
                  </span>
                  {step.output}
                </span>
              </p>
            </div>
          </div>
        </div>

        <div className="scroll-rise scroll-step-3 mt-6 flex justify-center">
          <a
            href="/quote"
            className="group inline-flex items-center gap-2 text-sm font-medium text-foreground"
          >
            Start at step 01 — send a brief
            <span className="grid size-8 place-items-center rounded-full border border-line-strong transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground">
              <ArrowRight className="size-3.5" strokeWidth={2.2} />
            </span>
          </a>
        </div>
      </Container>
    </section>
  );
}
