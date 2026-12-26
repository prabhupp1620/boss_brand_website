import type { Metadata } from "next";
import { AlertTriangle, ArrowRight } from "lucide-react";
import { getCompany } from "@/data/company";
import { getSiteSettings } from "@/data/catalog";
import { getContentBlocks, getFaqs, getPageSections, sectionOr } from "@/data/site";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { StaggerIn } from "@/components/ui/stagger-in";
import { ButtonLink } from "@/components/ui/button";
import { FaqJsonLd, FaqSection } from "@/components/ui/faq-section";
import { iconByName } from "@/lib/icons";
import type { ContentBlock, PageSection } from "@/data/site";

export async function generateMetadata(): Promise<Metadata> {
  const { aboutIsDraft } = await getSiteSettings();
  return {
    title: "About us",
    description:
      "Who BossBrand is, where we are going and what we commit to — a Bengaluru-based corporate apparel and gifting manufacturer.",
    alternates: { canonical: "/about" },
    /* Same discipline as the policy pages: do not invite search traffic to
       a drafting scaffold. Flip `site_settings.about_is_draft` to 'false'
       once the real story, vision and mission are in. */
    robots: aboutIsDraft
      ? { index: false, follow: true }
      : { index: true, follow: true },
  };
}

export default async function AboutPage() {
  const [company, settings, copy, heroes, vision, mission, faqs] =
    await Promise.all([
      getCompany(),
      getSiteSettings(),
      getPageSections("about."),
      getPageSections("page.about."),
      getContentBlocks("about.vision"),
      getContentBlocks("about.mission"),
      getFaqs("about"),
    ]);
  const hero = heroes["page.about.hero"];
  const draft = settings.aboutIsDraft ?? true;

  return (
    <>
      <FaqJsonLd faqs={faqs} />

      <PageHero
        pattern="ribbons"
        crumbs={[{ label: "Home", href: "/" }, { label: "About us" }]}
        title={hero?.title ?? "About"}
        highlight={hero?.highlight ?? undefined}
        standfirst={hero?.description ?? undefined}
      />

      {/* The notice is not decoration. This page carries a drafting
          scaffold until the real copy lands, and a visitor reading
          "[Vision point 1]" deserves to be told why rather than left to
          conclude the site is broken. */}
      {draft && (
        <Container>
          <p className="-mt-2 flex items-start gap-2.5 rounded-xl border border-amber-500/30 bg-amber-500/[0.07] px-4 py-3 text-[0.8125rem] leading-relaxed text-amber-700 dark:text-amber-400">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
            <span>
              <strong className="font-semibold">Draft.</strong> The story,
              vision and mission below are placeholders awaiting the real
              copy. This page is kept out of search results until then.
            </span>
          </p>
        </Container>
      )}

      {/* ---- Story ------------------------------------------------- */}
      <Prose section={copy["about.story"]}>
        <p className="text-[0.9375rem] leading-relaxed text-muted">
          {company.descriptor}. Bulk orders, corporate gifting, custom
          uniforms and branding — shipped from {company.city}.
        </p>
      </Prose>

      {/* ---- Vision ------------------------------------------------ */}
      <Points
        section={copy["about.vision"]}
        blocks={vision}
        id="vision"
        surface
      />

      {/* ---- Mission ----------------------------------------------- */}
      <Points section={copy["about.mission"]} blocks={mission} id="mission" />

      <FaqSection
        faqs={faqs}
        section={sectionOr(copy["about.faq"], { title: "About BossBrand" })}
      />

      {copy["about.cta"] && (
        <section className="border-t border-line bg-surface section-y">
          <Container>
            <SectionHeading
              scroll
              eyebrow={copy["about.cta"].eyebrow ?? undefined}
              title={copy["about.cta"].title}
              description={copy["about.cta"].description ?? undefined}
              action={
                <ButtonLink
                  href={copy["about.cta"].ctaHref ?? "/quote"}
                  size="lg"
                >
                  {copy["about.cta"].ctaLabel ?? "Get a quote"}
                  <ArrowRight className="size-4" strokeWidth={2.2} />
                </ButtonLink>
              }
            />
          </Container>
        </section>
      )}
    </>
  );
}

/* ----------------------------------------------------------- fragments */

function Prose({
  section,
  children,
}: {
  section: PageSection | undefined;
  children?: React.ReactNode;
}) {
  if (!section) return null;
  return (
    <section className="bg-background section-y">
      <Container>
        <div className="max-w-3xl">
          <SectionHeading
            scroll
            eyebrow={section.eyebrow ?? undefined}
            title={section.title}
            description={section.description ?? undefined}
          />
          <div className="mt-8">{children}</div>
        </div>
      </Container>
    </section>
  );
}

function Points({
  section,
  blocks,
  id,
  surface = false,
}: {
  section: PageSection | undefined;
  blocks: ContentBlock[];
  /** Anchor target, so the footer can link straight to Vision or Mission. */
  id: string;
  surface?: boolean;
}) {
  if (!section || blocks.length === 0) return null;
  return (
    <section
      id={id}
      /* scroll-mt clears the fixed header when a footer link lands here. */
      className={`scroll-mt-24 border-t border-line section-y ${
        surface ? "bg-surface" : "bg-background"
      }`}
    >
      <Container>
        <SectionHeading
          scroll
          eyebrow={section.eyebrow ?? undefined}
          title={section.title}
          description={section.description ?? undefined}
        />
        <StaggerIn
          as="ul"
          step={80}
          className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
        >
          {blocks.map((block) => {
            const Icon = iconByName(block.icon);
            return (
              <li key={block.title}>
                <div className="flex h-full gap-4 rounded-2xl border border-line bg-surface-raised p-5">
                  {Icon && (
                    <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent/[0.1] text-accent-text">
                      <Icon className="size-[1.15rem]" strokeWidth={1.9} />
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="text-[0.9375rem] leading-snug font-semibold">
                      {block.title}
                    </p>
                    <p className="mt-1.5 text-[0.8125rem] leading-relaxed text-muted">
                      {block.body}
                    </p>
                  </div>
                </div>
              </li>
            );
          })}
        </StaggerIn>
      </Container>
    </section>
  );
}
