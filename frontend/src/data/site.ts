/**
 * Page copy — served by the API.
 *
 * Headings, standfirsts and CTA bands live in `page_sections`, keyed by a
 * dotted name ("home.cta", "page.solutions.hero"). The repeated cards under a
 * section — trust pillars, promises, programme points — live in
 * `content_blocks`, keyed by the same convention.
 *
 * `getPageSection` throws when a key is missing rather than rendering an empty
 * heading: a silent blank on a marketing page is worse than a loud failure.
 */

import { apiGet } from "@/lib/api";

export interface PageSection {
  key: string;
  eyebrow: string | null;
  title: string;
  /** Second half of a two-tone headline, rendered in the accent colour. */
  highlight: string | null;
  description: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  note: string | null;
}

export interface ContentBlock {
  section: string;
  /** A lucide icon name; resolve it with `iconByName` from @/lib/icons. */
  icon: string | null;
  title: string | null;
  body: string | null;
}

export interface Faq {
  page: string;
  question: string;
  answer: string;
}

export async function getPageSection(key: string): Promise<PageSection> {
  return apiGet<PageSection>(`/page-sections/${key}`);
}

/** Every section under a prefix, as a map — one call per page, not per block. */
export async function getPageSections(
  prefix: string,
): Promise<Record<string, PageSection>> {
  const sections = await apiGet<PageSection[]>("/page-sections", {
    query: { prefix },
  });
  return Object.fromEntries(sections.map((s) => [s.key, s]));
}

export async function getContentBlocks(section: string): Promise<ContentBlock[]> {
  return apiGet<ContentBlock[]>("/content-blocks", { query: { section } });
}

export async function getFaqs(page: string): Promise<Faq[]> {
  return apiGet<Faq[]>("/faqs", { query: { page } });
}
