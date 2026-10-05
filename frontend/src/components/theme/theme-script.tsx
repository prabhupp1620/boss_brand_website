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
 * Light is the default on purpose: the brand is white-and-orange, so a visitor
 * whose OS happens to be in dark mode should still land on the light scheme.
 * Dark is opt-in via the toggle only, and only then is it remembered.
 */
export function ThemeScript() {
  const js = `(function(){var d=document.documentElement;try{var s=localStorage.getItem("${THEME_STORAGE_KEY}");d.setAttribute("data-theme",s==="dark"?"dark":"light");var p=localStorage.getItem("${PALETTE_STORAGE_KEY}");d.setAttribute("data-palette",p||"${DEFAULT_PALETTE}")}catch(e){d.setAttribute("data-theme","light");d.setAttribute("data-palette","${DEFAULT_PALETTE}")}})()`;

  return <script dangerouslySetInnerHTML={{ __html: js }} />;
}
