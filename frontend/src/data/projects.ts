/**
 * Our Work — served by the API from the `projects` table.
 *
 * Spec §23 forbids publishing fake case studies. The seeded rows are
 * bracketed placeholders and `projectsArePlaceholder` (from
 * `getSiteSettings()`) stays true until real work replaces them — the page
 * renders a visible notice while it is set.
 *
 * To publish real work:
 *   1. Replace the rows in the `projects` table.
 *   2. Set `site_settings.projects_are_placeholder` to 'false'.
 */

import { apiGet } from "@/lib/api";
import type { GarmentType } from "@/types";

export interface Project {
  id: string;
  /** Client name, or industry alone where the client can't be named. */
  client: string;
  sector: string;
  /** The six fields spec §23 asks each project to show. */
  requirement: string;
  products: string;
  quantity: string;
  customization: string;
  result: string;
  garment: GarmentType;
}

export async function getProjects(sector?: string): Promise<Project[]> {
  return apiGet<Project[]>("/projects", { query: { sector } });
}

/** Filter set, derived from the projects that actually exist. */
export async function getProjectSectors(): Promise<string[]> {
  return apiGet<string[]>("/projects/sectors");
}
