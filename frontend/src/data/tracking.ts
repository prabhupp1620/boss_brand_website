/**
 * Tracking and account reads.
 *
 * Mirrors the other `src/data/*` modules: every function runs on the server
 * and returns the website's own types, so components never touch `lib/api`
 * directly.
 */

import { apiAuthGet, apiGetOrNull } from "@/lib/api";
import { getSessionToken } from "@/lib/session";
import type { OrderSummary, Tracking } from "@/types/tracking";

/**
 * One enquiry by reference, or `null` if there is no such reference.
 *
 * The session cookie is forwarded when there is one so the API can set
 * `isOwner` — the page shows a little more to the account that submitted it.
 */
export async function getTracking(reference: string): Promise<Tracking | null> {
  const token = await getSessionToken();

  if (token) {
    try {
      return await apiAuthGet<Tracking>(
        `/track/${encodeURIComponent(reference)}`,
        token,
      );
    } catch {
      // Fall through to the anonymous lookup: a bad session should not stop
      // someone tracking a reference they legitimately hold.
    }
  }

  return apiGetOrNull<Tracking>(`/track/${encodeURIComponent(reference)}`, {
    // Status changes when the back office moves it; never serve a stale one.
    revalidate: 0,
  });
}

/** Every enquiry submitted with the signed-in account's email address. */
export async function getMyOrders(): Promise<OrderSummary[]> {
  const token = await getSessionToken();
  if (!token) return [];
  const orders = await apiAuthGet<OrderSummary[]>("/account/orders", token, {
    query: { page_size: 50 },
  });
  return orders ?? [];
}
