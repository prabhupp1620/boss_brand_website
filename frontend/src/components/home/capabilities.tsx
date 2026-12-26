"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Check,
  Clock3,
  Factory,
  Layers,
  ShieldCheck,
  Store,
  Target,
  Warehouse,
} from "lucide-react";
import type { Capability } from "@/types";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import type { PageSection } from "@/data/site";
import { StaggerIn } from "@/components/ui/stagger-in";
import { SlideBackdrop } from "./slide-backdrop";
import { SectionHeading } from "@/components/ui/section-heading";

const ICONS = {
  "ready-to-ship": Warehouse,
  "contract-manufacturing": Factory,
  storefronts: Store,
} as const;

/**
 * Where each route's card sends you.
 *
 * The card used to link to `/${slug}` — /ready-to-ship, /contract-manufacturing
 * and /storefronts — none of which are routes this site has. All three cards
 * 404'd. There is no per-route landing page to point at, so each one goes to
 * the page that actually starts that way of buying, and the label says which
 * rather than leaving a generic "explore" on a link that changes subject.
 *
 * `capabilities` is API data, so a slug added later falls back to /quote
 * instead of inventing another dead URL.
 */
const ROUTE_CTA: Record<string, { href: string; label: string }> = {
  "ready-to-ship": { href: "/products", label: "Browse stocked blanks" },
  "contract-manufacturing": { href: "/quote", label: "Send a tech pack" },
  // No storefront page exists yet; this one genuinely is a conversation.
  storefronts: { href: "/contact", label: "Talk to us about a storefront" },
};
const FALLBACK_CTA = { href: "/quote", label: "Explore this route" };

/** The axes every route is compared on, in display order. */
const AXES = [
  { key: "moq", label: "Minimum order", Icon: Layers },
  { key: "leadTime", label: "Lead time", Icon: Clock3 },
  { key: "risk", label: "Inventory risk", Icon: ShieldCheck },
  { key: "bestFor", label: "Best for", Icon: Target },
] as const;

/**
 * Three sourcing routes.
 *
 * The headline is a decision — "whichever way you need to source" — so this is
 * built as a comparison on shared axes (MOQ, lead time, who carries the risk,
 * best for) rather than three paragraphs a buyer has to diff by eye.
 *
 * Desktop shows all three side by side; below `lg` it becomes a selector,
 * because a 3-column comparison table on a phone is unreadable.
 */
export function Capabilities({
  capabilities,
  section,
}: {
  capabilities: Capability[];
  section: PageSection;
}) {
  const [active, setActive] = useState(capabilities[0].slug);
  const selected =
    capabilities.find((c) => c.slug === active) ?? capabilities[0];

  return (
    <section id="capabilities" className="relative bg-background bg-wash section-y">
      {/* A hex lattice for "one network" — a mesh of cells rather than a
          decorative swirl. Anchored to the right and held well below full
          opacity so it never competes with the comparison table. */}
      {/* Decorative layers are clipped HERE, not on the <section>.
          `overflow-hidden` on the section makes it a scroll container, and
          every `animation-timeline: view()` inside then resolves against
          the section instead of the page — the timeline never advances and
          the animation silently sits at its start frame. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        <SlideBackdrop
          variant="lattice"
          className="scroll-drift -top-1/4 left-auto -right-1/4 hidden aspect-square h-[150%] w-auto opacity-[0.13] lg:block"
        />
      </div>

      <Container className="relative">
        <SectionHeading
          eyebrow={section.eyebrow ?? undefined}
          title={section.title}
          description={section.description ?? undefined}
        />

        {/* ---- Mobile / tablet: selector + one panel ---------------- */}
        <div className="mt-12 lg:hidden">
          <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {capabilities.map((cap) => (
              <button
                key={cap.slug}
                type="button"
                onClick={() => setActive(cap.slug)}
                aria-pressed={active === cap.slug}
                className={cn(
                  "shrink-0 rounded-full border px-3.5 py-2 text-[0.8125rem] font-medium whitespace-nowrap transition-all duration-300",
                  active === cap.slug
                    ? "border-accent bg-accent text-accent-foreground"
                    : "border-line text-muted",
                )}
              >
                {cap.title}
              </button>
            ))}
          </div>

          <RouteCard capability={selected} highlighted className="mt-4" />
        </div>

        {/* ---- Desktop: all three, cross-comparable ---------------- */}
        <StaggerIn
          step={110}
          className="mt-14 hidden gap-5 lg:grid lg:grid-cols-3"
        >
          {capabilities.map((cap) => (
            <article key={cap.slug} className="h-full">
              <RouteCard
                capability={cap}
                highlighted={active === cap.slug}
                onActivate={() => setActive(cap.slug)}
              />
            </article>
          ))}
        </StaggerIn>
      </Container>
    </section>
  );
}

function RouteCard({
  capability,
  highlighted,
  onActivate,
  className,
}: {
  capability: Capability;
  highlighted?: boolean;
  onActivate?: () => void;
  className?: string;
}) {
  const Icon = ICONS[capability.slug as keyof typeof ICONS];
  const cta = ROUTE_CTA[capability.slug] ?? FALLBACK_CTA;

  return (
    <div
      onMouseEnter={onActivate}
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-3xl border bg-surface-raised transition-all duration-500 ease-[var(--ease-out-expo)]",
        /* No translate on the active card: shifting one column breaks
           alignment with the other two, which is the point of a comparison. */
        highlighted
          ? "border-accent/45 shadow-[0_30px_70px_-30px_var(--shadow-brand)]"
          : "border-line hover:border-line-strong",
        className,
      )}
    >
      {/* Conic sweep on the active card. Sits in a -inset-px ring behind an
          opaque inner surface, so only the 1px edge shows as a travelling
          highlight. Hidden entirely when the card isn't active. */}
      {highlighted && (
        <span aria-hidden className="pointer-events-none absolute -inset-px overflow-hidden rounded-3xl">
          <span
            className="animate-spin-slow absolute top-1/2 left-1/2 aspect-square w-[180%] -translate-x-1/2 -translate-y-1/2 opacity-45"
            style={{
              background:
                "conic-gradient(from 0deg, transparent 0deg, var(--accent) 60deg, var(--accent-2) 110deg, transparent 170deg, transparent 360deg)",
              ["--spin-duration" as string]: "7s",
            }}
          />
          <span className="absolute inset-px rounded-3xl bg-surface-raised" />
        </span>
      )}

      {/* Accent rule marks the active route */}
      <span
        aria-hidden
        className={cn(
          "relative block h-0.5 transition-all duration-500 ease-[var(--ease-out-expo)]",
          highlighted ? "bg-grad-accent w-full" : "w-0 bg-accent",
        )}
      />

      <div className="relative p-7">
        <span
          className={cn(
            "grid size-12 place-items-center rounded-2xl transition-colors duration-500",
            highlighted
              ? "bg-grad-accent text-accent-foreground"
              : "bg-foreground/[0.045] text-accent-text",
          )}
        >
          <Icon className="size-[1.35rem]" strokeWidth={1.7} />
        </span>

        <h3 className="mt-6 text-2xl">{capability.title}</h3>
        {/* Reserved height keeps the comparison rows below on a shared
            baseline whatever the copy length. */}
        <p className="mt-3 text-[0.9375rem] leading-relaxed text-muted lg:min-h-[5.25rem]">
          {capability.description}
        </p>
      </div>

      {/* ---- The comparison axes ------------------------------------ */}
      <dl className="relative divide-y divide-line border-y border-line">
        {AXES.map(({ key, label, Icon: AxisIcon }) => (
          <div
            key={key}
            className="grid grid-cols-[1fr_auto] items-baseline gap-3 px-7 py-3"
          >
            <dt className="flex items-center gap-2 text-[0.75rem] text-muted">
              <AxisIcon className="size-3.5 shrink-0" strokeWidth={1.9} />
              {label}
            </dt>
            <dd className="text-right text-[0.8125rem] font-medium">
              {capability.compare[key]}
            </dd>
          </div>
        ))}
      </dl>

      <div className="relative flex flex-1 flex-col p-7">
        <ul className="space-y-2.5">
          {capability.highlights.map((h) => (
            <li key={h} className="flex gap-2.5 text-[0.875rem] text-foreground/80">
              <Check className="mt-0.5 size-4 shrink-0 text-accent-text" strokeWidth={2.4} />
              {h}
            </li>
          ))}
        </ul>

        <Link
          href={cta.href}
          className="mt-7 inline-flex items-center gap-1.5 text-sm font-medium text-foreground"
        >
          {cta.label}
          <ArrowUpRight
            className="size-4 text-accent-text transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
            strokeWidth={2.2}
          />
        </Link>
      </div>
    </div>
  );
}
