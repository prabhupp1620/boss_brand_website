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
  "destination",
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
    { name: "destination", label: "Delivery location" },
  ]);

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
    destination: values.destination,
    deadline: values.deadline,
    notes: values.notes,
    branding,
    basket,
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
