/**
 * Client logos — served by the API from `v_public_clients`.
 *
 * The API only returns clients who have agreed to be named and are still
 * active, so there is no filtering to do here: whatever comes back is cleared
 * for display. `logo` is null when none has been uploaded yet.
 */

import { apiGet } from "@/lib/api";

export interface Client {
  /** The slug — the public identifier. */
  id: string;
  name: string;
  logo: string | null;
  sector: string | null;
}

export async function getClients(): Promise<Client[]> {
  return apiGet<Client[]>("/clients");
}
