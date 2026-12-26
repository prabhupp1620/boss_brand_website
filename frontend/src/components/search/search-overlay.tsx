"use client";

/**
 * Site search: products, collections and categories in one overlay.
 *
 * Opens from the header's magnifier or ⌘K / Ctrl-K. Queries go through
 * `/api/search`, which proxies the Boss Brand API so the browser never needs
 * its base URL.
 */

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { createPortal } from "react-dom";
import { ArrowRight, Layers, Loader2, Search, Shapes, X } from "lucide-react";
import type { SearchHit, SearchResponse } from "@/app/api/search/route";
import { useIsClient } from "@/lib/use-is-client";
import { cn } from "@/lib/utils";

const EMPTY: SearchResponse = { query: "", total: 0, groups: [] };
const MIN_LENGTH = 2;
/** Long enough that a steady typist sends one request, not six. */
const DEBOUNCE_MS = 220;

export function SearchOverlay({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const isClient = useIsClient();
  const [term, setTerm] = useState("");
  const [results, setResults] = useState<SearchResponse>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [active, setActive] = useState(0);
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);

  const trimmed = term.trim();
  /* Derived, not stored: below the minimum length the overlay shows nothing,
     and deriving it means deleting back to one character cannot leave the
     previous hits on screen. */
  const shown = trimmed.length < MIN_LENGTH ? EMPTY : results;

  // Flat list of hits in render order - what the arrow keys walk.
  const flat: SearchHit[] = shown.groups.flatMap((group) => group.hits);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    // Focus after the open animation has started, or Safari scrolls the page.
    const timer = window.setTimeout(() => input.current?.focus(), 60);
    return () => {
      document.body.style.overflow = previous;
      window.clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    if (trimmed.length < MIN_LENGTH) return;

    // Abort on every keystroke so a slow early response cannot overwrite the
    // results for what the user has since typed.
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      // Inside the timer rather than the effect body: a fast typist never
      // sees the spinner flash, and the effect itself stays side-effect-free
      // on render.
      setLoading(true);
      try {
        const response = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}`,
          { signal: controller.signal },
        );
        const data = (await response.json()) as SearchResponse;
        setResults(data);
        setActive(0);
      } catch {
        // AbortError on every keystroke is expected; a real failure shows as
        // the empty state, which is honest enough for a search box.
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, DEBOUNCE_MS);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [trimmed]);

  /* Every way out of the overlay goes through here, so the next opening
     starts blank instead of on a stale result list. The parent only ever
     closes it by calling `onClose`, so there is no path that skips this. */
  const close = useCallback(() => {
    setTerm("");
    setResults(EMPTY);
    setActive(0);
    onClose();
  }, [onClose]);

  const go = useCallback(
    (href: string) => {
      close();
      router.push(href);
    },
    [close, router],
  );

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "Escape") {
      close();
      return;
    }
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setActive((index) => (flat.length ? (index + 1) % flat.length : 0));
      return;
    }
    if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) =>
        flat.length ? (index - 1 + flat.length) % flat.length : 0,
      );
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      const hit = flat[active];
      if (hit) go(hit.href);
      else if (trimmed) go(`/products?search=${encodeURIComponent(trimmed)}`);
    }
  };

  if (!isClient) return null;

  const showEmpty = trimmed.length >= MIN_LENGTH && !loading && flat.length === 0;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={close}
          role="presentation"
          className="fixed inset-0 z-[100] overflow-y-auto bg-navy-950/60 p-4 backdrop-blur-sm sm:p-8"
        >
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Search the catalogue"
            className="mx-auto w-full max-w-2xl overflow-hidden rounded-3xl border border-line bg-background shadow-[0_32px_64px_-24px_var(--shadow-brand)]"
          >
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              {loading ? (
                <Loader2
                  className="size-5 shrink-0 animate-spin text-accent-text"
                  strokeWidth={2}
                />
              ) : (
                <Search className="size-5 shrink-0 text-muted" strokeWidth={1.9} />
              )}
              <input
                ref={input}
                value={term}
                onChange={(event) => setTerm(event.target.value)}
                onKeyDown={onKeyDown}
                type="search"
                autoComplete="off"
                /* Chrome decorates type=search with its own clear cross,
                   which lands right beside this dialog's close button and
                   reads as two ways to dismiss. The role is still "search" —
                   only the decoration is dropped. */
                placeholder="Search products, collections and categories…"
                aria-label="Search products, collections and categories"
                className="w-full bg-transparent text-[1.0625rem] text-foreground outline-none placeholder:text-muted/70 [&::-webkit-search-cancel-button]:appearance-none"
              />
              <button
                type="button"
                onClick={close}
                aria-label="Close search"
                className="grid size-8 shrink-0 place-items-center rounded-md text-foreground/60 transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
              >
                <X className="size-4" strokeWidth={2} />
              </button>
            </div>

            <div className="max-h-[60vh] overflow-y-auto overscroll-contain">
              {trimmed.length < MIN_LENGTH && (
                <p className="px-5 py-8 text-center text-[0.875rem] text-muted">
                  Type at least {MIN_LENGTH} characters — try “polo”, “hoodie”
                  or a collection name.
                </p>
              )}

              {showEmpty && (
                <div className="px-5 py-10 text-center">
                  <p className="text-[0.9375rem] font-medium">
                    Nothing matched “{trimmed}”
                  </p>
                  <p className="mt-1.5 text-[0.8125rem] text-muted">
                    Try a garment type, or tell us what you need and we will
                    source it.
                  </p>
                  <Link
                    href="/quote"
                    onClick={close}
                    className="mt-5 inline-flex items-center gap-1.5 text-[0.875rem] font-medium text-accent-text hover:underline"
                  >
                    Request a quote
                    <ArrowRight className="size-3.5" strokeWidth={2.2} />
                  </Link>
                </div>
              )}

              {shown.groups.map((group) => {
                // Index into `flat`, so highlighting survives group order.
                const offset = flat.findIndex(
                  (hit) => hit === group.hits[0],
                );
                return (
                  <section key={group.key} className="py-2">
                    <p className="eyebrow px-5 py-2 text-muted">
                      {group.label}
                      {group.total > group.hits.length && (
                        <span className="ml-1.5 normal-case tracking-normal opacity-70">
                          ({group.total})
                        </span>
                      )}
                    </p>
                    <ul>
                      {group.hits.map((hit, index) => (
                        <li key={`${hit.type}-${hit.slug}`}>
                          <Link
                            href={hit.href}
                            onClick={close}
                            onMouseEnter={() => setActive(offset + index)}
                            className={cn(
                              "flex items-center gap-3.5 px-5 py-2.5 transition-colors",
                              active === offset + index
                                ? "bg-surface"
                                : "hover:bg-surface",
                            )}
                          >
                            <HitIcon hit={hit} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-[0.9375rem] font-medium">
                                {hit.title}
                              </span>
                              {hit.subtitle && (
                                <span className="block truncate text-[0.8125rem] text-muted">
                                  {hit.subtitle}
                                </span>
                              )}
                            </span>
                            {hit.meta && (
                              <span className="shrink-0 font-mono text-[0.75rem] text-muted">
                                {hit.meta}
                              </span>
                            )}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </section>
                );
              })}

              {flat.length > 0 && (
                <div className="border-t border-line px-5 py-3">
                  <Link
                    href={`/products?search=${encodeURIComponent(trimmed)}`}
                    onClick={close}
                    className="inline-flex items-center gap-1.5 text-[0.8125rem] font-medium text-accent-text hover:underline"
                  >
                    See all results for “{trimmed}”
                    <ArrowRight className="size-3.5" strokeWidth={2.2} />
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

function HitIcon({ hit }: { hit: SearchHit }) {
  if (hit.image) {
    return (
      <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-surface">
        <Image
          src={hit.image}
          alt=""
          fill
          sizes="40px"
          className="object-cover"
        />
      </span>
    );
  }
  const Icon = hit.type === "collection" ? Layers : Shapes;
  return (
    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-surface text-muted">
      <Icon className="size-[1.1rem]" strokeWidth={1.8} />
    </span>
  );
}
