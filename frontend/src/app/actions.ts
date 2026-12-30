"use server";

/**
 * Form handlers for /contact and /quote.
 *
 * These now POST to the Boss Brand API, which stores the enquiry and returns
 * the reference (RFQ-XXXXXX / BB-XXXXXX). The API is the authority on
 * validation — it re-resolves the basket against the catalogue and rejects
 * anything it cannot substantiate — but the cheap field checks stay here so a
 * typo comes back instantly, attached to the field, without a round trip.
 *
 * Validation lives server-side on purpose: Server Actions are reachable by
 * direct POST, so client-side checks alone are not a control.
 */

import { apiPost } from "@/lib/api";
import type { FormState } from "@/lib/form-state";
import { todayInIndia } from "@/lib/utils";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function text(data: FormData, key: string) {
  const v = data.get(key);
  return typeof v === "string" ? v.trim() : "";
}

/** Collects submitted values so a failed submit doesn't wipe the form. */
function collect(data: FormData, keys: string[]) {
  return Object.fromEntries(keys.map((k) => [k, text(data, k)]));
}

function requireFields(
  values: Record<string, string>,
  rules: { name: string; label: string; email?: boolean; min?: number }[],
) {
  const errors: Record<string, string> = {};
  for (const rule of rules) {
    const value = values[rule.name] ?? "";
    if (!value) {
      errors[rule.name] = `${rule.label} is required.`;
    } else if (rule.email && !EMAIL.test(value)) {
      errors[rule.name] = "Enter a valid email address.";
    } else if (rule.min && value.length < rule.min) {
      errors[rule.name] = `${rule.label} must be at least ${rule.min} characters.`;
    }
  }
  return errors;
}

/* ------------------------------------------------------------- contact */

const CONTACT_FIELDS = ["name", "company", "email", "phone", "topic", "message"];

export async function submitContact(
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  const values = collect(data, CONTACT_FIELDS);
  const errors = requireFields(values, [
    { name: "name", label: "Name" },
    { name: "company", label: "Company" },
    { name: "email", label: "Work email", email: true },
    { name: "message", label: "Message", min: 10 },
  ]);

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, values };
  }

  const result = await apiPost<{ reference: string }>("/contacts", {
    name: values.name,
    company: values.company,
    email: values.email,
    phone: values.phone,
    topic: values.topic,
    message: values.message,
    // Honeypot: the API discards bot submissions and returns a fake
    // reference, so a bot is never told it was caught.
    website: text(data, "website"),
    sourcePage: "/contact",
    ...attribution(data),
  });

  if (!result.ok) {
    return { ok: false, errors: {}, values, message: result.message };
  }

  return {
    ok: true,
    errors: {},
    values: {},
    reference: result.data.reference,
    message: "Thanks — we'll reply within one business day.",
  };
}

/* --------------------------------------------------------------- quote */

const QUOTE_FIELDS = [
  "name",
  "company",
  "email",
  "phone",
  "productCategory",
  "state",
  "city",
  "quantity",
  "purpose",
  "language",
  "deadline",
  "notes",
  "basket",
];

/**
 * Attribution the form carries in hidden inputs (see `Attribution` in
 * components/forms/field.tsx). Passed straight through: the API decides what
 * is storable, and every one of these is a column on the enquiry.
 */
const ATTRIBUTION_FIELDS = [
  "intent",
  "prefillProduct",
  "prefillQty",
  "prefillBranding",
  "utmSource",
  "utmMedium",
  "utmCampaign",
  "referrer",
];

function attribution(data: FormData) {
  return Object.fromEntries(
    ATTRIBUTION_FIELDS.map((key) => [key, text(data, key)]).filter(
      ([, value]) => value !== "",
    ),
  );
}

interface BasketLine {
  productSlug: string;
  colourName?: string;
  colourHex?: string;
  quantities?: Record<string, number>;
}

/** Design tokens from the studio: 32 hex/alnum chars each, at most 10. */
function parseDesignTokens(raw: string | undefined): string[] {
  try {
    const parsed: unknown = JSON.parse(raw || "[]");
    if (!Array.isArray(parsed)) return [];
    const tokens = parsed.filter(
      (t): t is string => typeof t === "string" && /^[A-Za-z0-9]{32}$/.test(t),
    );
    return [...new Set(tokens)].slice(0, 10);
  } catch {
    return [];
  }
}

/** The basket is a localStorage value, so treat it as untrusted input. */
function parseBasket(raw: string): BasketLine[] {
  try {
    const parsed: unknown = JSON.parse(raw || "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (line): line is BasketLine =>
        typeof line === "object" && line !== null && "productSlug" in line,
    );
  } catch {
    return [];
  }
}

export async function submitQuote(
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  const values = collect(data, QUOTE_FIELDS);
  const errors = requireFields(values, [
    { name: "name", label: "Name" },
    { name: "company", label: "Company" },
    { name: "email", label: "Work email", email: true },
    { name: "phone", label: "Phone" },
    { name: "state", label: "State" },
    { name: "city", label: "City" },
    { name: "purpose", label: "Purpose" },
  ]);

  /* Quantity is required and must be a positive whole number. Being BELOW
     the 100-unit minimum is deliberately not an error — see MIN_ORDER_UNITS
     in lib/enquiry-options.ts for why the form warns instead of refusing. */
  const quantity = values.quantity ? Number(values.quantity) : null;
  if (quantity === null) {
    errors.quantity = "Quantity is required.";
  } else if (!Number.isInteger(quantity) || quantity < 1) {
    errors.quantity = "Enter a quantity as a whole number.";
  }

  /* `destination` is NOT NULL on the API and is what /track and the
     back-office list render, so it is composed from the parts rather than
     dropped. The parts are stored alongside it for filtering and routing. */
  const destination = [values.city, values.state].filter(Boolean).join(", ");

  // Branding methods arrive as repeated checkbox values.
  const branding = data
    .getAll("branding")
    .filter((v): v is string => typeof v === "string");

  /* The `min` on the date input only greys out past days in the picker —
     a Server Action is reachable by direct POST, so the rule is enforced
     here too. Empty stays valid: the field is optional.

     String comparison is safe and exact for `YYYY-MM-DD`, and avoids the
     timezone drift that `new Date(...)` introduces by parsing a bare date as
     UTC midnight. Anything that is not a real date is rejected outright
     rather than silently passed to the API. */
  const deadline = values.deadline ?? "";
  if (deadline) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
      errors.deadline = "Enter a valid date.";
    } else if (deadline < todayInIndia()) {
      errors.deadline = "Pick today or a later date.";
    }
  }

  const basket = parseBasket(values.basket);

  if (basket.length === 0 && (values.notes ?? "").length < 10) {
    errors.notes =
      "Add products to your enquiry, or describe what you need here (10+ characters).";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, values };
  }

  const result = await apiPost<{
    reference: string;
    lineCount: number;
    totalUnits: number;
  }>("/quotes", {
    name: values.name,
    company: values.company,
    email: values.email,
    phone: values.phone,
    destination,
    productCategory: values.productCategory || null,
    state: values.state,
    city: values.city,
    quantity,
    purpose: values.purpose,
    language: values.language || null,
    deadline: values.deadline,
    notes: values.notes,
    branding,
    basket,
    designTokens: parseDesignTokens(text(data, "designTokens")),
    website: text(data, "website"),
    sourcePage: "/quote",
    ...attribution(data),
  });

  if (!result.ok) {
    return { ok: false, errors: {}, values, message: result.message };
  }

  return {
    ok: true,
    errors: {},
    values: {},
    reference: result.data.reference,
    message: "Quote request received — costed options back within six hours.",
  };
}

/* -------------------------------------------------------------- review */

const REVIEW_FIELDS = [
  "name",
  "company",
  "city",
  "email",
  "product",
  "quantity",
  "purpose",
  "rating",
  "orderReference",
  "body",
];

/**
 * A review submission.
 *
 * Nothing posted here reaches the website directly: the API stores it as
 * `pending` and it only appears once someone publishes it. The success copy
 * says so, because a review that vanishes on submit reads as a broken form.
 *
 * `orderReference` is optional and is the only route to the verified badge —
 * the API checks it against the enquiry raised from the same email, so there
 * is no field a submitter can set to award themselves one.
 */
export async function submitReview(
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  const values = collect(data, REVIEW_FIELDS);
  const errors = requireFields(values, [
    { name: "name", label: "Your name" },
    { name: "city", label: "City" },
    { name: "email", label: "Email", email: true },
    { name: "product", label: "What you ordered" },
    { name: "body", label: "Your review", min: 20 },
  ]);

  const rating = Number(values.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    errors.rating = "Pick a rating from 1 to 5.";
  }

  /* Optional, but a non-numeric quantity is a typo worth catching here
     rather than as a 422 from the API. */
  const quantity = values.quantity ? Number(values.quantity) : null;
  if (quantity !== null && (!Number.isInteger(quantity) || quantity < 1)) {
    errors.quantity = "Quantity must be a whole number.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, values };
  }

  const result = await apiPost<{ reference: string; status: string }>("/reviews", {
    name: values.name,
    company: values.company || null,
    city: values.city,
    email: values.email,
    product: values.product,
    quantity,
    purpose: values.purpose || null,
    rating,
    orderReference: values.orderReference || null,
    body: values.body,
    // Honeypot: the API discards bot submissions and returns a fake
    // reference, so a bot is never told it was caught.
    website: text(data, "website"),
  });

  if (!result.ok) {
    return { ok: false, errors: {}, values, message: result.message };
  }

  return {
    ok: true,
    errors: {},
    values: {},
    reference: result.data.reference,
    message:
      "Thanks — your review is with our team. We check every one before it goes up, usually within a working day.",
  };
}
