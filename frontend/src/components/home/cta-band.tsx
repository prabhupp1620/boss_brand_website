import { ArrowRight, CalendarDays } from "lucide-react"; 
import Image from "next/image";
import { Container } from "@/components/ui/container";
import type { PageSection } from "@/data/site";
import type { Collection } from "@/types";
import { BrandHub } from "./brand-hub";
import { ButtonLink } from "@/components/ui/button";
import { Aurora } from "@/components/ui/aurora";
import { SlideBackdrop } from "./slide-backdrop";


export function CtaBand({
  section,
  collections,
}: {
  section: PageSection;
  collections: Collection[];
}) {
  return (
    <section className="bg-background pb-8 sm:pb-10 lg:pb-14">
      <Container>
        {/* The band arrives as one block, scroll-linked.

            `scroll-band-in` sits on this WRAPPER rather than on the card
            itself: the card already runs `animate-grad-drift`, and the
            `animation` shorthand from a second class would replace it — one
            element cannot carry both. Splitting them lets the gradient keep
            drifting while the block scales in. */}
        <div className="scroll-band-in">
          {/* The one fully saturated block on the page — it earns attention
              precisely because nothing else competes at this intensity. */}
          <div className="animate-grad-drift [--drift-duration:26s] relative rounded-3xl surface-inverse bg-hero-grad px-6 py-12 text-center sm:rounded-[2.5rem] sm:px-10 sm:py-14 lg:px-14 lg:py-16 lg:text-left">
            {/* Decorative layers clipped HERE, not on the card. The card
                carried `overflow-hidden` to keep these inside its rounded
                corners, which made it a scroll container — every view()
                timeline inside froze, leaving the copy stuck at 0.72 opacity.
                The wrapper takes the clipping and the radius instead. */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-3xl sm:rounded-[2.5rem]"
            >
              {/* The blobs were fixed white/gold; Aurora draws them from the
                  palette's two accent stops and drifts them instead. */}
              <Aurora />

              {/* Slow-turning arcs behind the copy. Rays were tried first and
                  read as scratches across the headline — straight lines at
                  this scale are too aggressive to sit under text. Arcs curve
                  away from the centre instead, so the middle stays clear. */}
              <SlideBackdrop
                variant="orbits"
                spin
                className="left-1/2 aspect-square h-[210%] w-auto -translate-x-1/2 opacity-[0.28] [--spin-duration:150s]"
              />

              {/* The crowned B as a watermark — the brand mark used as one of
                  the abstract layers rather than as signage. Held very low and
                  masked to a soft edge so it reads as texture; at full strength
                  a logo behind a headline looks like a mistake, not a motif. */}
              <Image
                src="/brand/shield-512.png"
                alt=""
                aria-hidden
                width={512}
                height={512}
                className="scroll-drift absolute top-1/2 left-1/2 h-[150%] w-auto max-w-none -translate-x-1/2 -translate-y-1/2 opacity-[0.06] mix-blend-luminosity"
                style={{
                  maskImage:
                    "radial-gradient(closest-side, #000 45%, transparent 92%)",
                  WebkitMaskImage:
                    "radial-gradient(closest-side, #000 45%, transparent 92%)",
                }}
              />

              <div className="absolute inset-0 bg-grid-on-inverse mask-radial-fade" />

              {/* Hairline of pure accent gradient along the top edge — reads
                  as a lit rim on the card. */}
              <div className="bg-grad-accent absolute inset-x-0 top-0 h-px opacity-70" />
            </div>

            {/* Two columns from lg: copy left, diagram right. Stacked, the
                band ran to most of a viewport for what is a closing CTA. */}
            <div className="relative grid items-center gap-10 text-left lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-14">
            <div className="max-w-xl">
              <p className="scroll-rise scroll-step-1 eyebrow text-white/70">
                {section.eyebrow}
              </p>
              {/* Kept short on purpose: past ~50 characters this headline
                  cannot sit on one line at any viewport. */}
              <h2 className="scroll-rise scroll-step-2 mt-5 text-display-sm text-white">
                {section.title}
              </h2>
              <p className="scroll-rise scroll-step-2 mx-auto mt-5 max-w-xl text-lg leading-relaxed text-white/80 lg:mx-0">
                {section.description}
              </p>

              <div className="scroll-rise scroll-step-3 mt-8 flex flex-col justify-center gap-3 sm:flex-row lg:justify-start">
                <ButtonLink
                  href={section.ctaHref ?? "/quote"}
                  size="lg"
                  variant="inverse"
                >
                  {section.ctaLabel ?? "Get a quote"}
                  <ArrowRight className="size-4" strokeWidth={2.2} />
                </ButtonLink>
                <ButtonLink
                  /* ?intent= is what tells sales this was the call button
                     rather than a general enquiry; ContactForm passes it
                     straight through to contact_requests.intent. It stays
                     "factory-call" so the enquiries already logged under that
                     value keep lining up with the ones this button sends. */
                  href="/contact?intent=factory-call"
                  size="lg"
                  variant="ghost"
                  className="border border-white/35 text-white hover:bg-white/15 hover:text-white"
                >
                  <CalendarDays className="size-4" strokeWidth={1.9} />
                  Schedule a call
                </ButtonLink>
              </div>

              <p className="scroll-rise scroll-step-3 mt-8 font-mono text-[0.6875rem] tracking-wider text-white/55 uppercase">
                {section.note}
              </p>
            </div>

              <BrandHub collections={collections} />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
