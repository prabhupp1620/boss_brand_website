/**
 * Header and footer menus — served by the API from `nav_items`.
 *
 * Items flagged `pending` have no page yet. The header renders those as
 * visibly "coming soon" rather than shipping a link to a 404.
 */

import { apiGet } from "@/lib/api";

export interface NavLink {
  label: string;
  href: string;
  description?: string;
}

export interface NavItem {
  label: string;
  href?: string | null;
  /** When present, the header renders a mega-menu panel on hover/focus. */
  panel?: {
    columns: { heading: string; links: NavLink[] }[];
    feature?: { title: string; body: string; href: string; cta: string };
  } | null;
  pending?: boolean;
}

export interface FooterGroup {
  heading: string;
  links: NavLink[];
}

export interface Navigation {
  primary: NavItem[];
  footer: FooterGroup[];
}

export async function getNavigation(): Promise<Navigation> {
  return apiGet<Navigation>("/navigation");
}
