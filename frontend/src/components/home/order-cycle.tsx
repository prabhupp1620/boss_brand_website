import { ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { StaggerIn } from "@/components/ui/stagger-in";
import { ButtonLink } from "@/components/ui/button";
import { iconByName } from "@/lib/icons";
import type { ContentBlock, PageSection } from "@/data/site";
import { SlideBackdrop } from "./slide-backdrop";

/**
 * Order to delivery, end to end.
 *
 * Distinct from the schedule section above it, and the difference is the
 * point: the schedule answers "how long", drawn to scale on a day axis;
 * this answers "what happens, and who holds it" across every handoff,
 * including the commercial steps before production starts and the delivery
 * after it ends. Neither replaces the other, and merging them would lose
 * one of the two questions buyers actually ask.
 *
 * Drawn as a connected flow rather than a card grid. The rule behind the
 * numbers is what makes it read as one cycle; without it this is eight
 * unrelated tiles. The rule is hidden below `md`, where the stages stack
 * into a single column and a horizontal line would cut across them.
 */
export function OrderCycle({
  section,
  stages,
}: {
  section: PageSection | undefined;
  stages: ContentBlock[];
}) {
  /* The heading copy is a database row. A page composed of ten sections
     should not 500 because one of them is missing, so an absent row hides
     this section the way an absent block list does. */
  if (!section || stages.length === 0) return null;

  return (
    <section className="relative overflow-hidden border-t border-line bg-surface section-y">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <SlideBackdrop
          variant="rings"
          className="scroll-drift top-auto -right-[15%] -bottom-1/2 hidden aspect-square h-[150%] w-auto opacity-[0.12] lg:block"
        />
      </div>

      <Container className="relative">
        <SectionHeading
          scroll
          eyebrow={section.eyebrow ?? undefined}
          title={section.title}
          description={section.description ?? undefined}
          action={
            section.ctaLabel ? (
              <ButtonLink
                href={section.ctaHref ?? "/track"}
                variant="secondary"
                size="lg"
              >
                {section.ctaLabel}
                <ArrowRight className="size-4" strokeWidth={2.2} />
              </ButtonLink>
            ) : undefined
          }
        />

        <StaggerIn
          as="ul"
          step={60}
          className="mt-12 grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-4"
        >
          {stages.map((stage, i) => {
            const Icon = iconByName(stage.icon);
            /* The connector runs from this chip to the next, so it is
               dropped on the final stage (a line trailing off the end would
               imply a ninth step) and at the end of each row of four, where
               the next stage is on the line below. Computed here rather than
               with an nth-child variant: the row width is a Tailwind
               breakpoint, and the two have to agree. */
            const connected = i < stages.length - 1 && (i + 1) % 4 !== 0;
            return (
              <li key={stage.title} className="relative">
                {connected && (
                  <span
                    aria-hidden
                    className="absolute top-6 -right-4 left-[3.5rem] hidden h-px bg-grad-accent opacity-45 lg:block"
                  />
                )}

                <div className="flex items-center gap-3">
                  <span className="relative z-10 grid size-12 shrink-0 place-items-center rounded-xl border border-line bg-surface-raised text-accent-text">
                    {Icon && <Icon className="size-5" strokeWidth={1.8} />}
                  </span>
                  {/* Sits above the connector and paints the section
                      background behind itself, so the rule stops at the
                      number instead of striking through it. */}
                  <span className="relative z-10 bg-surface pr-1.5 font-mono text-[0.6875rem] tracking-wider text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>

                <p className="mt-4 text-[1.0625rem] leading-snug font-semibold">
                  {stage.title}
                </p>
                <p className="mt-2 text-[0.875rem] leading-relaxed text-muted">
                  {stage.body}
                </p>
              </li>
            );
          })}
        </StaggerIn>
      </Container>
    </section>
  );
}
