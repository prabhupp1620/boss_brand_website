"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Check, ChevronDown, Palette } from "lucide-react";
import { PALETTES } from "@/data/palettes";
import {
  DEFAULT_PALETTE,
  PALETTE_STORAGE_KEY,
} from "@/components/theme/theme-script";
import { cn } from "@/lib/utils";

/**
 * Header palette switcher — a decision tool for choosing the brand colours.
 *
 * ⚠️ REMOVE BEFORE LAUNCH. Delete <PaletteMenu /> from site-header.tsx once a
 * design is signed off; a colour switcher in a live B2B header is odd.
 *
 * The active palette is read through useSyncExternalStore over the DOM
 * attribute, so SSR renders the default and the client swaps in the stored
 * choice without a hydration mismatch.
 */
const listeners = new Set<() => void>();
const subscribe = (cb: () => void) => {
  listeners.add(cb);
  return () => listeners.delete(cb);
};
const getSnapshot = () =>
  document.documentElement.getAttribute("data-palette") ?? DEFAULT_PALETTE;
const getServerSnapshot = () => DEFAULT_PALETTE;

export function applyPalette(id: string) {
  document.documentElement.setAttribute("data-palette", id);
  try {
    localStorage.setItem(PALETTE_STORAGE_KEY, id);
  } catch {
    /* storage blocked — still applies for this session */
  }
  listeners.forEach((l) => l());
}

export function PaletteMenu() {
  const active = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const current = PALETTES.find((p) => p.id === active) ?? PALETTES[0];

  return (
    <div ref={wrap} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-label={`Design palette: ${current.label}`}
        className="flex h-9 shrink-0 items-center gap-1.5 rounded-md border border-line px-2.5 text-[0.75rem] font-medium whitespace-nowrap text-foreground/75 transition-colors hover:border-line-strong hover:text-foreground"
      >
        <Palette className="size-3.5" strokeWidth={1.9} />
        <span className="hidden sm:inline">
          Design {current.id.replace("design-", "")}
        </span>
        {/* Live swatches double as the current-palette indicator */}
        <span className="flex gap-0.5">
          {current.swatches.map((sw) => (
            <span
              key={sw.hex}
              className="size-2.5 rounded-[2px] ring-1 ring-black/10"
              style={{ backgroundColor: sw.hex }}
            />
          ))}
        </span>
        <ChevronDown
          className={cn("size-3 transition-transform", open && "rotate-180")}
          strokeWidth={2.2}
        />
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Design palettes"
          /* Drawn from the palette primitives rather than the semantic
             tokens: the header sets `tokens-inverse` over the dark hero,
             where `surface-raised` is a 6% white overlay — a popover has to
             be opaque. Holding it at a constant light surface in both themes
             also keeps the swatches judgeable against a stable background. */
          style={{
            backgroundColor: "var(--p-raised)",
            color: "var(--p-fg)",
            borderColor: "var(--p-border)",
            ["--muted" as string]: "var(--p-muted)",
            ["--accent-text" as string]: "var(--p-gold-ink)",
            ["--surface" as string]: "var(--p-surface)",
            ["--border" as string]: "var(--p-border)",
          }}
          className="absolute right-0 z-50 mt-2 flex max-h-[calc(100vh-6rem)] w-[22.5rem] flex-col overflow-hidden rounded-lg border shadow-[0_28px_64px_-24px_rgb(0_0_0/0.45)]"
        >
          <p className="border-b border-line px-4 py-2.5 font-mono text-[0.625rem] tracking-wider text-muted uppercase">
            Preview a palette · dev tool
          </p>

          <div className="min-h-0 flex-1 overflow-y-auto">
          {PALETTES.map((p) => {
            const selected = p.id === active;
            return (
              <div key={p.id}>
              {p.group && (
                <p className="border-b border-line bg-surface px-4 py-1.5 font-mono text-[0.5625rem] tracking-wider text-muted uppercase">
                  {p.group}
                </p>
              )}
              <button
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  applyPalette(p.id);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-start gap-3 border-b border-line px-4 py-3 text-left transition-colors last:border-b-0",
                  selected ? "bg-accent/[0.07]" : "hover:bg-surface",
                )}
              >
                <span className="mt-0.5 flex shrink-0 gap-1">
                  {p.swatches.map((sw) => (
                    <span
                      key={sw.hex}
                      title={`${sw.label} ${sw.hex}`}
                      className="size-4 rounded-[3px] ring-1 ring-black/10"
                      style={{ backgroundColor: sw.hex }}
                    />
                  ))}
                </span>

                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="text-[0.8125rem] leading-snug font-semibold">
                      {p.label}
                    </span>
                    {selected && (
                      <Check
                        className="size-3.5 shrink-0 text-accent-text"
                        strokeWidth={3}
                      />
                    )}
                  </span>
                  <span className="mt-0.5 block text-[0.6875rem] leading-snug text-muted">
                    {p.feel}
                  </span>
                </span>
              </button>
              </div>
            );
          })}

          </div>

          <a
            href="/dev/palettes"
            className="block bg-surface px-4 py-2.5 text-[0.6875rem] text-muted transition-colors hover:text-accent-text"
          >
            Compare all eight with contrast notes →
          </a>
        </div>
      )}
    </div>
  );
}
