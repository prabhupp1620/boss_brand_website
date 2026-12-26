export const THEME_STORAGE_KEY = "boss-theme";
export const PALETTE_STORAGE_KEY = "boss-palette";
export const DEFAULT_PALETTE = "design-1";

/**
 * Runs synchronously during HTML parsing, before first paint, so the correct
 * theme is applied with no flash. See next/docs "Preventing Flash Before
 * Hydration" — useEffect is too late, useLayoutEffect is still after hydration.
 *
 * <html> carries suppressHydrationWarning because this mutates data-theme
 * before React gets a chance to hydrate.
 *
 * The `type` flips between the server and the client, which is Next's own
 * recipe (node_modules/next/dist/docs/01-app/02-guides/
 * preventing-flash-before-hydration.md, "Extracting a reusable component"):
 *
 *   server -> text/javascript, so the browser runs it during HTML parsing,
 *             which is the entire point — before the first paint.
 *   client -> text/plain, so React does not log "Encountered a script tag
 *             while rendering React component" on every client render.
 *
 * That warning is correct and unavoidable otherwise: React creates a fresh
 * <script> node on a client render and the browser never executes an
 * injected script, so React says so. Here it is also harmless — the theme
 * has already been set during the initial parse and nothing needs it to run
 * a second time — but it fired on every soft navigation and buried real
 * console output. A script whose type is not an executable JS MIME is a
 * "data block" to React, and data blocks are exempt; `text/plain` is the
 * narrowest one that is still obviously inert.
 *
 * `suppressHydrationWarning` covers the type attribute differing between
 * the server HTML and the client render.
 *
 * Light is the default on purpose: the brand is white-and-orange, so a visitor
 * whose OS happens to be in dark mode should still land on the light scheme.
 * Dark is opt-in via the toggle only, and only then is it remembered.
 */
export function ThemeScript() {
  const js = `(function(){var d=document.documentElement;try{var s=localStorage.getItem("${THEME_STORAGE_KEY}");d.setAttribute("data-theme",s==="dark"?"dark":"light");var p=localStorage.getItem("${PALETTE_STORAGE_KEY}");d.setAttribute("data-palette",p||"${DEFAULT_PALETTE}")}catch(e){d.setAttribute("data-theme","light");d.setAttribute("data-palette","${DEFAULT_PALETTE}")}})()`;

  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: js }}
    />
  );
}
