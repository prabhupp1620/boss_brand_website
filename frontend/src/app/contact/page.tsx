import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { getCompany, type Company } from "@/data/company";
import { apiGet } from "@/lib/api";
import { Container } from "@/components/ui/container";
import { Reveal } from "@/components/ui/reveal";
import { ContactForm } from "@/components/forms/contact-form";
import { FaqJsonLd, FaqSection } from "@/components/ui/faq-section";
import { fillTokens, getFaqs, getPageCopy, sectionOr } from "@/data/site";

export async function generateMetadata(): Promise<Metadata> {
  const company = await getCompany();
  return {
    title: "Contact",
    description: `Talk to ${company.name} about bulk orders, corporate gifting, custom uniforms and branding. ${company.location}. Call or WhatsApp ${company.phone}.`,
    alternates: { canonical: "/contact" },
  };
}

/* LocalBusiness schema — this is the page search engines read for NAP
   (name, address, phone), so the details must match the real ones exactly. */
function localBusinessJsonLd(company: Company) {
  return {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  name: company.name,
  description: company.descriptor,
  telephone: company.phoneRaw,
  email: company.email,
  url: company.website,
  address: {
    "@type": "PostalAddress",
    addressLocality: company.city,
    addressRegion: company.region,
    addressCountry: "IN",
  },
  openingHoursSpecification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ],
      opens: "10:00",
      closes: "19:00",
    },
  ],
  };
}

export default async function ContactPage() {
  const [company, meta, faqs, copy] = await Promise.all([
    getCompany(),
    // The topic dropdown must offer exactly what the API can resolve.
    apiGet<{ contactTopics: string[] }>("/meta"),
    getFaqs("contact"),
    getPageCopy("contact"),
  ]);
  const jsonLd = localBusinessJsonLd(company);
  // {city} in the standfirst is the company's city from site settings.
  const hero = sectionOr(copy["page.contact.hero"], {
    title: "Let's build your brand",
    highlight: "like a boss.",
    description:
      "Bulk orders, corporate gifting, custom uniforms and branding — talk to the team in {city}.",
  });
  const direct = sectionOr(copy["contact.direct"], { title: "Reach us directly" });
  const standfirst = fillTokens(hero.description, { city: company.city });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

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
                <li className="text-foreground">Contact</li>
              </ol>
            </nav>

            <h1 className="text-display-md">
              {hero.title}
              {hero.highlight && (
                <>
                  <br />
                  <span className="bg-gradient-to-r from-gold-600 via-gold-500 to-gold-400 bg-clip-text text-transparent">
                    {hero.highlight}
                  </span>
                </>
              )}
            </h1>

            {standfirst && (
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
                {standfirst}
              </p>
            )}
          </Reveal>
        </Container>
      </section>

      <section className="bg-background pb-24">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
            {/* Form */}
            <Reveal>
              {/* ContactForm reads the URL through <Attribution>, which uses
                  useSearchParams — that opts the subtree out of prerendering
                  unless it sits behind a Suspense boundary, and the build
                  fails on /contact without it. Same fix as /quote. */}
              <Suspense
                fallback={
                  <div
                    aria-hidden
                    className="min-h-[34rem] animate-pulse rounded-2xl bg-surface"
                  />
                }
              >
                <ContactForm company={company} topics={meta.contactTopics} />
              </Suspense>
            </Reveal>

            {/* Direct channels — many B2B buyers skip the form entirely */}
            <Reveal delay={0.1} className="lg:pt-1">
              <div className="rounded-3xl border border-line bg-surface-raised p-6">
                <h2 className="text-lg">{direct.title}</h2>

                <ul className="mt-5 space-y-5">
                  <li className="flex gap-3.5">
                    <MessageCircle
                      className="mt-0.5 size-4 shrink-0 text-accent-text"
                      strokeWidth={1.9}
                    />
                    <div>
                      <p className="text-[0.6875rem] tracking-wider text-muted uppercase">
                        WhatsApp
                      </p>
                      <a
                        href={company.whatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[0.9375rem] font-medium hover:text-accent-text"
                      >
                        {company.phone}
                      </a>
                      <p className="mt-0.5 text-[0.75rem] text-muted">
                        Fastest response
                      </p>
                    </div>
                  </li>

                  <li className="flex gap-3.5">
                    <Phone
                      className="mt-0.5 size-4 shrink-0 text-accent-text"
                      strokeWidth={1.9}
                    />
                    <div>
                      <p className="text-[0.6875rem] tracking-wider text-muted uppercase">
                        Phone
                      </p>
                      <a
                        href={`tel:${company.phoneRaw}`}
                        className="text-[0.9375rem] font-medium hover:text-accent-text"
                      >
                        {company.phone}
                      </a>
                    </div>
                  </li>

                  <li className="flex gap-3.5">
                    <Mail
                      className="mt-0.5 size-4 shrink-0 text-accent-text"
                      strokeWidth={1.9}
                    />
                    <div>
                      <p className="text-[0.6875rem] tracking-wider text-muted uppercase">
                        Email
                      </p>
                      <a
                        href={`mailto:${company.email}`}
                        className="text-[0.9375rem] font-medium break-all hover:text-accent-text"
                      >
                        {company.email}
                      </a>
                    </div>
                  </li>

                  <li className="flex gap-3.5">
                    <MapPin
                      className="mt-0.5 size-4 shrink-0 text-accent-text"
                      strokeWidth={1.9}
                    />
                    <div>
                      <p className="text-[0.6875rem] tracking-wider text-muted uppercase">
                        Location
                      </p>
                      <p className="text-[0.9375rem] font-medium">
                        {company.location}
                      </p>
                    </div>
                  </li>

                  <li className="flex gap-3.5">
                    <Clock
                      className="mt-0.5 size-4 shrink-0 text-accent-text"
                      strokeWidth={1.9}
                    />
                    <div>
                      <p className="text-[0.6875rem] tracking-wider text-muted uppercase">
                        Business hours
                      </p>
                      {company.hours.map((h) => (
                        <p key={h.days} className="text-[0.875rem]">
                          <span className="font-medium">{h.days}</span>
                          <span className="text-muted"> · {h.time}</span>
                        </p>
                      ))}
                    </div>
                  </li>
                </ul>

                <div className="mt-6 border-t border-line pt-5">
                  <p className="text-[0.6875rem] tracking-wider text-muted uppercase">
                    Sales desk handles
                  </p>
                  <ul className="mt-2.5 flex flex-wrap gap-1.5">
                    {company.handles.map((h) => (
                      <li
                        key={h}
                        className="rounded-full bg-foreground/[0.05] px-2.5 py-1 text-[0.75rem] text-muted"
                      >
                        {h}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <p className="mt-4 px-1 text-[0.8125rem] leading-relaxed text-muted">
                Have products picked out already?{" "}
                <Link href="/quote" className="text-accent-text hover:underline">
                  Request a quote
                </Link>{" "}
                instead — it goes straight to the pricing desk.
              </p>
            </Reveal>
          </div>
        </Container>
      </section>

      <FaqJsonLd faqs={faqs} />
      <FaqSection faqs={faqs} section={copy["contact.faq"]} />
    </>
  );
}
