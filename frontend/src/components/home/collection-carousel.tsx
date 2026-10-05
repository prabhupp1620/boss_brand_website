"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import type { Collection } from "@/types";
import { formatNumber } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import type { PageSection } from "@/data/site";
import { SectionHeading } from "@/components/ui/section-heading";
import { useCarousel } from "@/components/ui/use-carousel";
import { BRAND_FILL, Garment } from "@/components/product/garment";
import { SlideBackdrop } from "./slide-backdrop";

/**
 * "Shop Our Collections" — the carousel counterpart of the section on
 * bossbrand.in.
 *
 * Design constraint worth knowing: the collection banners already have the
 * collection name and the BOSSBRAND logo typeset into the artwork. So the
 * slide deliberately does NOT overlay a heading — that would double up the
 * title. Metadata sits in a footer strip beneath the art instead, and the
 * 3:2 aspect matches the source images so nothing gets cropped.
 *
 * Native scroll-snap does the paging: it gives real touch/trackpad inertia and
 * keyboard scrolling for free, and degrades to a plain scroller without JS.
 *
 * The track autoplays every 2.6s and loops at the end. It stops the moment the
 * pointer is over it, focus lands inside, the tab is hidden, or the section
 * leaves the viewport — see useCarousel.
 *
 * The track itself is the stagger group: the heading lands first, then the
 * cards release one by one as the section scrolls in. It shares the autoplay
 * observer rather than adding a second one.
 */
export function CollectionCarousel({
  collections,
  section,
}: {
  collections: Collection[];
  section: PageSection;
}) {
  const { ref, page, atStart, atEnd, progress, revealed } = useCarousel({
    autoPlay: 2600,
  });

  return (
    <section
      id="collections"
      className="relative border-y border-line bg-surface bg-wash section-y"
    >
      {/* Decorative layer is clipped here, not on the <section>:
          `overflow-hidden` there would make it a scroll container and break
          every view() timeline inside. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Ribbons drifting against the scroll — diagonals suit a row that
            itself travels sideways. */}
        <SlideBackdrop
          variant="ribbons"
          className="scroll-drift top-auto -right-[22%] -bottom-1/2 hidden aspect-square h-[150%] w-auto opacity-[0.12] lg:block"
        />
      </div>

      <Container className="relative">
        <SectionHeading
          scroll
          eyebrow={section.eyebrow ?? undefined}
          title={section.title}
          description={section.description ?? undefined}
          action={
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => page(-1)}
                disabled={atStart}
                aria-label="Previous collections"
                className="grid size-11 place-items-center rounded-full border border-line-strong bg-surface-raised text-foreground transition-all duration-300 hover:border-accent hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-35"
              >
                <ArrowLeft className="size-4" strokeWidth={2.2} />
              </button>
              <button
                type="button"
                onClick={() => page(1)}
                disabled={atEnd}
                aria-label="Next collections"
                className="grid size-11 place-items-center rounded-full border border-line-strong bg-surface-raised text-foreground transition-all duration-300 hover:border-accent hover:bg-accent hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-35"
              >
                <ArrowRight className="size-4" strokeWidth={2.2} />
              </button>
            </div>
          }
        />
      </Container>

      {/* Track breaks out of the Container so slides can bleed off the right
          edge — the visual cue that there's more to scroll. */}
      <div
        ref={ref}
        data-shown={revealed ? "" : undefined}
        style={{ ["--stagger" as string]: "70ms" }}
        className="stagger-group mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 [scrollbar-width:none] sm:px-8 lg:px-12 [&::-webkit-scrollbar]:hidden"
        role="region"
        aria-label="Product collections"
      >
        {collections.map((c, i) => (
          <article
            key={c.slug}
            data-slide
            className="w-[84%] shrink-0 snap-start sm:w-[46%] lg:w-[31.5%] xl:w-[26%]"
          >
            <Link
              href={`/collections/${c.slug}`}
              /* Its own gesture: the artwork zooms and a scrim rises to meet the
                  copy, so the card reads as OPENING. The lift-plus-sheen it
                  used before was the same move as the trust pillars and the
                  product cards. */
              className="group block overflow-hidden rounded-[1.75rem] border border-line bg-surface-raised transition-colors duration-500 ease-[var(--ease-out-expo)] hover:border-accent/45"
            >
              {/* 3:2 matches the source banners exactly, so the typography
                  baked into the artwork is never cropped. */}
              <div className="relative aspect-[3/2] overflow-hidden bg-surface">
                {c.image ? (
                  <Image
                    src={c.image}
                    alt={c.name}
                    fill
                    sizes="(min-width: 1280px) 26vw, (min-width: 1024px) 32vw, (min-width: 640px) 46vw, 84vw"
                    className="object-cover transition-transform duration-[1100ms] ease-[var(--ease-out-expo)] group-hover:scale-[1.12]"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center p-10">
                    <Garment type={c.garment} colour={BRAND_FILL} />
                  </div>
                )}

                {/* Warm scrim deepens on hover to lift the card off the page */}
                <div
                  aria-hidden
                  className="absolute inset-0 bg-gradient-to-t from-accent/30 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover:opacity-100"
                />

                {/* Scrim rising from the foot of the artwork on hover. */}
                <div
                  aria-hidden
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3 origin-bottom scale-y-0 transition-transform duration-600 ease-[var(--ease-out-expo)] group-hover:scale-y-100"
                  style={{
                    background:
                      "linear-gradient(to top, var(--p-navy-950) 0%, transparent 100%)",
                  }}
                />

                <span className="absolute top-3.5 left-3.5 rounded-full bg-background/75 px-2 py-0.5 font-mono text-[0.625rem] text-foreground/70 backdrop-blur">
                  {String(i + 1).padStart(2, "0")} / {collections.length}
                </span>
              </div>

              {/* Accent rule that draws itself across on hover */}
              <span
                aria-hidden
                className="bg-grad-accent block h-0.5 w-0 transition-all duration-700 ease-[var(--ease-out-expo)] group-hover:w-full"
              />

              <div className="p-5">
                <p className="text-[0.8125rem] leading-snug text-muted">
                  {c.tagline}
                </p>

                <div className="mt-4 flex items-end justify-between gap-3 border-t border-line pt-4">
                  <div>
                    <p className="font-mono text-[0.6875rem] text-muted">
                      {formatNumber(c.skuCount)} SKUs · MOQ{" "}
                      {formatNumber(c.moq)}
                    </p>
                  </div>

                  <span className="flex items-center gap-1.5 text-[0.8125rem] font-medium text-foreground">
                    Shop
                    <span className="grid size-8 place-items-center rounded-full border border-line-strong transition-all duration-400 group-hover:border-accent group-hover:bg-accent group-hover:text-accent-foreground">
                      <ArrowUpRight className="size-3.5" strokeWidth={2.2} />
                    </span>
                  </span>
                </div>
              </div>
            </Link>
          </article>
        ))}
      </div>

      {/* Scroll progress — a quieter substitute for dot pagination when there
          are eight slides and a partial one always in view. */}
      <Container className="mt-4">
        <div className="h-0.5 w-full overflow-hidden rounded-full bg-foreground/[0.08]">
          <div
            className="h-full rounded-full bg-accent transition-[width] duration-200"
            style={{ width: `${Math.max(progress * 100, 6)}%` }}
          />
        </div>
      </Container>
    </section>
  );
}
