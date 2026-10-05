"use client";

import { useCallback } from "react";
import { Moon, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { THEME_STORAGE_KEY } from "./theme-script";

/**
 * Stateless by design. `data-theme` on <html> is the single source of truth —
 * ThemeScript sets it before paint, this button flips it, and CSS swaps the
 * icon. Mirroring it into React state would add nothing except a
 * server/client mismatch on the first render.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const toggle = useCallback(() => {
    const root = document.documentElement;
    const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";

    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* storage blocked (private mode) — theme still applies for this session */
    }
  }, []);

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Toggle colour theme"
      className={cn(
        "grid size-9 place-items-center rounded-full border border-line text-foreground/70",
        "transition-colors duration-200 hover:border-line-strong hover:text-foreground",
        className,
      )}
    >
      {/* Both render; the active theme decides which is visible. */}
      <Sun className="size-[1.05rem] dark:hidden" strokeWidth={1.9} />
      <Moon className="hidden size-[1.05rem] dark:block" strokeWidth={1.9} />
    </button>
  );
}
