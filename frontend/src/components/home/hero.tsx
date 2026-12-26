import type { Collection, Stat } from "@/types";
import { CountUp } from "@/components/ui/count-up";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { Aurora } from "@/components/ui/aurora";
import { HeroCarousel, type HeroVideo } from "./hero-carousel";
import type { SiteSettings } from "@/data/catalog";

/**
 * The banner.
 *
 * Structure follows the reference site: it is a carousel, not a fixed
 * headline. Left column carries the slide's label, title, description and two
 * CTAs; right column carries the product; both advance together.
 *
 * Note this replaced a static brand headline ("Manufacturing, wired directly
 * into your brand."). The banner is now product-led — the h1 is the
 * collection name and rotates. If the positioning line needs to come back it
 * belongs above the carousel as a strapline, not inside a slide.
 */
/**
 * The banner carousel's leading film, or nothing.
 *
 * Built here rather than inside the carousel so the carousel stays a
 * presentational component that takes slides — it has no business knowing
 * what a SiteSettings row looks like. A blank URL means no film, which is
 * how the banner behaves before any footage is uploaded.
 */
function filmSlide(settings: SiteSettings): HeroVideo | null {
  const src = settings.heroSlideVideoUrl;
  if (!src) return null;
  return {
    src,
    poster: settings.heroSlideVideoPoster ?? null,
    title: settings.heroSlideVideoTitle ?? "Inside the floor",
    tagline:
      settings.heroSlideVideoBlurb ??
      "Fabric to finished carton, on one floor.",
    label: settings.heroSlideVideoLabel ?? null,
    href: settings.heroSlideVideoHref ?? "/our-work",
  };
}

export function Hero({
  stats,
  collections,
  settings,
}: {
  stats: Stat[];
  collections: Collection[];
  /** Carries the banner's intro film and factory shot. */
  settings: SiteSettings;
}) {
  return (
    <section className="relative overflow-hidden surface-inverse bg-hero-grad pt-32 pb-10 sm:pt-40 sm:pb-12 lg:pt-44 lg:pb-20">
      {/* Depth, back to front: drifting accent blobs, then the grid, which
          fades out toward the edges so the blobs read through it. */}
      <Aurora />
      <div aria-hidden className="absolute inset-0 bg-grid-on-inverse mask-radial-fade" />

      <Container className="relative">
        <HeroCarousel collections={collections} video={filmSlide(settings)} />

        {/* ---- Proof strip -------------------------------------------
            Static, below the rotating content.

            Previously each cell had an `sr-only` <dt> carrying the label AND a
            visible <p> repeating it, so assistive tech announced "Cities
            served" twice. Now the <dt> IS the visible label and the order is
            flipped with flex-col-reverse, which keeps the value on top
            visually without duplicating anything. */}
        <Reveal delay={0.32}>
          <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-white/10 bg-white/[0.07] sm:grid-cols-4 lg:mt-14">
            {stats.map((stat, i) => (
              <div
                key={stat.label}
                className="group/stat relative flex flex-col-reverse gap-1.5 bg-[var(--p-navy-950)]/60 p-5 backdrop-blur-sm transition-colors duration-500 hover:bg-[var(--p-navy-950)]/30 sm:p-6"
              >
                <dt className="text-[0.8125rem] leading-tight text-muted">
                  {stat.label}
                  {stat.detail && (
                    <span className="mt-0.5 block text-[0.6875rem] text-muted/70">
                      {stat.detail}
                    </span>
                  )}
                </dt>
                <dd className="tabular font-display text-[2.25rem] leading-none font-extrabold tracking-tight text-white sm:text-[2.75rem]">
                  <CountUp to={stat.to} duration={1500 + i * 180} />
                  {stat.suffix && (
                    <span className="text-accent-text">{stat.suffix}</span>
                  )}
                </dd>

                {/* Accent rule that draws itself across on hover. */}
                <span
                  aria-hidden
                  className="bg-grad-accent absolute inset-x-0 top-0 h-0.5 w-0 transition-all duration-700 ease-[var(--ease-out-expo)] group-hover/stat:w-full"
                />
              </div>
            ))}
          </dl>
        </Reveal>

      </Container>
    </section>
  );
}
