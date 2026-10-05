/**
 * Solutions — served by the API from the `solutions` table.
 *
 * Solutions are programmes, not products: a buyer arrives with an outcome
 * ("kit 40 new joiners") rather than a SKU, so each entry leads with the
 * outcome and only then points at the collections it draws on.
 */

import { apiGet } from "@/lib/api";
import type { GarmentType } from "@/types";

export interface Solution {
  slug: string;
  name: string;
  /** The outcome, in the buyer's words. */
  outcome: string;
  description: string;
  /** What running this as a programme actually gets you. */
  includes: string[];
  /** Industries that buy this most (labels match /industries). */
  bestFor: string[];
  /** Collections the programme draws from. */
  draws: { label: string; href: string }[];
  cta: { label: string; href: string };
  garments: GarmentType[];
}

export async function getSolutions(): Promise<Solution[]> {
  return apiGet<Solution[]>("/solutions");
}

export async function solutionBySlug(
  slug: string,
): Promise<Solution | undefined> {
  try {
    return await apiGet<Solution>(`/solutions/${slug}`);
  } catch {
    return undefined;
  }
}
