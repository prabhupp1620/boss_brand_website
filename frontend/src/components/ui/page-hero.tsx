import Link from "next/link";
import { Container } from "./container";
import { Aurora } from "./aurora";
import { SlideBackdrop, type PatternName } from "@/components/home/slide-backdrop";

export interface Crumb {
  label: string;
  href?: string;
}

/**
 * Shared page header: breadcrumb, H1, standfirst, optional actions.
 *
 * Every inner page repeated this block; extracting it keeps the navy band,
 * spacing and breadcrumb markup identical everywhere (spec §52 — reusable
 * components, no duplicated HTML).
 *
 * Depth is layered back to front: the gradient band, drifting accent blobs, an
 * abstract pattern, then the grid. `pattern` lets each page pick a shape that
 * matches its subject, so the six inner pages don't all open identically.
 *
 * Copy arrives with scroll-linked reveals rather than the one-shot `Reveal`,
 * so the header also animates when a visitor scrolls back up to it.
 */
export function PageHero({
  crumbs,
  title,
  highlight,
  standfirst,
  pattern = "orbits",
  children,
}: {
  crumbs: Crumb[];
  title: string;
  /** Rendered in the accent after the title — the emphasised half. */
  highlight?: string;
  standfirst?: string;
  /** Abstract shape behind the copy. Pick one that suits the page. */
  pattern?: PatternName;
  /** Chips, stats or CTAs rendered under the standfirst. */
  children?: React.ReactNode;
}) {
  return (
    <section className="relative surface-inverse bg-hero-grad pt-32 pb-12 sm:pt-40 sm:pb-14 lg:pb-16">
      {/* Decorative layers clipped HERE, not on the <section>: overflow-hidden
          there would make it a scroll container and freeze every view()
          timeline inside. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <Aurora />
        <SlideBackdrop
          variant={pattern}
          className="top-auto -right-[12%] -bottom-2/3 hidden aspect-square h-[240%] w-auto opacity-[0.3] lg:block"
        />
        <div className="absolute inset-0 bg-grid-on-inverse mask-radial-fade" />
        {/* Lit rim along the bottom edge, fading at both ends. */}
        <span className="bg-grad-accent absolute inset-x-0 bottom-0 h-px opacity-50 mask-fade-x" />
      </div>

      <Container className="relative">
        <nav aria-label="Breadcrumb" className="scroll-in-left mb-6">
          <ol className="flex flex-wrap items-center gap-2 font-mono text-[0.6875rem] tracking-wider text-muted uppercase">
            {crumbs.map((c, i) => (
              <li key={c.label} className="flex items-center gap-2">
                {i > 0 && <span aria-hidden>/</span>}
                {c.href ? (
                  <Link href={c.href} className="transition-colors hover:text-accent-text">
                    {c.label}
                  </Link>
                ) : (
                  <span className="text-foreground">{c.label}</span>
                )}
              </li>
            ))}
          </ol>
        </nav>

        <h1 className="scroll-rise scroll-step-1 text-display-md">
          {title}
          {highlight && (
            <>
              {" "}
              {/* Gradient across the emphasised half. On this dark band the
                  utility uses the lifted accent stops, so it stays legible in
                  palettes where the raw accent is only ~3:1 here. */}
              <span className="text-grad-accent">{highlight}</span>
            </>
          )}
        </h1>

        {standfirst && (
          <p className="scroll-rise scroll-step-2 mt-5 max-w-2xl text-lg leading-relaxed text-muted">
            {standfirst}
          </p>
        )}

        {children && (
          <div className="scroll-rise scroll-step-3">{children}</div>
        )}
      </Container>
    </section>
  );
}
