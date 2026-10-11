/**
 * Policy pages — served by the API from the `policies` table.
 *
 * ⚠️ DRAFT CONTENT — NOT LEGAL ADVICE.
 *
 * Anything that is a business decision rather than a description — return
 * windows, payment terms, cancellation cut-offs, retention periods — is still
 * a `[bracketed]` placeholder in the stored copy, because only BossBrand can
 * set it. `policiesAreDraft` (from `getSiteSettings()`) keeps the notice up
 * and the pages out of the index until that work is done.
 *
 * Before publishing:
 *   1. Fill every [bracketed] value in the `policies` rows.
 *   2. Have the result reviewed for Indian consumer and data-protection law
 *      (incl. the DPDP Act).
 *   3. Set `site_settings.policies_are_draft` to 'false' and
 *      `site_settings.policy_updated` to the review date.
 */

import { apiGet } from "@/lib/api";

export interface PolicySection {
  id: string;
  heading: string;
  /** Paragraphs. */
  body?: string[];
  /** Optional bulleted points rendered after the paragraphs. */
  list?: string[];
  /**
   * Paragraphs rendered AFTER the list. Legal copy often qualifies the points
   * above it; keeping these out of `body` stops them being read as an
   * introduction to the list instead of a caveat on it.
   */
  note?: string[];
}

export interface Policy {
  slug: string;
  title: string;
  /** One-line description used in metadata and the page standfirst. */
  summary: string;
  sections: PolicySection[];
  /**
   * True while this policy is still a drafting scaffold: the page shows the
   * review banner and stays out of the search index. Per policy, so a
   * finished one can go live while its siblings are still being written.
   */
  isDraft: boolean;
  /** "Last updated" text; null falls back to the site-wide setting. */
  updatedLabel?: string | null;
  /**
   * Closing note for the document as a whole — rendered after the last
   * section, above a rule and in italics. This is where a "not legal advice,
   * have this reviewed" paragraph belongs; it qualifies the whole policy
   * rather than any single section.
   */
  disclaimer?: string[] | null;
}

export async function getPolicies(): Promise<Policy[]> {
  return apiGet<Policy[]>("/policies");
}

export async function policyBySlug(slug: string): Promise<Policy | undefined> {
  try {
    return await apiGet<Policy>(`/policies/${slug}`);
  } catch {
    return undefined;
  }
}
