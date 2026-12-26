"use server";

/**
 * Register / sign in / sign out.
 *
 * The API is the authority: it owns the password rules, the duplicate-email
 * check and the token. These actions do the cheap field checks so a typo
 * comes back instantly attached to the field, then forward to the API and
 * store the returned token in an httpOnly cookie.
 *
 * Validation stays server-side because Server Actions are reachable by direct
 * POST — client-side checks alone are not a control.
 */

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { apiPost } from "@/lib/api";
import type { FormState } from "@/lib/form-state";
import { SESSION_COOKIE, type Account } from "@/lib/session";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

interface SessionPayload {
  token: string;
  tokenType: string;
  expiresIn: number;
  user: Account;
}

function text(data: FormData, key: string) {
  const v = data.get(key);
  return typeof v === "string" ? v.trim() : "";
}

/**
 * Store the session.
 *
 * `secure` is off on http://localhost — a cookie marked secure is simply
 * never stored there, which would read as "login silently does nothing".
 */
async function storeSession(payload: SessionPayload) {
  const store = await cookies();
  store.set(SESSION_COOKIE, payload.token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: payload.expiresIn,
  });
}

/**
 * The header, the account page and anything else that reads the session are
 * spread across every route, so the whole tree is revalidated rather than one
 * path. Signing in or out is rare; the cost is irrelevant and missing a stale
 * header is not.
 */
function refreshEverywhere() {
  revalidatePath("/", "layout");
}

/* ------------------------------------------------------------- register */

export async function registerAccount(
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  const values = {
    name: text(data, "name"),
    email: text(data, "email"),
    phone: text(data, "phone"),
    company: text(data, "company"),
  };
  const password = typeof data.get("password") === "string"
    ? (data.get("password") as string)
    : "";

  const errors: Record<string, string> = {};
  if (!values.name) errors.name = "Your name is required.";
  else if (values.name.length < 2) errors.name = "Enter your full name.";
  if (!values.email) errors.email = "Email is required.";
  else if (!EMAIL.test(values.email)) errors.email = "Enter a valid email address.";
  if (!password) errors.password = "Choose a password.";
  else if (password.length < 8)
    errors.password = "Use at least 8 characters.";
  else if (/^\d+$/.test(password) || /^[A-Za-z]+$/.test(password))
    errors.password = "Mix letters and numbers.";

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, values };
  }

  const result = await apiPost<SessionPayload>("/auth/register", {
    name: values.name,
    email: values.email,
    password,
    phone: values.phone || null,
    company: values.company || null,
  });

  if (!result.ok) {
    // A duplicate email is the one API rejection worth attaching to a field.
    const field = /already exists/i.test(result.message) ? "email" : "form";
    return { ok: false, errors: { [field]: result.message }, values };
  }

  await storeSession(result.data);
  refreshEverywhere();
  return {
    ok: true,
    errors: {},
    values: {},
    message: `Welcome, ${result.data.user.name.split(" ")[0]}.`,
  };
}

/* ---------------------------------------------------------------- login */

export async function signIn(
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  const values = { email: text(data, "email") };
  const password = typeof data.get("password") === "string"
    ? (data.get("password") as string)
    : "";

  const errors: Record<string, string> = {};
  if (!values.email) errors.email = "Email is required.";
  else if (!EMAIL.test(values.email)) errors.email = "Enter a valid email address.";
  if (!password) errors.password = "Enter your password.";

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, values };
  }

  const result = await apiPost<SessionPayload>("/auth/login", {
    email: values.email,
    password,
  });

  if (!result.ok) {
    // Deliberately not attached to a field: the API will not say which half
    // was wrong, and guessing would tell an attacker which emails exist.
    return { ok: false, errors: { form: result.message }, values };
  }

  await storeSession(result.data);
  refreshEverywhere();
  return {
    ok: true,
    errors: {},
    values: {},
    message: `Signed in as ${result.data.user.email}.`,
  };
}

/* --------------------------------------------------------------- logout */

export async function signOut(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  refreshEverywhere();
}

/* ------------------------------------------------------------- whatsapp */

/**
 * Ask for a one-time code on WhatsApp.
 *
 * Returns a form state carrying the masked destination in `reference`, which
 * the dialog shows as "Code sent to +91 ***** 45678". The API never echoes
 * the number back in full: that endpoint answers for any input, so a full
 * echo would put someone else's number into a screenshot or a log.
 */
export async function requestWhatsappCode(
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  const phone = text(data, "phone");
  if (!phone) {
    return { ok: false, errors: { phone: "Enter your WhatsApp number." }, values: {} };
  }

  const result = await apiPost<{
    sentTo: string;
    expiresIn: number;
    resendIn: number;
  }>("/auth/whatsapp/request", { phone });

  if (!result.ok) {
    /* The API's own wording carries the useful detail here — how long to
       wait before resending, or that the number could not be messaged —
       so it is passed through rather than replaced with a generic line. */
    return { ok: false, errors: { form: result.message }, values: { phone } };
  }

  return {
    ok: true,
    errors: {},
    values: { phone },
    reference: result.data.sentTo,
    message: `Code sent to ${result.data.sentTo}`,
  };
}

/**
 * Redeem the code and sign in.
 *
 * Creates the account if the number is new — proving control of a WhatsApp
 * number IS the registration, and a second "now pick a password" step is
 * where people give up.
 */
export async function verifyWhatsappCode(
  _prev: FormState,
  data: FormData,
): Promise<FormState> {
  const phone = text(data, "phone");
  const code = text(data, "code");
  const name = text(data, "name");

  const errors: Record<string, string> = {};
  if (!phone) errors.phone = "Missing number — start again.";
  if (!code) errors.code = "Enter the code we sent you.";
  if (Object.keys(errors).length > 0) {
    return { ok: false, errors, values: { phone, code, name } };
  }

  const result = await apiPost<SessionPayload>("/auth/whatsapp/verify", {
    phone,
    code,
    name: name || null,
  });

  if (!result.ok) {
    return {
      ok: false,
      errors: { form: result.message },
      values: { phone, name },
    };
  }

  await storeSession(result.data);
  refreshEverywhere();
  return { ok: true, errors: {}, values: {} };
}
