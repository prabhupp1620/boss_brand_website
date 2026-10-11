import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowUpRight,
  CalendarClock,
  Mail,
  MessageCircle,
  ScrollText,
  TriangleAlert,
} from "lucide-react";
import { getCompany } from "@/data/company";
import { getPolicies, policyBySlug } from "@/data/policies";
import { getSiteSettings } from "@/data/catalog";
import { Container } from "@/components/ui/container";
import { PageHero } from "@/components/ui/page-hero";
import { Reveal } from "@/components/ui/reveal";
import { PolicyToc } from "@/components/policy/policy-toc";

export async function generateStaticParams() {
  const policies = await getPolicies();
  return policies.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(
  props: PageProps<"/policies/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const policy = await policyBySlug(slug);
  if (!policy) return { title: "Policy not found" };

  return {
    title: policy.title,
    description: policy.summary,
    alternates: { canonical: `/policies/${slug}` },
    /* Spec §35: draft legal text shouldn't be indexed as though it were
       binding. Per policy — a finished one is indexed while the drafts
       around it are not. Clear `policies.is_draft` once reviewed. */
    robots: policy.isDraft
      ? { index: false, follow: true }
      : { index: true, follow: true },
  };
}

export default async function PolicyPage(
  props: PageProps<"/policies/[slug]">,
) {
  const { slug } = await props.params;
  const [policy, policies, company, settings] = await Promise.all([
    policyBySlug(slug),
    getPolicies(),
    getCompany(),
    getSiteSettings(),
  ]);
  if (!policy) notFound();

  const others = policies.filter((p) => p.slug !== slug);

  return (
    <>
      <PageHero
        crumbs={[
          { label: "Home", href: "/" },
          { label: "Policies" },
          { label: policy.title },
        ]}
        title={policy.title}
        standfirst={policy.summary}
      >
        <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-[0.8125rem] text-muted">
          <span className="flex items-center gap-2">
            <CalendarClock className="size-4" strokeWidth={1.9} />
            Last updated {policy.updatedLabel ?? settings.policyUpdated}
          </span>
          <span className="flex items-center gap-2">
            <ScrollText className="size-4" strokeWidth={1.9} />
            {policy.sections.length} sections
          </span>
        </div>
      </PageHero>

      {/* Draft notice — shown only while THIS policy is a draft. */}
      {policy.isDraft && (
        <section className="border-b border-line bg-amber-500/[0.07] py-5">
          <Container>
            <div className="flex items-start gap-3">
              <TriangleAlert
                className="mt-0.5 size-4 shrink-0 text-amber-700 dark:text-amber-400"
                strokeWidth={2}
              />
              <p className="text-[0.875rem] leading-relaxed text-amber-800 dark:text-amber-300">
                <span className="font-semibold">
                  Draft — pending legal review.
                </span>{" "}
                This is a drafting scaffold, not a finished policy, and it is not
                legal advice. Values in{" "}
                <code className="rounded-sm bg-foreground/[0.06] px-1.5 py-0.5 font-mono text-[0.8125rem]">
                  [brackets]
                </code>{" "}
                are business decisions only BossBrand can set. Complete them,
                have the result reviewed against Indian consumer and
                data-protection law, then clear{" "}
                <code className="rounded-sm bg-foreground/[0.06] px-1.5 py-0.5 font-mono text-[0.8125rem]">
                  is_draft
                </code>{" "}
                on this policy&rsquo;s row in the{" "}
                <code className="rounded-sm bg-foreground/[0.06] px-1.5 py-0.5 font-mono text-[0.8125rem]">
                  policies
                </code>{" "}
                table. This page is noindex until then; policies that are
                already final are unaffected.
              </p>
            </div>
          </Container>
        </section>
      )}

      {/* ---- Body ------------------------------------------------- */}
      <section className="bg-background section-y">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-16">
            {/* Contents */}
            <aside className="order-first">
              <PolicyToc sections={policy.sections} />
            </aside>

            {/* Sections. Measure is capped for readability — legal copy is the
                one place on the site with genuinely long paragraphs. */}
            <div className="max-w-[46rem]">
              {policy.sections.map((section, i) => (
                <Reveal
                  key={section.id}
                  as="section"
                  delay={Math.min(i, 4) * 0.04}
                  className={i === 0 ? "" : "mt-12"}
                >
                  <div id={section.id} className="scroll-mt-28">
                    <div className="flex items-baseline gap-3">
                      <span className="font-mono text-[0.75rem] text-accent-text">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <h2 className="text-2xl">{section.heading}</h2>
                    </div>

                    {section.body?.map((para) => (
                      <p
                        key={para.slice(0, 40)}
                        className="mt-4 text-[0.9375rem] leading-[1.75] text-foreground/80"
                      >
                        {para}
                      </p>
                    ))}

                    {section.list && (
                      <ul className="mt-5 divide-y divide-line overflow-hidden rounded-lg border border-line">
                        {section.list.map((item) => (
                          <li
                            key={item}
                            className="flex gap-3 px-5 py-3 text-[0.9375rem] text-foreground/80"
                          >
                            <span
                              aria-hidden
                              className="mt-2 size-1.5 shrink-0 rounded-full bg-accent"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    )}

                    {/* Caveats that qualify the list above them. */}
                    {section.note?.map((para) => (
                      <p
                        key={para.slice(0, 40)}
                        className="mt-4 text-[0.9375rem] leading-[1.75] text-foreground/80"
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                </Reveal>
              ))}

              {/* Closing note for the whole document: a rule, then the text
                  in italics, so it reads as a qualifier on everything above
                  rather than as another section. */}
              {policy.disclaimer && policy.disclaimer.length > 0 && (
                <Reveal delay={0.08} className="mt-12 border-t border-line pt-6">
                  <div>
                    {policy.disclaimer.map((para) => (
                      <p
                        key={para.slice(0, 40)}
                        className="mt-3 text-[0.875rem] leading-[1.7] text-muted italic first:mt-0"
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                </Reveal>
              )}

              {/* Contact block — every policy should say who to ask */}
              <Reveal delay={0.1} className="mt-14">
                <div className="rounded-xl border border-line bg-surface p-6">
                  <h2 className="text-xl">Questions about this policy?</h2>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted">
                    {company.name}, {company.location}. Business hours{" "}
                    {company.hours[0].time}, {company.hours[0].days}.
                  </p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <a
                      href={`mailto:${company.email}`}
                      className="inline-flex h-10 items-center gap-2 rounded-md border border-line-strong bg-surface-raised px-4 text-[0.8125rem] font-medium transition-colors hover:border-accent hover:text-accent-text"
                    >
                      <Mail className="size-4" strokeWidth={1.9} />
                      {company.email}
                    </a>
                    <a
                      href={company.whatsapp}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex h-10 items-center gap-2 rounded-md border border-line-strong bg-surface-raised px-4 text-[0.8125rem] font-medium transition-colors hover:border-accent hover:text-accent-text"
                    >
                      <MessageCircle className="size-4" strokeWidth={1.9} />
                      {company.phone}
                    </a>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </Container>
      </section>

      {/* ---- Other policies -------------------------------------- */}
      <section className="border-t border-line bg-surface section-y">
        <Container>
          <h2 className="text-display-sm">Other policies</h2>
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {others.map((p, i) => (
              <Reveal key={p.slug} delay={i * 0.05}>
                <Link
                  href={`/policies/${p.slug}`}
                  className="group flex h-full min-w-0 flex-col rounded-lg border border-line bg-surface-raised p-5 transition-all duration-300 hover:border-accent/40 hover:shadow-[0_18px_44px_-28px_var(--shadow-brand)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-[1.0625rem] font-semibold">{p.title}</p>
                    <ArrowUpRight
                      className="size-4 shrink-0 text-muted transition-all duration-300 group-hover:text-accent-text"
                      strokeWidth={2.2}
                    />
                  </div>
                  <p className="mt-2 text-[0.8125rem] leading-relaxed text-muted">
                    {p.summary}
                  </p>
                </Link>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>
    </>
  );
}
