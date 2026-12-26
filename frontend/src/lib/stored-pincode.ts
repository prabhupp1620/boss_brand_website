"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { PincodeResponse } from "@/app/api/pincode/route";

const KEY = "bb:pincode";
/** Fired on write so the bar in this tab updates without a reload. */
const EVENT = "bb:pincode-change";

/**
 * The last PIN code the visitor checked.
 *
 * It lives in localStorage, which is external state, so it is read through
 * `useSyncExternalStore` rather than an effect that sets state on mount —
 * that keeps the server snapshot (`null`) explicit and picks up a check made
 * in another tab for free.
 *
 * It is a convenience only. A browser that refuses storage simply shows the
 * blank prompt, and nothing on the page depends on a value being there.
 */

let cachedRaw: string | null = null;
let cachedValue: PincodeResponse | null = null;

function readSnapshot(): PincodeResponse | null {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
  // `useSyncExternalStore` compares snapshots by identity, so a fresh object
  // on every call would loop forever. Parse only when the raw text changed.
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    try {
      cachedValue = raw ? (JSON.parse(raw) as PincodeResponse) : null;
    } catch {
      cachedValue = null;
    }
  }
  return cachedValue;
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(EVENT, onChange);
  };
}

export function useStoredPincode() {
  const value = useSyncExternalStore(subscribe, readSnapshot, () => null);

  const save = useCallback((result: PincodeResponse) => {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(result));
    } catch {
      // Private mode or blocked storage - nothing depends on it persisting.
    }
    // `storage` only fires in *other* tabs, so this tab is told directly.
    window.dispatchEvent(new Event(EVENT));
  }, []);

  return { stored: value, save };
}
