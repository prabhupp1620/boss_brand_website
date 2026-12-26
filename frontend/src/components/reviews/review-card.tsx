import { BadgeCheck, MapPin } from "lucide-react";
import type { Review } from "@/data/reviews";
import { cn } from "@/lib/utils";
import { Stars } from "./stars";

/** "250 units · Corporate Uniforms" — only the parts that were filled in. */
function orderLine(review: Review) {
  return [
    review.quantity ? `${review.quantity.toLocaleString("en-IN")} units` : null,
    review.purpose,
  ]
    .filter(Boolean)
    .join(" · ");
}

export function ReviewCard({
  review,
  className,
}: {
  review: Review;
  className?: string;
}) {
  const meta = orderLine(review);

  return (
    <article
      className={cn(
        "flex h-full flex-col rounded-2xl border border-line bg-surface-raised p-5",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <Stars value={review.rating} />
        {review.isVerified && (
          /* Only shown when the reviewer's order reference resolved to an
             enquiry raised from their own email — see review_service._verify.
             The title explains it, because an unexplained badge is just
             decoration. */
          <span
            title="This reviewer gave an order reference that matches an enquiry on their email."
            className="flex items-center gap-1 rounded-full bg-signal-500/[0.1] px-2 py-0.5 text-[0.625rem] font-medium tracking-wider text-signal-600 uppercase dark:text-signal-400"
          >
            <BadgeCheck className="size-3" strokeWidth={2.2} />
            Verified order
          </span>
        )}
      </div>

      <p className="mt-3.5 flex-1 text-[0.9375rem] leading-relaxed text-foreground/85">
        {review.body}
      </p>

      <div className="mt-5 border-t border-line pt-3.5">
        <p className="text-[0.875rem] font-semibold">{review.name}</p>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[0.75rem] text-muted">
          {review.company && <span>{review.company}</span>}
          <span className="flex items-center gap-1">
            <MapPin className="size-3" strokeWidth={2} />
            {review.city}
          </span>
        </p>
        <p className="mt-2 text-[0.75rem] text-accent-text">
          {review.product}
          {meta && <span className="text-muted"> — {meta}</span>}
        </p>
      </div>
    </article>
  );
}
