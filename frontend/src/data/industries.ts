/**
 * Industries — served by the API from the `industries` table.
 *
 * `needs` maps each industry to the collections it actually buys from, so the
 * cards link somewhere real rather than to a stub.
 */

import { apiGet } from "@/lib/api";
import type { GarmentType } from "@/types";

export interface Industry {
  slug: string;
  name: string;
  description: string;
  garment: GarmentType;
  needs: { label: string; href: string }[];
}

export async function getIndustries(): Promise<Industry[]> {
  return apiGet<Industry[]>("/industries");
}

export async function industryBySlug(
  slug: string,
): Promise<Industry | undefined> {
  try {
    return await apiGet<Industry>(`/industries/${slug}`);
  } catch {
    return undefined;
  }
}
