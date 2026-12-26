"use client";

import { useSyncExternalStore } from "react";

/**
 * Enquiry basket (RFQ), not a checkout cart — nothing here is payable. A line
 * is one product in one colourway, carrying a quantity per size, which is how
 * bulk apparel is actually ordered.
 *
 * Implemented as a plain external store read through `useSyncExternalStore`
 * rather than context + effects. That matters for one specific reason: the
 * basket lives in localStorage, which the server can't see. useSyncExternalStore
 * takes a separate server snapshot, so SSR renders an empty basket and the
 * client swaps in the real one after hydration — no mismatch warning, and no
 * setState-in-effect.
 */

const STORAGE_KEY = "boss-enquiry";

export interface EnquiryLine {
  /** `${productSlug}::${colourName}` — same product in two colours = two lines. */
  id: string;
  productSlug: string;
  /* Optional, as on the API's BasketLine: a gift set has no colourway, and
     forcing a placeholder here would put a made-up colour on the quote. */
  colourName?: string;
  colourHex?: string;
  /** size -> units */
  quantities: Record<string, number>;
}

/* `state` must be a stable reference between mutations: getSnapshot returning
   a fresh array every call makes React re-render forever. */
let state: EnquiryLine[] = [];
let hydrated = false;

const SERVER_SNAPSHOT: EnquiryLine[] = [];
const listeners = new Set<() => void>();

function persist() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* private mode — basket still works for this session */
  }
}

function hydrate() {
  if (hydrated || typeof window === "undefined") return;
  hydrated = true;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed: unknown = JSON.parse(raw);
      if (Array.isArray(parsed)) state = parsed as EnquiryLine[];
    }
  } catch {
    state = [];
  }
}

function commit(next: EnquiryLine[]) {
  state = next;
  persist();
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  hydrate();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot() {
  hydrate();
  return state;
}

function getServerSnapshot() {
  return SERVER_SNAPSHOT;
}

/* ------------------------------------------------------------- mutations */

export function lineId(productSlug: string, colourName?: string) {
  /* `?? ""` rather than letting the template stringify undefined: the id is
     persisted to localStorage, and a baskets full of "slug::undefined" keys
     is the kind of thing that survives for months. Empty is still unique per
     product, which is all a colourless line needs. */
  return `${productSlug}::${colourName ?? ""}`;
}

/** Adds a line, or merges quantities into the matching product+colour line. */
export function addToEnquiry(input: {
  productSlug: string;
  colourName?: string;
  colourHex?: string;
  quantities: Record<string, number>;
}) {
  const id = lineId(input.productSlug, input.colourName);
  const clean = Object.fromEntries(
    Object.entries(input.quantities).filter(([, n]) => n > 0),
  );
  if (Object.keys(clean).length === 0) return;

  const existing = state.find((l) => l.id === id);
  if (existing) {
    const merged = { ...existing.quantities };
    for (const [size, n] of Object.entries(clean)) {
      merged[size] = (merged[size] ?? 0) + n;
    }
    commit(state.map((l) => (l.id === id ? { ...l, quantities: merged } : l)));
    return;
  }

  commit([...state, { id, ...input, quantities: clean }]);
}

export function setLineQuantity(id: string, size: string, units: number) {
  commit(
    state.map((l) =>
      l.id === id
        ? { ...l, quantities: { ...l.quantities, [size]: Math.max(0, units) } }
        : l,
    ),
  );
}

export function removeLine(id: string) {
  commit(state.filter((l) => l.id !== id));
}

export function clearEnquiry() {
  commit([]);
}

/* ----------------------------------------------------------------- hooks */

export function useEnquiry() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export function unitsIn(line: EnquiryLine) {
  return Object.values(line.quantities).reduce((sum, n) => sum + (n || 0), 0);
}

/** Total units across the basket — what the header badge shows. */
export function useEnquiryCount() {
  const lines = useEnquiry();
  return lines.reduce((sum, l) => sum + unitsIn(l), 0);
}
