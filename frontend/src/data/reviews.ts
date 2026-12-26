/**
 * Customer reviews — served by the API from the `reviews` table.
 *
 * `/reviews` only ever returns rows a human has published; nothing is
 * filtered here, because a filter on this side would be a filter a caller
 * could forget. A review submitted on the site is `pending` until someone
 * publishes it from the back office.
 *
 * The public shape carries no email and no moderation state — see
 * `ReviewOut` in the API. What's here is exactly what may be rendered.
 */

import { apiGet } from "@/lib/api";

export interface Review {
  /** REV-XXXXXX. The React key, and what to quote when chasing a review. */
  reference: string;
  name: string;
  company: string | null;
  city: string;
  /** The catalogue product's name, or whatever the reviewer typed. */
  product: string;
  quantity: number | null;
  /** Why they bought — "Corporate Uniforms", "Event Merchandise", … */
  purpose: string | null;
  rating: number;
  body: string;
  /**
   * True only when the reviewer gave an order reference that resolves to a
   * real enquiry raised from their own email. Nobody can set this by ticking
   * a box, which is what makes the badge worth showing.
   */
  isVerified: boolean;
  publishedAt: string | null;
}

export interface ReviewSummary {
  total: number;
  /** Mean rating across published reviews; null when there are none. */
  average: number | null;
}

export async function getReviews(limit = 12): Promise<Review[]> {
  try {
    return await apiGet<Review[]>("/reviews", { query: { page_size: limit } });
  } catch {
    /* A marketing section is not worth a 500 on the homepage. An empty list
       renders nothing, which is the same as having no reviews yet. */
    return [];
  }
}

export async function getReviewSummary(): Promise<ReviewSummary> {
  try {
    return await apiGet<ReviewSummary>("/reviews/summary");
  } catch {
    return { total: 0, average: null };
  }
}
