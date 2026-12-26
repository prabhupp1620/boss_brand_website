/**
 * Proxy for the header's search overlay.
 *
 * The overlay runs in the browser and the API base URL is server-only, so the
 * request goes through here rather than straight to FastAPI. That also keeps
 * one origin for the browser, which means no CORS and no second place to
 * configure a host.
 */

import { apiGet } from "@/lib/api";

export const dynamic = "force-dynamic";

export interface SearchHit {
  type: "product" | "collection" | "category";
  slug: string;
  title: string;
  subtitle: string | null;
  href: string;
  image: string | null;
  meta: string | null;
}

export interface SearchGroup {
  key: string;
  label: string;
  hits: SearchHit[];
  total: number;
}

export interface SearchResponse {
  query: string;
  total: number;
  groups: SearchGroup[];
}

const EMPTY: SearchResponse = { query: "", total: 0, groups: [] };

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("q") ?? "";

  // The overlay fires on every keystroke; a short term is a no-op, not a 422.
  if (query.trim().length < 2) {
    return Response.json({ ...EMPTY, query });
  }

  try {
    const data = await apiGet<SearchResponse>("/search", {
      query: { q: query, limit: 5 },
      // Short window: long enough to absorb a fast typist backtracking,
      // short enough that a catalogue edit shows up straight away.
      revalidate: 30,
    });
    return Response.json(data);
  } catch {
    // A failed search must not throw a dialog at someone who is browsing.
    return Response.json({ ...EMPTY, query });
  }
}
