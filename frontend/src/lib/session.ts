/**
 * Server-side session for the website.
 *
 * The API issues a signed token; this module keeps it in an httpOnly cookie
 * that only the Next.js server reads. The browser never holds the token and
 * no client component ever sees it — the same contract `lib/api.ts` already
 * has for the API base URL.
 *
 * `getSession()` is wrapped in React's `cache`, so a page that asks for the
 * current user in a layout, a header and a page body costs one `/auth/me`
 * call, not three.
 */

import { cache } from "react";
import { cookies } from "next/headers";
import { apiAuthGet } from "@/lib/api";

/** Must match AUTH_COOKIE_NAME in the API's .env. */
export const SESSION_COOKIE = "bb_session";

/** Mirrors `AccountOut` in the API. */
export interface Account {
  id: number;
  name: string;
  email: string;
  role: string;
  phone: string | null;
  company: string | null;
  lastLoginAt: string | null;
  createdAt: string | null;
}

/** The raw token, for server code that needs to call the API as this user. */
export async function getSessionToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(SESSION_COOKIE)?.value ?? null;
}

/**
 * The signed-in account, or `null`.
 *
 * Never throws for an unauthenticated visitor — the header renders for both,
 * so "not signed in" has to be a value rather than an exception. A genuinely
 * unreachable API also yields `null` rather than taking the whole page down
 * with it: the site is public, and losing the account menu is a far better
 * failure than losing the page.
 */
export const getSession = cache(async (): Promise<Account | null> => {
  const token = await getSessionToken();
  if (!token) return null;

  try {
    return await apiAuthGet<Account>("/auth/me", token);
  } catch {
    return null;
  }
});

/** First name, for the header greeting. */
export function firstName(account: Account): string {
  return account.name.trim().split(/\s+/)[0] ?? account.name;
}

/** Initials for the avatar chip — at most two letters. */
export function initials(account: Account): string {
  const parts = account.name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
