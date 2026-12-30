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

/** For route handlers that forward a request body as-is (multipart uploads). */
export const API_BASE_URL = BASE_URL;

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

/**
 * GET as the signed-in customer.
 *
 * Separate from `apiGet` for two reasons: the token travels as a bearer
 * header rather than a cookie (the API accepts both, and a header is explicit
 * about which identity a server-side fetch is acting as), and the response is
 * never cached — `/account/orders` is per-user, so a shared cache entry would
 * be a data leak, not a performance win.
 *
 * Returns `null` on 401/403 instead of throwing, because an expired session is
 * an ordinary state for a page to render, not an error.
 */
export async function apiAuthGet<T>(
  path: string,
  token: string,
  options: { query?: Query } = {},
): Promise<T | null> {
  const url = BASE_URL + withQuery(path, options.query);

  let response: Response;
  try {
    response = await fetch(url, {
      headers: {
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      cache: "no-store",
    });
  } catch (cause) {
    throw new ApiError(
      `Cannot reach the API at ${BASE_URL}. Is it running?`,
      0,
      path,
      cause,
    );
  }

  if (response.status === 401 || response.status === 403) return null;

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

/**
 * GET that answers `null` on 404 rather than throwing.
 *
 * Order tracking and the pincode checker both treat "no such thing" as a
 * normal result to render, not an exception to catch at every call site.
 */
export async function apiGetOrNull<T>(
  path: string,
  options: { query?: Query; revalidate?: number } = {},
): Promise<T | null> {
  try {
    return await apiGet<T>(path, options);
  } catch (error) {
    if (error instanceof ApiError && (error.status === 404 || error.status === 422)) {
      return null;
    }
    throw error;
  }
}
