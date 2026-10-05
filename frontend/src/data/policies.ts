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
}

export interface Policy {
  slug: string;
  title: string;
  /** One-line description used in metadata and the page standfirst. */
  summary: string;
  sections: PolicySection[];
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
