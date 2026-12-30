/**
 * Proxy for the /customization studio's "quote this design" upload.
 *
 * The studio runs in the browser and the API base URL is server-only, so the
 * multipart body (rendered front/back mockups, the visitor's logo files and
 * the layout JSON) is forwarded from here to `POST /designs`. The API does
 * all validation; this only caps the size and passes the visitor's address
 * on for its rate limit.
 */

import { API_BASE_URL } from "@/lib/api";

export const dynamic = "force-dynamic";

/** The API's own ceiling is 24 MB of files; leave room for multipart framing. */
const MAX_BODY = 26 * 1024 * 1024;

function fail(status: number, message: string) {
  return Response.json({ success: false, message, data: null }, { status });
}

export async function POST(request: Request) {
  const length = Number(request.headers.get("content-length") ?? 0);
  if (length > MAX_BODY) {
    return fail(413, "That design is too large to send. Try smaller logo files.");
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return fail(400, "The design upload was not readable.");
  }

  const forwarded =
    request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip") ?? "";

  try {
    const response = await fetch(`${API_BASE_URL}/designs`, {
      method: "POST",
      body: form,
      headers: {
        Accept: "application/json",
        ...(forwarded ? { "x-forwarded-for": forwarded } : {}),
      },
      cache: "no-store",
    });
    const body = await response.json().catch(() => null);
    if (!body) return fail(502, `The design service answered ${response.status}.`);
    return Response.json(body, { status: response.status });
  } catch {
    return fail(502, "We couldn't reach our servers. Please try again in a moment.");
  }
}
