import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { TrustStrip } from "@/components/home/trust-strip";
import { ClientMarquee } from "@/components/home/client-marquee";
import { Capabilities } from "@/components/home/capabilities";
import { CollectionCarousel } from "@/components/home/collection-carousel";
import { ProductShowcase } from "@/components/home/product-showcase";
import { Process } from "@/components/home/process";
import { CtaBand } from "@/components/home/cta-band";
import { WhyFail } from "@/components/home/why-fail";
import { DeservesBetter } from "@/components/home/deserves-better";
import { OrderCycle } from "@/components/home/order-cycle";
import { ReviewsStrip } from "@/components/home/reviews-strip";
import { getReviews, getReviewSummary } from "@/data/reviews";
import { getCapabilities, getProcess, getStats } from "@/data/catalog";
import { getCollections, getProducts } from "@/data/products";
import { getContentBlocks, getFaqs, getPageSections } from "@/data/site";
import { getClients } from "@/data/clients";
import { getCompany, type Company } from "@/data/company";
import { getSiteSettings } from "@/data/catalog";
import { FaqJsonLd, FaqSection } from "@/components/ui/faq-section";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

/**
 * Structured data so the homepage can win rich results for supplier queries.
 * Kept inline rather than in a component — it belongs to this route only.
 */
function organizationJsonLd(company: Company, description: string | null) {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: company.name,
    url: company.website,
    description: description ?? company.descriptor,
    telephone: company.phoneRaw,
    email: company.email,
    areaServed: "IN",
  };
}

export default async function HomePage() {
  // One round of parallel fetches for the whole page; each section below is
  // presentational and takes what it needs as props.
  const [
    stats,
    collections,
    products,
    capabilities,
    process,
    pillars,
    copy,
    whyFail,
    deservesBetter,
    orderCycle,
    reviews,
    reviewSummary,
    faqs,
  ] = await Promise.all([
      getStats(),
      getCollections(),
      getProducts(),
      getCapabilities(),
      getProcess(),
      getContentBlocks("home.trust_pillars"),
      // Every heading block on this page in one call.
      getPageSections("home."),
      getContentBlocks("home.why_fail"),
      getContentBlocks("home.deserves_better"),
      getContentBlocks("home.order_cycle"),
      /* Three is all the strip shows; the rest live on /reviews. Both of
         these return empty rather than throwing, so an API blip costs the
         section, not the page. */
      getReviews(3),
      getReviewSummary(),
    
      getFaqs("home"),
  ]);
  const clients = await getClients();
  const [company, settings] = await Promise.all([
    getCompany(),
    getSiteSettings(),
  ]);
  const JSON_LD = organizationJsonLd(company, settings.homeJsonldDescription);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
      />
      <Hero stats={stats} collections={collections} settings={settings} />
      <TrustStrip pillars={pillars} />
      {/* Renders nothing until the API returns clients — see data/clients.ts
          on why no names are invented here. */}
      <ClientMarquee
        clients={clients}
        heading={copy["home.clients"]?.eyebrow ?? undefined}
        standfirst={copy["home.clients"]?.description ?? undefined}
        isPlaceholder={settings.clientsArePlaceholder ?? false}
      />
      {/* The argument sits here on purpose: after the proof that other
          brands trust us, before the catalogue. A buyer who reads these two
          shops the collections differently. */}
      <WhyFail section={copy["home.why_fail"]} blocks={whyFail} />
      <DeservesBetter
        section={copy["home.deserves_better"]}
        blocks={deservesBetter}
      />

      {/* These four (and the CTA band) need their heading row; one that is
          missing or switched off in the CRM drops the section rather than
          crashing the page. */}
      {copy["home.collections"] && (
        <CollectionCarousel collections={collections} section={copy["home.collections"]} />
      )}
      {copy["home.products"] && (
        <ProductShowcase
          collections={collections}
          products={products}
          section={copy["home.products"]}
        />
      )}
      {copy["home.capabilities"] && (
        <Capabilities capabilities={capabilities} section={copy["home.capabilities"]} />
      )}
      {copy["home.process"] && (
        <Process steps={process} section={copy["home.process"]} />
      )}
      {/* "How long" is answered above; this answers "what happens". */}
      <OrderCycle section={copy["home.order_cycle"]} stages={orderCycle} />
      <ReviewsStrip
        section={copy["home.reviews"]}
        reviews={reviews}
        summary={reviewSummary}
      />
      {copy["home.cta"] && (
        <CtaBand section={copy["home.cta"]} collections={collections} />
      )}

      <FaqJsonLd faqs={faqs} />
      <FaqSection faqs={faqs} section={copy["home.faq"]} />
    </>
  );
}
