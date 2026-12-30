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
  /** Designs from the /customization studio, saved on the API; the tokens go
      with the quote so the sales team sees the artwork on the lead. */
  designs?: EnquiryDesign[];
}

export interface EnquiryDesign {
  token: string;
  frontUrl: string;
  backUrl?: string | null;
}

/** The API links at most this many designs to one quote. */
export const MAX_DESIGNS = 10;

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
  design?: EnquiryDesign;
}) {
  const { design, ...line } = input;
  const id = lineId(line.productSlug, line.colourName);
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
    const designs = design
      ? [...(existing.designs ?? []), design].slice(-MAX_DESIGNS)
      : existing.designs;
    commit(
      state.map((l) =>
        l.id === id ? { ...l, quantities: merged, ...(designs ? { designs } : {}) } : l,
      ),
    );
    return;
  }

  commit([
    ...state,
    { id, ...line, quantities: clean, ...(design ? { designs: [design] } : {}) },
  ]);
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

/** Every design token in the basket, newest last, capped at what the API takes. */
export function designTokens(lines: EnquiryLine[]) {
  return lines
    .flatMap((l) => l.designs ?? [])
    .map((d) => d.token)
    .slice(-MAX_DESIGNS);
}

export function unitsIn(line: EnquiryLine) {
  return Object.values(line.quantities).reduce((sum, n) => sum + (n || 0), 0);
}

/** Total units across the basket — what the header badge shows. */
export function useEnquiryCount() {
  const lines = useEnquiry();
  return lines.reduce((sum, l) => sum + unitsIn(l), 0);
}
