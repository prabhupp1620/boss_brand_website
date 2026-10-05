/**
 * Catalogue data — now served by the API, not held in this file.
 *
 * The 900-line static catalogue that used to live here is in the `boss_brand`
 * database; `/collections` and `/products` return the exact same shapes, so
 * components consuming `Collection` and `Product` are unchanged. The lookups
 * below are async because they hit the API — call them from a Server
 * Component and pass the result down to client components as props.
 *
 * The three price helpers stay synchronous: they are arithmetic on a product
 * you already have, not a fetch.
 */

import { apiGet } from "@/lib/api";
import type { Collection, Product } from "@/types";

export async function getCollections(): Promise<Collection[]> {
  return apiGet<Collection[]>("/collections");
}

export async function getProducts(params?: {
  collection?: string;
  garment?: string;
  status?: string;
  search?: string;
  pageSize?: number;
}): Promise<Product[]> {
  return apiGet<Product[]>("/products", {
    query: {
      collection: params?.collection,
      garment: params?.garment,
      status: params?.status,
      search: params?.search,
      // The catalogue is small; one page keeps every caller's shape simple.
      page_size: params?.pageSize ?? 100,
    },
  });
}

export async function productsIn(collectionSlug: string): Promise<Product[]> {
  return getProducts({ collection: collectionSlug });
}

/** Undefined when the slug is unknown, so callers can call notFound(). */
export async function collectionBySlug(
  slug: string,
): Promise<Collection | undefined> {
  try {
    return await apiGet<Collection>(`/collections/${slug}`);
  } catch {
    return undefined;
  }
}

export async function productBySlug(slug: string): Promise<Product | undefined> {
  try {
    return await apiGet<Product>(`/products/${slug}`);
  } catch {
    return undefined;
  }
}

/* ------------------------------------------------------------ selectors */

/** Lowest tier price, used for "from ₹X" labels. */
export function lowestPrice(product: Product) {
  return Math.min(...product.tiers.map((t) => t.price));
}

/**
 * The volume tier a given quantity qualifies for. Walks tiers descending so
 * the deepest qualifying break wins; below the first break you pay entry rate.
 */
export function tierFor(product: Product, qty: number) {
  const sorted = [...product.tiers].sort((a, b) => b.minQty - a.minQty);
  return sorted.find((t) => qty >= t.minQty) ?? product.tiers[0];
}

/** The next cheaper tier above `qty`, or null if already at the deepest. */
export function nextTier(product: Product, qty: number) {
  const ascending = [...product.tiers].sort((a, b) => a.minQty - b.minQty);
  return ascending.find((t) => t.minQty > qty) ?? null;
}
