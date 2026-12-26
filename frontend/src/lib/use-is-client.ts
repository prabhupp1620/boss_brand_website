"use client";

import { useSyncExternalStore } from "react";

/** Nothing to subscribe to — "are we on the client" never changes after mount. */
const subscribe = () => () => {};

/**
 * True once rendering on the client, false during SSR.
 *
 * Dialogs and overlays here render through `createPortal(…, document.body)`,
 * which cannot run on the server. The usual `useState(false)` +
 * `useEffect(() => setMounted(true))` does the job but sets state directly in
 * an effect body, which React 19 flags as a cascading render. `useSyncExternalStore`
 * expresses the same thing as what it actually is — a value that differs
 * between the server and client snapshots — and costs no extra render.
 */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
