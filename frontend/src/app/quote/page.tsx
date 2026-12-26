import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { getCompany } from "@/data/company";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { QuoteForm } from "@/components/forms/quote-form";
import {
  getBrandingLabelsBySlug,
  getQuoteBrandingLabels,
} from "@/data/customization";
import { getCollections, getProducts } from "@/data/products";
import { getContentBlocks, getFaqs, getPageCopy, sectionOr } from "@/data/site";
import { iconByName } from "@/lib/icons";
import { getSession } from "@/lib/session";
import { FaqJsonLd, FaqSection } from "@/components/ui/faq-section";

export const metadata: Metadata = {
  title: "Request a Quote",
  description:
    "Send your size run and branding requirements for costed options across fabric and volume tiers, back within six hours on working days.",
  alternates: { canonical: "/quote" },
};

export default async function QuotePage() {
  // The form needs the catalogue (to render basket lines), the contact
  // details, and the branding labels exactly as the API stores them.
  const [
    company,
    products,
    brandingLabels,
    brandingBySlug,
    promises,
    account,
    collections,
    faqs,
    copy,
  ] = await Promise.all([
      getCompany(),
      getProducts(),
      getQuoteBrandingLabels(),
      getBrandingLabelsBySlug(),
      getContentBlocks("quote.promises"),
      // Signed-in buyers get their contact block filled in for them.
      getSession(),
      // The product-category list. Taken from the collections rather than
      // hard-coded, so a department added to the catalogue appears here
      // without a deploy.
      getCollections(),
      getFaqs("quote"),
      getPageCopy("quote"),
    ]);
  const hero = sectionOr(copy["page.quote.hero"], {
    title: "Request a quote",
    description:
      "Send a tech pack, a reference, or just the quantities. Anything in your enquiry is carried over automatically.",
  });

  return (
    <>
      <section className="relative overflow-hidden surface-inverse pt-32 pb-10 sm:pt-40 sm:pb-12 lg:pb-14">
        <div aria-hidden className="absolute inset-0 bg-grid mask-radial-fade" />
        <div
          aria-hidden
          className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-background"
        />

        <Container className="relative">
          <Reveal>
            <nav aria-label="Breadcrumb" className="mb-6">
              <ol className="flex items-center gap-2 font-mono text-[0.6875rem] tracking-wider text-muted uppercase">
                <li>
                  <Link href="/" className="hover:text-accent-text">
                    Home
                  </Link>
                </li>
                <li aria-hidden>/</li>
                <li className="text-foreground">Request a quote</li>
              </ol>
            </nav>

            <h1 className="text-display-md">
              {hero.title}
              {hero.highlight && (
                <>
                  {" "}
                  <span className="text-accent-text">{hero.highlight}</span>
                </>
              )}
            </h1>
            {hero.description && (
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
                {hero.description}
              </p>
            )}
          </Reveal>
        </Container>
      </section>

      <section className="bg-background pb-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_20rem] lg:gap-16">
            <Reveal>
              {/* QuoteForm reads ?branding= via useSearchParams, which opts
                  the subtree out of prerendering unless it sits behind a
                  Suspense boundary — without this the build fails on /quote
                  with missing-suspense-with-csr-bailout. The fallback matches
                  the form's own height so the page doesn't jump. */}
              <Suspense
                fallback={
                  <div
                    aria-hidden
                    className="min-h-[42rem] animate-pulse rounded-2xl bg-surface"
                  />
                }
              >
                <QuoteForm
                  company={company}
                  products={products}
                  brandingLabels={brandingLabels}
                  brandingBySlug={brandingBySlug}
                  account={account}
                  collections={collections}
                />
              </Suspense>
            </Reveal>

            <Reveal delay={0.1} className="lg:pt-1">
              <ul className="space-y-4">
                {promises.map(({ icon, title, body }) => {
                  const Icon = iconByName(icon);
                  return (
                  <li
                    key={title}
                    className="rounded-2xl border border-line bg-surface-raised p-5"
                  >
                    {Icon && (
                      <Icon
                        className="size-5 text-accent-text"
                        strokeWidth={1.8}
                      />
                    )}
                    <p className="mt-3 font-semibold">{title}</p>
                    <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted">
                      {body}
                    </p>
                  </li>
                  );
                })}
              </ul>

              <a
                href={company.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 flex items-center gap-3 rounded-2xl border border-line bg-surface-raised p-5 transition-colors hover:border-accent/40"
              >
                <MessageCircle
                  className="size-5 shrink-0 text-accent-text"
                  strokeWidth={1.8}
                />
                <span>
                  <span className="block font-semibold">
                    Prefer WhatsApp?
                  </span>
                  <span className="block text-[0.8125rem] text-muted">
                    {company.phone}
                  </span>
                </span>
              </a>
            </Reveal>
          </div>
        </Container>
      </section>

      <FaqJsonLd faqs={faqs} />
      <FaqSection faqs={faqs} section={copy["quote.faq"]} />
    </>
  );
}
