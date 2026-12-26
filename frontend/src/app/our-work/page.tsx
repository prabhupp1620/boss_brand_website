import type { Metadata } from "next";
import { ArrowRight, TriangleAlert } from "lucide-react";
import { getProjects, getProjectSectors } from "@/data/projects";
import { getSiteSettings } from "@/data/catalog";
import { getFaqs, getPageSections, sectionOr } from "@/data/site";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/page-hero";
import { SectionHeading } from "@/components/ui/section-heading";
import { ProjectGrid } from "@/components/our-work/project-grid";
import { FaqJsonLd, FaqSection } from "@/components/ui/faq-section";

export async function generateMetadata(): Promise<Metadata> {
  const { projectsArePlaceholder } = await getSiteSettings();
  return {
    title: "Our Work",
    description:
      "Corporate apparel, uniform and merchandise projects across corporate, manufacturing, education, healthcare, hospitality, events and gifting.",
    alternates: { canonical: "/our-work" },
    /* Spec §23/§47: don't invite search traffic to placeholder case studies.
       Set site_settings.projects_are_placeholder to 'false' once real
       projects are in. */
    robots: projectsArePlaceholder
      ? { index: false, follow: true }
      : { index: true, follow: true },
  };
}

export default async function OurWorkPage() {
  const [projects, sectors, settings, copy, heroes, faqs] = await Promise.all([
    getProjects(),
    getProjectSectors(),
    getSiteSettings(),
    getPageSections("ourwork."),
    getPageSections("page.ourwork."),
  
    getFaqs("ourwork"),
  ]);
  /* Hidden in the CRM (or not migrated yet) → today's wording, never a crash. */
  const hero = sectionOr(heroes["page.ourwork.hero"], { title: "From Design Mockup to", highlight: "Real-World Impact.", description: "Requirement, products, quantity, branding and outcome \u2014 the whole picture on every project, not just a logo wall." });
  const arePlaceholder = settings.projectsArePlaceholder;

  return (
    <>
      <PageHero
        pattern="contours"
        crumbs={[{ label: "Home", href: "/" }, { label: "Our Work" }]}
        title={hero.title}
        highlight={hero.highlight ?? undefined}
        standfirst={hero.description ?? undefined}
      />

      {/* Placeholder notice — visible while no real projects are published */}
      {arePlaceholder && (
        <section className="border-b border-line bg-amber-500/[0.07] py-5">
          <Container>
            <div className="flex items-start gap-3">
              <TriangleAlert
                className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-400"
                strokeWidth={2}
              />
              <p className="text-[0.875rem] leading-relaxed text-amber-800 dark:text-amber-300">
                <span className="font-semibold">
                  Placeholder content — awaiting real projects.
                </span>{" "}
                Every field below is a bracketed placeholder. Publishing
                invented case studies would breach the brand&apos;s own trust
                rule, so the layout is ready and the data is not. Replace the
                rows in the{" "}
                <code className="rounded-sm bg-foreground/[0.06] px-1.5 py-0.5 font-mono text-[0.8125rem]">
                  projects
                </code>{" "}
                table with actual BossBrand work, then set{" "}
                <code className="rounded-sm bg-foreground/[0.06] px-1.5 py-0.5 font-mono text-[0.8125rem]">
                  site_settings.projects_are_placeholder
                </code>{" "}
                to false. This page is set to noindex until then.
              </p>
            </div>
          </Container>
        </section>
      )}

      <section className="bg-background section-y">
        <Container>
          <ProjectGrid
            projects={projects}
            sectors={sectors}
            arePlaceholder={arePlaceholder}
          />
        </Container>
      </section>

      {/* What a project actually involves — real process, no invented outcomes */}
      {/* Hidden in the CRM → this block is left out. */}
      {copy["ourwork.process"] && (
        <section className="border-t border-line bg-surface section-y">
          <Container>
            <SectionHeading
              scroll
              eyebrow={copy["ourwork.process"].eyebrow ?? undefined}
              title={copy["ourwork.process"].title}
              description={copy["ourwork.process"].description ?? undefined}
              action={
                <ButtonLink href="/#how-it-works" variant="secondary" size="lg">
                  See the schedule
                  <ArrowRight className="size-4" strokeWidth={2.2} />
                </ButtonLink>
              }
            />
  
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  n: "01",
                  t: "Requirement",
                  d: "Team size, sizes, sectors, deadline and branding.",
                },
                {
                  n: "02",
                  t: "Mockup",
                  d: "Your artwork placed on the actual product for sign-off.",
                },
                {
                  n: "03",
                  t: "Production",
                  d: "Sampled, approved, then run with inline inspection.",
                },
                {
                  n: "04",
                  t: "Handover",
                  d: "Packed by size or by recipient, delivered to the door.",
                },
              ].map((s) => (
                <div key={s.n}>
                  <div className="card-surface h-full p-5">
                    <p className="font-mono text-[0.6875rem] text-accent-text">
                      {s.n}
                    </p>
                    <p className="mt-2.5 text-[1.0625rem] font-semibold">{s.t}</p>
                    <p className="mt-1.5 text-[0.875rem] leading-relaxed text-muted">
                      {s.d}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </Container>
        </section>
      )}

      {/* Hidden in the CRM → this block is left out. */}
      {copy["ourwork.cta"] && (
        <section className="bg-background section-y">
          <Container>
            <SectionHeading
              scroll
              eyebrow={copy["ourwork.cta"].eyebrow ?? undefined}
              title={copy["ourwork.cta"].title}
              description={copy["ourwork.cta"].description ?? undefined}
              action={
                <ButtonLink href="/quote" size="lg">
                  Start Your Project
                  <ArrowRight className="size-4" strokeWidth={2.2} />
                </ButtonLink>
              }
            />
          </Container>
        </section>
      )}

      <FaqJsonLd faqs={faqs} />
      <FaqSection faqs={faqs} section={copy["ourwork.faq"]} />
    </>
  );
}
