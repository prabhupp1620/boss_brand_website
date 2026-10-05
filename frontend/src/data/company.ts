/**
 * Company contact details — served by the API from `company_profile`, which
 * holds exactly one row. Header, footer, mobile drawer and the contact page
 * all read it, so there is still exactly one place to change a number.
 */

import { apiGet } from "@/lib/api";

export interface Company {
  name: string;
  descriptor: string;
  tagline: string;
  phone: string;
  /** E.164, for tel: and wa.me links. */
  phoneRaw: string;
  whatsapp: string;
  email: string;
  website: string;
  city: string;
  region: string;
  country: string;
  /** "Bengaluru, Karnataka, India" — composed by the API. */
  location: string;
  hours: { days: string; time: string }[];
  /** What the sales desk actually handles. */
  handles: string[];
  /** Footer social links, from `company_profile.socials`. */
  socials: { label: string; href: string }[];
}

export async function getCompany(): Promise<Company> {
  return apiGet<Company>("/company");
}
