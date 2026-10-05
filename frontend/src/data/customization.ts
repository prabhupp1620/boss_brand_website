/**
 * Branding methods — served by the API from `branding_methods`.
 *
 * One table backs two surfaces: the cards on /customization (summary,
 * bestFor, notes) and the checkboxes on the quote form (`formLabel`). A
 * method with no `summary` is form-only and is filtered out here.
 */

import { apiGet } from "@/lib/api";
import type { GarmentType } from "@/types";

export interface BrandingMethod {
  slug: string;
  name: string;
  summary: string;
  bestFor: string[];
  notes: { label: string; value: string }[];
  /** Silhouette used for the method's illustration. */
  garment: GarmentType;
  /** Exact checkbox label on the quote form; null when not offered there. */
  formLabel: string | null;
}

export async function getBrandingMethods(): Promise<BrandingMethod[]> {
  return apiGet<BrandingMethod[]>("/branding-methods", {
    query: { documented: true },
  });
}

/** Every method the quote form offers, including those with no page copy. */
export async function getQuoteBrandingLabels(): Promise<string[]> {
  const methods = await apiGet<BrandingMethod[]>("/branding-methods");
  return methods
    .map((method) => method.formLabel)
    .filter((label): label is string => Boolean(label));
}

/**
 * Branding slug -> the exact checkbox label the quote form posts.
 *
 * /customization links to /quote?branding=<slug>, and the form pre-ticks the
 * matching box. Both sides now come from the same rows, so they cannot drift
 * the way three hand-maintained lists did.
 */
export async function getBrandingLabelsBySlug(): Promise<Record<string, string>> {
  const methods = await apiGet<BrandingMethod[]>("/branding-methods");
  return Object.fromEntries(
    methods
      .filter((m) => m.formLabel)
      .map((m) => [m.slug, m.formLabel as string]),
  );
}
