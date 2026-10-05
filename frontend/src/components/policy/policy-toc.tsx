"use client";

import { useEffect, useState } from "react";
import type { PolicySection } from "@/data/policies";
import { cn } from "@/lib/utils";

/**
 * Sticky contents list with scroll-spy.
 *
 * Legal pages are long and scanned rather than read, so knowing where you are
 * matters more than on a marketing page.
 *
 * Note on the observer: each callback receives only the entries whose
 * intersection *changed*, not every observed element. Deciding the active
 * section from `entries` alone therefore picks the topmost of whatever just
 * changed — which highlighted the wrong item on nearly every jump. Visible ids
 * are accumulated across callbacks instead, and the topmost is measured fresh
 * from the DOM so stored rects can't go stale.
 *
 * setState happens in the observer callback, not the effect body, so it doesn't
 * trip the cascading-render rule.
 */
export function PolicyToc({ sections }: { sections: PolicySection[] }) {
  const [active, setActive] = useState(sections[0]?.id ?? "");

  useEffect(() => {
    const headings = sections
      .map((s) => document.getElementById(s.id))
      .filter((el): el is HTMLElement => el !== null);

    if (headings.length === 0) return;

    const visible = new Set<string>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target.id);
          else visible.delete(entry.target.id);
        }

        let topmost: string | null = null;
        let topmostY = Infinity;
        for (const id of visible) {
          const y = document.getElementById(id)?.getBoundingClientRect().top;
          if (y !== undefined && y < topmostY) {
            topmostY = y;
            topmost = id;
          }
        }
        if (topmost) setActive(topmost);
      },
      {
        /* Top offset sits above where anchors land (sections use scroll-mt-28
           = 112px) so a freshly-targeted heading is inside the observed band.
           The tall bottom margin keeps a section "current" while its body is
           on screen rather than flipping at every heading. */
        rootMargin: "-100px 0px -55% 0px",
        threshold: 0,
      },
    );

    headings.forEach((h) => observer.observe(h));
    return () => observer.disconnect();
  }, [sections]);

  return (
    <nav aria-label="On this page" className="lg:sticky lg:top-28">
      <p className="eyebrow mb-4 text-muted">On this page</p>
      <ol className="space-y-0.5 border-l border-line">
        {sections.map((s, i) => {
          const current = active === s.id;
          return (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                aria-current={current ? "true" : undefined}
                className={cn(
                  "-ml-px flex gap-2.5 border-l-2 py-1.5 pl-4 text-[0.8125rem] leading-snug transition-colors duration-200",
                  current
                    ? "border-accent font-medium text-foreground"
                    : "border-transparent text-muted hover:border-line-strong hover:text-foreground",
                )}
              >
                <span className="font-mono text-[0.6875rem] opacity-60">
                  {String(i + 1).padStart(2, "0")}
                </span>
                {s.heading}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
