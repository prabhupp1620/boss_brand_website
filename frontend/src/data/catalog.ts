/**
 * Homepage marketing content — served by the API.
 *
 * `STATS` used to carry a warning that three of its four figures were
 * unverified placeholders. That flag now lives in the database
 * (`site_settings.stats_are_placeholder`) and reaches the UI as
 * `statsArePlaceholder` from `getSiteSettings()`, alongside a per-stat
 * `pending` boolean. Clear each one as it is confirmed.
 */

import { apiGet } from "@/lib/api";
import type { Capability, ProcessStep, Stat } from "@/types";

export async function getCapabilities(): Promise<Capability[]> {
  return apiGet<Capability[]>("/capabilities");
}

export async function getProcess(): Promise<ProcessStep[]> {
  return apiGet<ProcessStep[]>("/process");
}

export async function getStats(): Promise<Stat[]> {
  return apiGet<Stat[]>("/stats");
}

export interface SiteSettings {
  statsArePlaceholder: boolean;
  projectsArePlaceholder: boolean;
  /** Optional: the clients table is newer than this interface. */
  clientsArePlaceholder?: boolean;
  policiesAreDraft: boolean;
  policyUpdated: string | null;
  /** Site-wide SEO copy; `site_url` stays in code as deployment config. */
  siteTitleDefault: string | null;
  siteTitleTemplate: string | null;
  siteDescription: string | null;
  siteKeywords: string[];
  homeJsonldDescription: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  twitterTitle: string | null;
  twitterDescription: string | null;
  /* Logo & favicon from the CRM. Blank = the built-in artwork. Optional
     because an API older than this field simply doesn't send them. */
  brandLogoUrl?: string | null;
  brandLogoDarkUrl?: string | null;
  brandShowWordmark?: boolean;
  brandFaviconUrl?: string | null;
  /** True while /about still carries its drafting scaffold. */
  aboutIsDraft?: boolean;
  /* The film that leads the banner carousel. A blank URL is not an error:
     the carousel simply starts on the first collection instead. */
  heroSlideVideoUrl?: string | null;
  heroSlideVideoPoster?: string | null;
  heroSlideVideoTitle?: string | null;
  heroSlideVideoBlurb?: string | null;
  heroSlideVideoLabel?: string | null;
  heroSlideVideoHref?: string | null;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  return apiGet<SiteSettings>("/settings");
}
