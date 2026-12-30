import { ArrowRight, Check } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { StaggerIn } from "@/components/ui/stagger-in";
import { ButtonLink } from "@/components/ui/button";
import { iconByName } from "@/lib/icons";
import type { ContentBlock, PageSection } from "@/data/site";
import { SlideBackdrop } from "./slide-backdrop";
import { TileBackdrop } from "@/components/ui/tile-backdrop";

/**
 * The answer half of the pair.
 *
 * Its blocks are written to line up one-for-one with the failures in the
 * section above — same order, same subject, opposite outcome — so a reader
 * scrolling from one to the other sees the rebuttal land on the point that
 * was just made. Keep that correspondence if either list is edited; break
 * it and this becomes a generic benefits grid.
 *
 * This is where the accent colour returns after the cold section before it.
 */
export function DeservesBetter({
  section,
  blocks,
}: {
  section: PageSection | undefined;
  blocks: ContentBlock[];
}) {
  /* The heading copy is a database row. A page composed of ten sections
     should not 500 because one of them is missing, so an absent row hides
     this section the way an absent block list does. */
  if (!section || blocks.length === 0) return null;

  return (
    <section className="relative overflow-hidden bg-background bg-wash section-y">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <SlideBackdrop
          variant="ribbons"
          className="scroll-drift -top-1/3 -left-1/4 hidden aspect-square h-[165%] w-auto opacity-[0.14] lg:block"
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
              <ButtonLink href={section.ctaHref ?? "/quote"} size="lg">
                {section.ctaLabel}
                <ArrowRight className="size-4" strokeWidth={2.2} />
              </ButtonLink>
            ) : undefined
          }
        />

        <StaggerIn
          as="ul"
          step={70}
          className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {blocks.map((block) => {
            const Icon = iconByName(block.icon);
            return (
              <li key={block.title}>
                <div className="group/ans group/tile relative flex h-full gap-4 overflow-hidden rounded-2xl border border-line bg-surface-raised p-5 transition-colors duration-500 ease-[var(--ease-out-expo)] hover:border-accent/45">
                  <TileBackdrop image={block.imageUrl} icon={Icon} />
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 origin-bottom scale-y-0 bg-accent/[0.06] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/ans:scale-y-100"
                  />

                  <span className="relative grid size-10 shrink-0 place-items-center rounded-lg bg-accent/[0.1] text-accent-text transition-all duration-500 ease-[var(--ease-out-expo)] group-hover/ans:bg-grad-accent group-hover/ans:text-accent-foreground">
                    {Icon ? (
                      <Icon className="size-[1.15rem]" strokeWidth={1.9} />
                    ) : (
                      <Check className="size-[1.15rem]" strokeWidth={2.4} />
                    )}
                    <span className="absolute -right-1 -bottom-1 grid size-4 place-items-center rounded-full bg-signal-500 text-white">
                      <Check className="size-2.5" strokeWidth={3.4} />
                    </span>
                  </span>

                  <div className="relative min-w-0">
                    <p className="text-[0.9375rem] leading-snug font-semibold">
                      {block.title}
                    </p>
                    <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted">
                      {block.body}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </StaggerIn>
      </Container>
    </section>
  );
}
