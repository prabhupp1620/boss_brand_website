/**
 * The option lists the enquiry forms offer.
 *
 * These live in code rather than the database on purpose: the API stores
 * whatever string is posted (`purpose`, `state`, `language` are all plain
 * VARCHARs, not ENUMs), so editing a list here can never produce a 422 on a
 * live form. The product category list is the exception — it comes from
 * `collections` via the API, because that one must stay in step with what is
 * actually sold.
 *
 * `PURPOSES` is shared by the quote form and the review form so "what was it
 * for" means the same thing on both sides. Reviews and enquiries become
 * comparable the moment they use one vocabulary; two near-identical lists
 * would make that join impossible.
 */

export const PURPOSES = [
  "Corporate gifting",
  "Event",
  "Employee uniform",
  "Corporate or business",
  "School or college uniform",
  "Hospital uniform",
  "Resell or wholesale",
  "NGO",
  "Personal use",
  "Others",
] as const;

/**
 * Languages we can actually hold a conversation in.
 *
 * Asked because a Bengaluru factory quoting a Chennai buyer in English when
 * they would rather have Tamil is a lost order, not a preference. Keep this
 * honest: only add a language somebody on the team actually speaks.
 */
export const LANGUAGES = [
  "English",
  "Hindi",
  "Kannada",
  "Tamil",
  "Telugu",
  "Malayalam",
  "Marathi",
  "Gujarati",
  "Bengali",
  "Punjabi",
  "Other",
] as const;

/** States and union territories, for routing an enquiry by region. */
export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  // Union territories, after the states.
  "Andaman & Nicobar Islands",
  "Chandigarh",
  "Dadra & Nagar Haveli and Daman & Diu",
  "Delhi",
  "Jammu & Kashmir",
  "Ladakh",
  "Lakshadweep",
  "Puducherry",
  // Everything else. The catalogue ships internationally on request, and an
  // enquiry from Dubai should not have to pick a wrong Indian state.
  "Outside India",
] as const;

/**
 * The floor, in units.
 *
 * Shown as a hint and warned about inline, but NOT enforced as a hard block:
 * a buyer asking for 60 is a conversation worth having, and a form that
 * refuses them either loses the lead or teaches them to type 100 and sort it
 * out on the phone. Sales sees the real number either way.
 */
export const MIN_ORDER_UNITS = 100;
