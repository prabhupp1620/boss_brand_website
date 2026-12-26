import type { Metadata } from "next";
import { MessageSquareQuote } from "lucide-react";
import { getReviews, getReviewSummary, type Review } from "@/data/reviews";
import { getProducts } from "@/data/products";
import { getSession } from "@/lib/session";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { StaggerIn } from "@/components/ui/stagger-in";
import { ReviewCard } from "@/components/reviews/review-card";
import { ReviewForm } from "@/components/reviews/review-form";
import { Stars } from "@/components/reviews/stars";
import { FaqJsonLd, FaqSection } from "@/components/ui/faq-section";
import { getFaqs, getPageCopy, sectionOr } from "@/data/site";

export const metadata: Metadata = {
  title: "Customer reviews",
  description:
    "Reviews from buyers who have ordered uniforms, gifting and bulk apparel from Boss Brand — with the city, product and quantity they ordered.",
  alternates: { canonical: "/reviews" },
};

/**
 * Review structured data.
 *
 * Only emitted once there is something to describe. An `AggregateRating` with
 * a count of zero is a markup error, and one built from unpublished rows
 * would be a claim we can't stand behind.
 */
function reviewJsonLd(reviews: Review[], average: number, total: number) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "BossBrand",
    aggregateRating: {
      "@type": "AggregateRating",
      ratingValue: average.toFixed(1),
      reviewCount: total,
      bestRating: 5,
      worstRating: 1,
    },
    review: reviews.slice(0, 10).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.name },
      reviewRating: {
        "@type": "Rating",
        ratingValue: r.rating,
        bestRating: 5,
        worstRating: 1,
      },
      reviewBody: r.body,
      ...(r.publishedAt ? { datePublished: r.publishedAt.slice(0, 10) } : {}),
    })),
  };
}

export default async function ReviewsPage() {
  const [reviews, summary, products, account, faqs, copy] = await Promise.all([
    getReviews(60),
    getReviewSummary(),
    getProducts(),
    getSession(),
    getFaqs("reviews"),
    getPageCopy("reviews"),
  ]);
  const hero = sectionOr(copy["page.reviews.hero"], {
    title: "What buyers say after",
    highlight: "the cartons arrive",
    description:
      "Every review here was left by a customer and checked by our team before it went up. We publish the critical ones too.",
  });
  const formCopy = sectionOr(copy["reviews.form"], {
    title: "Leave a review",
    description: "Ordered from us? Tell the next buyer what they should know.",
  });

  const hasReviews = reviews.length > 0 && summary.average !== null;

  return (
    <>
      {hasReviews && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(
              reviewJsonLd(reviews, summary.average as number, summary.total),
            ),
          }}
        />
      )}

      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Reviews" }]}
        title={hero.title}
        highlight={hero.highlight ?? undefined}
        standfirst={hero.description ?? undefined}
        pattern="halftone"
      >
        {hasReviews && (
          <div className="mt-8 flex flex-wrap items-center gap-x-4 gap-y-2">
            <Stars value={summary.average as number} />
            <span className="text-[0.9375rem] font-medium">
              {(summary.average as number).toFixed(1)} out of 5
            </span>
            <span className="text-[0.875rem] text-muted">
              from {summary.total} published {summary.total === 1 ? "review" : "reviews"}
            </span>
          </div>
        )}
      </PageHero>

      <section className="bg-background section-y">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16">
            {/* ---- The reviews ------------------------------------- */}
            <div>
              {hasReviews ? (
                <StaggerIn
                  step={70}
                  className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2"
                >
                  {reviews.map((review) => (
                    <ReviewCard key={review.reference} review={review} />
                  ))}
                </StaggerIn>
              ) : (
                /* No invented reviews, and no empty grid pretending to be
                   one. The same discipline the client logos are held to. */
                <div className="rounded-3xl border border-dashed border-line-strong bg-surface-raised p-10 text-center">
                  <MessageSquareQuote
                    className="mx-auto size-9 text-muted"
                    strokeWidth={1.6}
                  />
                  <h2 className="mt-4 text-xl">No reviews published yet</h2>
                  <p className="mx-auto mt-3 max-w-sm text-[0.9375rem] leading-relaxed text-muted">
                    We would rather show none than show reviews we wrote
                    ourselves. If you have ordered from us, yours would be the
                    first.
                  </p>
                </div>
              )}
            </div>

            {/* ---- Leave one -------------------------------------- */}
            <div className="lg:sticky lg:top-24 lg:self-start">
              <div className="rounded-3xl border border-line bg-surface p-6 sm:p-7">
                <h2 className="text-2xl">{formCopy.title}</h2>
                {formCopy.description && (
                  <p className="mt-2.5 text-[0.875rem] leading-relaxed text-muted">
                    {formCopy.description}
                  </p>
                )}
                <div className="mt-6">
                  <ReviewForm products={products} account={account} />
                </div>
              </div>
            </div>
          </div>
        </Container>
      </section>

      <FaqJsonLd faqs={faqs} />
      <FaqSection faqs={faqs} section={copy["reviews.faq"]} />
    </>
  );
}
