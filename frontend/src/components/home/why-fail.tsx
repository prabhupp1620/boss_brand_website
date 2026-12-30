import { X } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { StaggerIn } from "@/components/ui/stagger-in";
import { iconByName } from "@/lib/icons";
import type { ContentBlock, PageSection } from "@/data/site";
import { SlideBackdrop } from "./slide-backdrop";
import { TileBackdrop } from "@/components/ui/tile-backdrop";

/**
 * The problem half of the problem/answer pair.
 *
 * Deliberately styled cold — muted ink, a struck-through marker on each
 * card, no accent fill. The answer section immediately after it is the one
 * that carries the brand colour, so the two read as a before and an after
 * rather than as ten cards in a row. If this section ever looks as
 * appealing as the next one, the pair has stopped working.
 *
 * Nothing here names a competitor. Each failure is a process failure anyone
 * in the trade will recognise, which is what makes it persuasive rather
 * than merely negative.
 */
export function WhyFail({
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
    <section className="relative overflow-hidden border-t border-line bg-surface section-y">
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <SlideBackdrop
          variant="halftone"
          className="scroll-drift -top-1/4 -right-1/4 hidden aspect-square h-[150%] w-auto opacity-[0.1] lg:block"
        />
      </div>

      <Container className="relative">
        <SectionHeading
          scroll
          eyebrow={section.eyebrow ?? undefined}
          title={section.title}
          description={section.description ?? undefined}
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
                <div className="group/tile relative flex h-full gap-4 overflow-hidden rounded-2xl border border-line bg-surface-raised/70 p-5">
                  <TileBackdrop image={block.imageUrl} icon={Icon} tone="muted" />
                  <span className="relative grid size-10 shrink-0 place-items-center rounded-lg bg-foreground/[0.05] text-muted">
                    {Icon ? (
                      <Icon className="size-[1.15rem]" strokeWidth={1.8} />
                    ) : (
                      <X className="size-[1.15rem]" strokeWidth={2} />
                    )}
                    {/* A small cross pinned to the chip, so the card reads as
                        a failure at a glance without turning the whole thing
                        red. */}
                    <span className="absolute -right-1 -bottom-1 grid size-4 place-items-center rounded-full bg-red-500/90 text-white">
                      <X className="size-2.5" strokeWidth={3.2} />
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
