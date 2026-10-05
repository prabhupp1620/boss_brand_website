import type { Metadata } from "next";
import { Garment, GARMENT_LABELS } from "@/components/product/garment";
import type { GarmentType } from "@/types";

/** Kept out of search results — this is a design tool, not a page. */
export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/**
 * Dev-only silhouette gallery: every garment type against light, dark and
 * mid-tone colourways. Use it when adding or tuning a silhouette — delete the
 * route if you'd rather not ship it.
 */
export default function GarmentGallery() {
  const types = Object.keys(GARMENT_LABELS) as GarmentType[];
  const colours = ["#ffffff", "#17171b", "#1e2a4a", "#d99b2b"];

  return (
    <div className="px-8 py-28">
      <h1 className="mb-8 text-3xl">Garment silhouettes</h1>
      {colours.map((c) => (
        <div key={c} className="mb-10">
          <p className="mb-3 font-mono text-xs">{c}</p>
          <div className="grid grid-cols-7 gap-3">
            {types.map((t) => (
              <div key={t} className="rounded-xl border border-line bg-surface p-2">
                <Garment type={t} colour={c} />
                <p className="mt-1 text-center text-[10px]">
                  {GARMENT_LABELS[t]}
                </p>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
