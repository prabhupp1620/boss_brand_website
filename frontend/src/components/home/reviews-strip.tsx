import { ArrowRight, PenLine } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { StaggerIn } from "@/components/ui/stagger-in";
import { ButtonLink } from "@/components/ui/button";
import { ReviewCard } from "@/components/reviews/review-card";
import { Stars } from "@/components/reviews/stars";
import type { Review, ReviewSummary } from "@/data/reviews";
import type { PageSection } from "@/data/site";
import { cn } from "@/lib/utils";

/**
 * Reviews on the homepage.
 *
 * Renders nothing until a real review has been published — the same rule the
 * client logos are held to, and for the same reason: an empty testimonials
 * band with three invented quotes in it is the single most common lie on a
 * B2B site, and one real review is worth more than six written in-house.
 *
 * Three at most. The rest live on /reviews, where the form is.
 */
export function ReviewsStrip({
  section,
  reviews,
  summary,
}: {
  section: PageSection | undefined;
  reviews: Review[];
  summary: ReviewSummary;
}) {
  /* The heading copy is a database row. A page composed of ten sections
     should not 500 because one of them is missing, so an absent row hides
     this section the way an absent block list does. */
  if (!section || reviews.length === 0 || summary.average === null) {
    return null;
  }

  const shown = reviews.slice(0, 3);

  return (
    <section className="bg-background section-y">
      <Container>
        <SectionHeading
          scroll
          eyebrow={section.eyebrow ?? undefined}
          title={section.title}
          description={section.description ?? undefined}
          action={
            <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
              <span className="flex items-center gap-2.5 rounded-full border border-line-strong px-4 py-2.5">
                <Stars value={summary.average} size="sm" />
                <span className="tabular text-[0.8125rem] font-medium">
                  {summary.average.toFixed(1)}
                </span>
                <span className="text-[0.8125rem] text-muted">
                  · {summary.total}{" "}
                  {summary.total === 1 ? "review" : "reviews"}
                </span>
              </span>
              <ButtonLink
                href={section.ctaHref ?? "/reviews"}
                variant="secondary"
              >
                {section.ctaLabel ?? "Read all reviews"}
                <ArrowRight className="size-4" strokeWidth={2.2} />
              </ButtonLink>
            </div>
          }
        />

        {/* Three columns only when there are three reviews. A lone card in a
            3-up grid sits in the left third with two empty columns beside it,
            which reads as "two of these failed to load". */}
        <StaggerIn
          step={80}
          className={cn(
            "mx-auto mt-12 grid gap-4",
            shown.length === 1 && "max-w-xl",
            shown.length === 2 && "max-w-4xl md:grid-cols-2",
            shown.length >= 3 && "md:grid-cols-2 lg:grid-cols-3",
          )}
        >
          {shown.map((review) => (
            <ReviewCard key={review.reference} review={review} />
          ))}
        </StaggerIn>

        <div className="mt-6 flex justify-center">
          <Link
            href="/reviews"
            className="group inline-flex items-center gap-2 text-sm font-medium text-foreground"
          >
            <PenLine className="size-4 text-accent-text" strokeWidth={1.9} />
            Ordered from us? Leave a review
            <span className="grid size-8 place-items-center rounded-full border border-line-strong transition-all duration-300 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground">
              <ArrowRight className="size-3.5" strokeWidth={2.2} />
            </span>
          </Link>
        </div>
      </Container>
    </section>
  );
}
