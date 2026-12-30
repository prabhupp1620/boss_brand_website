import { Container } from "@/components/ui/container";
import { iconByName } from "@/lib/icons";
import type { ContentBlock } from "@/data/site";
import { StaggerIn } from "@/components/ui/stagger-in";
import { TileBackdrop } from "@/components/ui/tile-backdrop";

/**
 * Trust strip, per spec §11.
 *
 * Replaces the client-logo marquee that previously sat here. That marquee
 * displayed Amazon, Samsung, Wipro, Infosys, Flipkart, Zomato, Tata Digital,
 * Swiggy, Reliance and HDFC Bank as customers — none of which were real.
 * Spec §47 forbids inventing customer logos, and implying those relationships
 * is a legal exposure, not just a content problem.
 *
 * These five are capability statements rather than claims about scale, so they
 * need no verification. Spec §11: "Do not use fake numbers."
 *
 * Presented as cards rather than a plain row: they stagger in on scroll, and
 * each lifts with a gradient hairline and a sheen pass on hover. The icon
 * chip fills with the accent gradient at the same time, which is what makes
 * the row read as interactive rather than as a static list of words.
 */
export function TrustStrip({ pillars }: { pillars: ContentBlock[] }) {
  return (
    <section className="relative overflow-hidden bg-background py-10 sm:py-12">
      <Container>
        <StaggerIn
          as="ul"
          step={80}
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5"
        >
          {pillars.map((pillar) => {
            const Icon = iconByName(pillar.icon);
            const { title: label, body: note } = pillar;
            return (
            <li key={label}>
              {/*
                Its own gesture: an accent panel WIPES UP from the bottom and
                the icon turns into it. No lift, no top rule, no sheen — the
                pillars, the collection cards and the product cards were all
                running the same three effects, which read as one component
                repeated rather than three.
              */}
              <div className="group/pill group/tile relative h-full overflow-hidden rounded-xl border border-line bg-surface-raised p-4 transition-colors duration-500 ease-[var(--ease-out-expo)] hover:border-accent/45">
                <TileBackdrop image={pillar.imageUrl} icon={Icon} size="sm" />
                <span
                  aria-hidden
                  className="pointer-events-none absolute inset-0 origin-bottom scale-y-0 bg-accent/[0.07] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/pill:scale-y-100"
                />

                {Icon && (
                  <span className="relative grid size-10 place-items-center rounded-lg bg-accent/[0.09] text-accent-text transition-all duration-500 ease-[var(--ease-out-expo)] group-hover/pill:-rotate-6 group-hover/pill:bg-grad-accent group-hover/pill:text-accent-foreground">
                    <Icon
                      className="size-[1.15rem] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/pill:rotate-6"
                      strokeWidth={1.9}
                    />
                  </span>
                )}

                <p className="relative mt-3.5 text-[0.9375rem] leading-tight font-medium">
                  {label}
                </p>
                <p className="relative mt-1 text-[0.75rem] leading-snug text-muted">
                  {note}
                </p>
              </div>
            </li>
            );
          })}
        </StaggerIn>
      </Container>

      {/* Gradient hairline instead of a flat border — fades out at both ends
          so it reads as a light source rather than a rule. */}
      <span
        aria-hidden
        className="bg-grad-accent absolute inset-x-0 bottom-0 h-px opacity-45 mask-fade-x"
      />
    </section>
  );
}
