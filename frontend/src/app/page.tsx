import type { Metadata } from "next";
import { Hero } from "@/components/home/hero";
import { TrustStrip } from "@/components/home/trust-strip";
import { ClientMarquee } from "@/components/home/client-marquee";
import { Capabilities } from "@/components/home/capabilities";
import { CollectionCarousel } from "@/components/home/collection-carousel";
import { ProductShowcase } from "@/components/home/product-showcase";
import { Process } from "@/components/home/process";
import { CtaBand } from "@/components/home/cta-band";
import { getCapabilities, getProcess, getStats } from "@/data/catalog";
import { getCollections, getProducts } from "@/data/products";
import { getContentBlocks, getPageSections } from "@/data/site";
import { getClients } from "@/data/clients";
import { getCompany, type Company } from "@/data/company";
import { getSiteSettings } from "@/data/catalog";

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
  const [stats, collections, products, capabilities, process, pillars, copy] =
    await Promise.all([
      getStats(),
      getCollections(),
      getProducts(),
      getCapabilities(),
      getProcess(),
      getContentBlocks("home.trust_pillars"),
      // Every heading block on this page in one call.
      getPageSections("home."),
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
      <Hero stats={stats} collections={collections} />
      <TrustStrip pillars={pillars} />
      {/* Renders nothing until the API returns clients — see data/clients.ts
          on why no names are invented here. */}
      <ClientMarquee
        clients={clients}
        heading={copy["home.clients"]?.eyebrow ?? undefined}
        standfirst={copy["home.clients"]?.description ?? undefined}
        isPlaceholder={settings.clientsArePlaceholder ?? false}
      />
      <CollectionCarousel collections={collections} section={copy["home.collections"]} />
      <ProductShowcase
        collections={collections}
        products={products}
        section={copy["home.products"]}
      />
      <Capabilities capabilities={capabilities} section={copy["home.capabilities"]} />
      <Process steps={process} section={copy["home.process"]} />
      <CtaBand section={copy["home.cta"]} collections={collections} />
    </>
  );
}
