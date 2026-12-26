/**
 * Proxy for the delivery checker in the utility bar.
 *
 * Same reasoning as the search proxy: the API base URL stays server-side.
 * A 422 from the API (a malformed PIN) is forwarded as-is, because the
 * message it returns is already the one to show the customer.
 */

import { ApiError, apiGet } from "@/lib/api";

export const dynamic = "force-dynamic";

export interface PincodeResponse {
  pincode: string;
  serviceable: boolean;
  city: string | null;
  state: string | null;
  minDays: number | null;
  maxDays: number | null;
  codAvailable: boolean;
  bulkFreight: boolean;
  approximate: boolean;
  message: string;
}

export async function GET(request: Request) {
  const code = (
    new URL(request.url).searchParams.get("pincode") ?? ""
  ).replace(/\D/g, "");

  if (code.length !== 6) {
    return Response.json(
      { message: "Enter a valid 6-digit PIN code." },
      { status: 422 },
    );
  }

  try {
    const data = await apiGet<PincodeResponse>(`/pincodes/${code}`, {
      // Serviceability is a seeded table that changes rarely.
      revalidate: 3600,
    });
    return Response.json(data);
  } catch (error) {
    const message =
      error instanceof ApiError
        ? error.message.replace(/\s*\(\d+\s.*\)$/, "")
        : "We couldn't check that PIN code. Please try again.";
    const status = error instanceof ApiError && error.status >= 400 ? 422 : 502;
    return Response.json({ message }, { status });
  }
}
