/**
 * Domain model for the BOSS B2B manufacturing platform.
 *
 * These types are the contract between the UI and the data layer. When the
 * Python API comes online, only `src/data/*` changes — components keep
 * consuming these same shapes.
 */

export type StockStatus = "in-stock" | "low" | "made-to-order";

/**
 * Garment/product silhouettes we can draw. Each maps to a distinct SVG in
 * components/product/garment.tsx — this is what makes the catalogue read as a
 * clothing store rather than a grid of coloured boxes.
 */
export type GarmentType =
  | "round-neck"
  | "full-sleeve"
  | "oversized"
  | "polo"
  | "hoodie"
  | "sweatshirt"
  | "jacket"
  | "formal-shirt"
  | "cap"
  | "tote"
  | "mug"
  | "bottle"
  | "kit-box";

export interface Colourway {
  name: string;
  /** Garment body colour, used as the SVG fill. */
  hex: string;
}

/** Volume break — `minQty` units and above cost `price` each. */
export interface PriceTier {
  minQty: number;
  price: number;
}

export interface Collection {
  /** Transparent PNG of the collection artwork, for the homepage hero. */
  cutout?: string;
  /** URL-safe identifier, used as the route segment. */
  slug: string;
  name: string;
  /**
   * Collection banner from the bossbrand.in CDN. These already have the
   * collection name and logo typeset into the artwork, so the UI must NOT
   * overlay its own heading on top of them.
   */
  image?: string;
  /** One-line positioning shown on the collection card. */
  tagline: string;
  /** Lowest per-unit price at the deepest tier, in INR. */
  startingPrice: number;
  moq: number;
  skuCount: number;
  /** Representative silhouette for the collection card. */
  garment: GarmentType;
}

export interface Product {
  slug: string;
  name: string;
  /** Slug of the owning collection. */
  collection: string;
  garment: GarmentType;
  /** e.g. "100% Combed Cotton" */
  fabric: string;
  /** Fabric weight, e.g. "180 GSM". Null for non-textile items. */
  gsm: string | null;
  /**
   * Real product photography, first image is primary. When two or more are
   * present the card cross-fades to the second on hover. Products without
   * photos fall back to the vector garment silhouette.
   */
  images?: string[];
  sizes: string[];
  colours: Colourway[];
  tiers: PriceTier[];
  moq: number;
  status: StockStatus;
  /** Merchandising flag rendered as a corner badge. */
  badge?: "Best seller" | "New" | "Sold out";
}

export interface Capability {
  slug: string;
  title: string;
  description: string;
  /** Short proof points rendered as a list on the capability card. */
  highlights: string[];
  /** Comparable attributes — these three routes are alternatives, so the UI
      lets a buyer compare them on the same axes rather than read three
      paragraphs. */
  compare: {
    moq: string;
    leadTime: string;
    /** Who carries the inventory risk. */
    risk: string;
    bestFor: string;
  };
}

export interface StockRow {
  sku: string;
  product: string;
  /** e.g. "180 GSM · Cotton" */
  spec: string;
  units: number;
  status: StockStatus;
  /** Per-unit price in INR at the listed tier. */
  price: number;
  /** Fulfilment hub. */
  hub: string;
}

export interface ProcessStep {
  id: string;
  title: string;
  description: string;
  /** Typical turnaround for this step, as copy. */
  duration: string;
  /** Position on the shared day axis, so the steps can be drawn as a
      schedule instead of four equal columns. */
  startDay: number;
  endDay: number;
  /** What the buyer has in hand when this step closes. */
  output: string;
}

export interface Stat {
  /** Target for the count-up animation. */
  to: number;
  /** Rendered immediately after the number, e.g. "+". */
  suffix?: string;
  label: string;
  /** Optional trailing context, e.g. "across 4 continents". */
  detail?: string;
  /**
   * True while `value` is an unverified placeholder (spec §25/§47). The UI
   * renders these visibly provisional so a bracketed figure can never be
   * mistaken for a real one.
   */
  pending?: boolean;
}

