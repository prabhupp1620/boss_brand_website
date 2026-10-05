/**
 * Client for the Boss Brand API (the FastAPI service in boss_brand_apis).
 *
 * Every endpoint answers with the same envelope:
 *   { success: true,  message, data, meta? }
 *   { success: false, message, data: null, errors? }
 * so `apiGet` unwraps `data` and throws `ApiError` on anything else. Callers
 * get the payload or an exception — never a half-valid object.
 *
 * All calls run in Server Components, so the base URL stays server-side and
 * the browser never talks to the API directly.
 */

const BASE_URL =
  process.env.API_URL ??
  process.env.NEXT_PUBLIC_API_URL ??
  "http://127.0.0.1:8000/api/v1";

/** Seconds before a cached response is refetched. Content changes rarely. */
const DEFAULT_REVALIDATE = 60;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly path: string,
    readonly errors?: unknown,
  ) {
    super(`${message} (${status} ${path})`);
    this.name = "ApiError";
  }
}

interface Envelope<T> {
  success: boolean;
  message: string;
  data: T;
  meta?: { total: number; page: number; page_size: number; total_pages: number };
  errors?: unknown;
}

type Query = Record<string, string | number | boolean | undefined | null>;

function withQuery(path: string, query?: Query) {
  if (!query) return path;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") {
      params.set(key, String(value));
    }
  }
  const qs = params.toString();
  return qs ? `${path}?${qs}` : path;
}

export async function apiGet<T>(
  path: string,
  options: { query?: Query; revalidate?: number } = {},
): Promise<T> {
  const url = BASE_URL + withQuery(path, options.query);

  let response: Response;
  try {
    response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: options.revalidate ?? DEFAULT_REVALIDATE },
    });
  } catch (cause) {
    // Connection refused, DNS, timeout — the API is not reachable at all.
    throw new ApiError(
      `Cannot reach the API at ${BASE_URL}. Is it running?`,
      0,
      path,
      cause,
    );
  }

  const body = (await response.json().catch(() => null)) as Envelope<T> | null;

  if (!response.ok || !body?.success) {
    throw new ApiError(
      body?.message ?? response.statusText,
      response.status,
      path,
      body?.errors,
    );
  }
  return body.data;
}

/** POST for the forms. Never cached, and validation errors come back intact. */
export async function apiPost<T>(
  path: string,
  payload: unknown,
): Promise<{ ok: true; data: T } | { ok: false; message: string; errors?: unknown }> {
  try {
    const response = await fetch(BASE_URL + path, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      cache: "no-store",
    });

    const body = (await response.json().catch(() => null)) as Envelope<T> | null;

    if (!response.ok || !body?.success) {
      return {
        ok: false,
        message: body?.message ?? `Request failed (${response.status})`,
        errors: body?.errors,
      };
    }
    return { ok: true, data: body.data };
  } catch {
    return {
      ok: false,
      message: "We couldn't reach our servers. Please try again in a moment.",
    };
  }
}
