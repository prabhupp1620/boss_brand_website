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
 *
 * The rest read the map from `getPageSections` / `getPageCopy` and pass each
 * row through `sectionOr` with the copy the page shipped with, so a row that
 * is missing (a database the migration has not reached) or switched off in
 * the CRM puts the original wording back instead of breaking the page.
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
  /** Tile background uploaded in the CRM; absent/null = icon backdrop. */
  imageUrl?: string | null;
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

/**
 * A page's own sections plus its hero, in one map: `track.*` and
 * `page.track.*` together. `page` is the key segment ("track", "ourwork").
 */
export async function getPageCopy(
  page: string,
): Promise<Record<string, PageSection>> {
  const [sections, heroes] = await Promise.all([
    getPageSections(`${page}.`),
    getPageSections(`page.${page}.`),
  ]);
  return { ...sections, ...heroes };
}

/** The copy a section shows when it has no row. Only `title` is required. */
export type SectionDefaults = Partial<Omit<PageSection, "key">> & {
  title: string;
};

/**
 * The row if there is one, otherwise the built-in copy.
 *
 * All or nothing on purpose: a row that exists is used as written, so a field
 * cleared in the CRM stays cleared rather than reverting to the default.
 */
export function sectionOr(
  section: PageSection | undefined,
  defaults: SectionDefaults,
): PageSection {
  if (section) return section;
  return {
    key: "",
    eyebrow: null,
    highlight: null,
    description: null,
    ctaLabel: null,
    ctaHref: null,
    note: null,
    ...defaults,
  };
}

/**
 * Fill `{name}` placeholders in CRM copy with live values — a SKU count, the
 * company's city. Unknown names are left as typed so a typo shows up on the
 * page rather than vanishing.
 */
export function fillTokens(
  text: string | null,
  values: Record<string, string | number>,
): string | null {
  if (text === null) return null;
  return text.replace(/\{(\w+)\}/g, (match, name: string) =>
    Object.hasOwn(values, name) ? String(values[name]) : match,
  );
}

export async function getContentBlocks(section: string): Promise<ContentBlock[]> {
  return apiGet<ContentBlock[]>("/content-blocks", { query: { section } });
}

export async function getFaqs(page: string): Promise<Faq[]> {
  return apiGet<Faq[]>("/faqs", { query: { page } });
}
