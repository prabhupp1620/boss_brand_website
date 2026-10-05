"use client";

import { useSyncExternalStore } from "react";
import { Check, Palette as PaletteIcon } from "lucide-react";
import type { Palette } from "@/data/palettes";
import { DEFAULT_PALETTE } from "@/components/theme/theme-script";
import { applyPalette } from "./palette-menu";
import { cn } from "@/lib/utils";

/* Store lives in palette-menu so the header dropdown and this page stay in
   sync — two independent stores would drift. */
const listeners = new Set<() => void>();
function subscribe(cb: () => void) {
  listeners.add(cb);
  const id = window.setInterval(() => cb(), 400); // catch header-driven changes
  return () => {
    listeners.delete(cb);
    window.clearInterval(id);
  };
}
function getSnapshot() {
  return (
    document.documentElement.getAttribute("data-palette") ?? DEFAULT_PALETTE
  );
}
function getServerSnapshot() {
  return DEFAULT_PALETTE;
}

/** Perceived brightness, for picking a readable caption on a swatch. */
function isLight(hex: string) {
  const [r, g, b] = hex.replace("#", "").match(/../g)!.map((h) => parseInt(h, 16));
  return 0.299 * r + 0.587 * g + 0.114 * b > 150;
}

export function PaletteSwitcher({ palettes }: { palettes: Palette[] }) {
  const active = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      {palettes.map((p) => {
        const current = active === p.id;
        return (
          <article
            key={p.id}
            className={cn(
              "flex flex-col overflow-hidden rounded-xl border bg-surface-raised transition-all duration-300",
              current
                ? "border-accent shadow-[0_24px_56px_-28px_rgb(0_0_0/0.25)]"
                : "border-line",
            )}
          >
            {/* Swatches shown as literal hex, independent of the active
                palette, so options stay comparable side by side. */}
            <div className="flex h-28">
              {p.swatches.map((s) => (
                <div
                  key={s.hex}
                  className="flex flex-1 items-end p-3"
                  style={{ backgroundColor: s.hex }}
                >
                  <span
                    className="font-mono text-[0.625rem]"
                    /* Caption flips on the swatch's own luminance rather than
                       matching one palette's background hex. */
                    style={{ color: isLight(s.hex) ? "#111111" : "#ffffff" }}
                  >
                    {s.hex}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-1 flex-col p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-[0.6875rem] tracking-wider text-muted uppercase">
                    {p.id}
                  </p>
                  <h2 className="mt-1.5 text-xl">{p.name}</h2>
                </div>
                {current && (
                  <span className="flex shrink-0 items-center gap-1.5 rounded-sm bg-accent px-2.5 py-1 text-[0.6875rem] font-semibold text-accent-foreground">
                    <Check className="size-3" strokeWidth={3} />
                    Active
                  </span>
                )}
              </div>

              <p className="mt-3 text-[0.8125rem] text-accent-text">{p.feel}</p>

              <ul className="mt-5 space-y-1.5 border-t border-line pt-4">
                {p.swatches.map((s) => (
                  <li
                    key={s.label}
                    className="flex items-center justify-between gap-3 text-[0.8125rem]"
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className="size-3.5 rounded-[3px] border border-line-strong"
                        style={{ backgroundColor: s.hex }}
                      />
                      {s.label}
                    </span>
                    <span className="font-mono text-[0.75rem] text-muted">
                      {s.role}
                    </span>
                  </li>
                ))}
              </ul>

              <ul className="mt-5 space-y-1 border-t border-line pt-4">
                {p.notes.map((n) => (
                  <li key={n} className="font-mono text-[0.6875rem] text-muted">
                    {n}
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() => applyPalette(p.id)}
                disabled={current}
                className={cn(
                  "mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-md px-5 text-sm font-medium transition-colors",
                  current
                    ? "cursor-default border border-line text-muted"
                    : "bg-navy-950 text-white hover:bg-gold-500 hover:text-accent-foreground",
                )}
              >
                <PaletteIcon className="size-4" strokeWidth={1.9} />
                {current ? "Currently applied" : "Apply this palette"}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
