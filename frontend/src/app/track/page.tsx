import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  MapPin,
  Package,
  Layers,
  Truck,
} from "lucide-react";
import type { Tracking } from "@/types/tracking";
import { getTracking } from "@/data/tracking";
import { getSession } from "@/lib/session";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/page-hero";
import { OrderProgress } from "@/components/tracking/order-progress";
import { TrackForm } from "@/components/tracking/track-form";
import { FaqSection } from "@/components/ui/faq-section";
import { getFaqs, getPageCopy, sectionOr } from "@/data/site";

export const metadata: Metadata = {
  title: "Track your order",
  description:
    "Check the status of a Boss Brand enquiry or order with your RFQ reference.",
  alternates: { canonical: "/track" },
  /* A lookup page with no content of its own until a reference is entered. */
  robots: { index: false, follow: true },
};

/* The reference comes from the query string, so this renders per request. */
export const dynamic = "force-dynamic";

function formatDate(value: string | null) {
  if (!value) return null;
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

export default async function TrackPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;
  const reference = ref?.trim() ?? "";
  const [result, account, faqs, copy] = await Promise.all([
    reference ? getTracking(reference) : Promise.resolve(null),
    getSession(),
    getFaqs("track"),
    getPageCopy("track"),
  ]);
  const hero = sectionOr(copy["page.track.hero"], {
    title: "Track your",
    highlight: "order",
    description:
      "Enter the RFQ reference from your confirmation email to see where your enquiry has got to.",
  });
  const help = sectionOr(copy["track.help"], {
    title: "Don\u2019t have a reference?",
    description:
      "Every enquiry gets one by email as soon as it is submitted. If you have an account, every order you have placed is listed on your orders page.",
  });

  return (
    <>
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Track order" }]}
        title={hero.title}
        highlight={hero.highlight ?? undefined}
        standfirst={hero.description ?? undefined}
        pattern="orbits"
      />

      <Container className="section-y max-w-3xl">
        <Suspense fallback={<div className="h-[3.25rem]" />}>
          <TrackForm />
        </Suspense>

        {account && (
          <p className="mt-4 text-[0.875rem] text-muted">
            Signed in as {account.email} —{" "}
            <Link href="/account" className="text-accent-text hover:underline">
              see all your orders
            </Link>
            .
          </p>
        )}

        {reference && !result && (
          <div className="mt-8 rounded-2xl border border-amber-500/30 bg-amber-500/[0.07] p-6">
            <p className="flex items-start gap-2.5 text-[0.9375rem] font-medium">
              <AlertCircle
                className="mt-0.5 size-5 shrink-0 text-amber-600 dark:text-amber-400"
                strokeWidth={1.9}
              />
              We couldn&rsquo;t find{" "}
              <span className="font-mono">{reference.toUpperCase()}</span>
            </p>
            <p className="mt-2 pl-[1.9rem] text-[0.875rem] leading-relaxed text-muted">
              Check the reference against your confirmation email — it looks
              like <span className="font-mono">RFQ-XXXXXX</span>. If it still
              doesn&rsquo;t work, send us the reference and we will look it up.
            </p>
            <div className="mt-5 pl-[1.9rem]">
              <ButtonLink href="/contact" size="sm" variant="secondary">
                Contact the sourcing desk
                <ArrowRight className="size-3.5" strokeWidth={2.2} />
              </ButtonLink>
            </div>
          </div>
        )}

        {result && (
          <article className="mt-10">
            <header className="flex flex-wrap items-start justify-between gap-4 border-b border-line pb-6">
              <div>
                <p className="eyebrow text-muted">Reference</p>
                <p className="mt-1 font-mono text-xl font-semibold tracking-wider">
                  {result.reference}
                </p>
                {result.order && (
                  <p className="mt-1 text-[0.8125rem] text-muted">
                    Order{" "}
                    <span className="font-mono text-foreground">
                      {result.order.number}
                    </span>
                  </p>
                )}
              </div>
              <span className="rounded-full bg-surface-raised px-3.5 py-1.5 text-[0.8125rem] font-medium">
                {result.statusLabel}
              </span>
            </header>

            <dl className="grid gap-5 border-b border-line py-6 sm:grid-cols-2">
              <Fact icon={Package} label="Units" value={String(result.totalUnits)} />
              <Fact
                icon={Layers}
                label="Line items"
                value={String(result.lineCount)}
              />
              <Fact icon={MapPin} label="Destination" value={result.destination} />
              <Fact icon={CalendarClock} {...dateFact(result)} />
            </dl>

            {result.order && (result.order.courier || result.order.trackingNo) && (
              <Shipment order={result.order} />
            )}

            {/* Only the account that submitted the enquiry sees the company
                name — a reference alone should not reveal who ordered what. */}
            {result.isOwner && (
              <p className="border-b border-line py-4 text-[0.875rem] text-muted">
                Raised for <span className="text-foreground">{result.company}</span>{" "}
                on {formatDate(result.placedAt)}.
              </p>
            )}

            {/* What is being made — the owner only, like the company line. */}
            {result.isOwner && result.order?.lines && result.order.lines.length > 0 && (
              <div className="border-b border-line py-6">
                <p className="eyebrow text-muted">On this order</p>
                <ul className="mt-3 divide-y divide-line">
                  {result.order.lines.map((line, index) => (
                    <li
                      key={`${line.description}-${index}`}
                      className="flex items-start justify-between gap-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[0.9375rem] font-medium">
                          {line.description}
                        </p>
                        <p className="mt-0.5 text-[0.8125rem] text-muted">
                          {[line.colour, line.sizes, line.branding]
                            .filter(Boolean)
                            .join(" · ") || "—"}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[0.875rem] tabular-nums">
                        {line.quantity} pcs
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="pt-8">
              <OrderProgress
                stages={result.stages}
                orderLabel={
                  result.order ? `Order ${result.order.number}` : undefined
                }
              />
            </div>

            <div className="mt-10 rounded-2xl bg-surface p-6">
              <p className="text-[0.9375rem] font-medium">
                Something look wrong?
              </p>
              <p className="mt-1.5 text-[0.875rem] leading-relaxed text-muted">
                Quote the reference and our sourcing desk can pick it up
                straight away.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <ButtonLink href="/contact" size="sm">
                  Contact us
                  <ArrowRight className="size-3.5" strokeWidth={2.2} />
                </ButtonLink>
                <ButtonLink href="/quote" size="sm" variant="secondary">
                  Start another enquiry
                </ButtonLink>
              </div>
            </div>
          </article>
        )}

        {!reference && (
          <div className="mt-10 rounded-2xl border border-line bg-surface p-6">
            <p className="text-[0.9375rem] font-medium">{help.title}</p>
            {help.description && (
              <p className="mt-1.5 text-[0.875rem] leading-relaxed text-muted">
                {help.description}
              </p>
            )}
            <div className="mt-5 flex flex-wrap gap-3">
              <ButtonLink href="/account" size="sm" variant="secondary">
                My orders
              </ButtonLink>
              <ButtonLink href="/quote" size="sm" variant="secondary">
                Request a quote
              </ButtonLink>
            </div>
          </div>
        )}
      </Container>

      <FaqSection
        faqs={faqs}
        section={sectionOr(copy["track.faq"], { title: "About tracking" })}
      />
    </>
  );
}

/**
 * The date fact. With a sales order the promised delivery date (or the day it
 * was delivered) is the one that matters; before that it is the customer's
 * deadline or our indicative estimate, as before.
 */
function dateFact(result: Tracking): { label: string; value: string } {
  const order = result.order;
  if (order?.status === "delivered") {
    return {
      label: "Delivered on",
      value: formatDate(order.deliveredAt) ?? "Delivered",
    };
  }
  if (order?.status === "cancelled") {
    return {
      label: "Order cancelled",
      value: formatDate(order.cancelledAt) ?? "Cancelled",
    };
  }
  if (order) {
    return {
      label: "Expected delivery",
      value: formatDate(order.expectedDelivery) ?? "We will confirm shortly",
    };
  }
  return {
    label: result.deadline ? "Your deadline" : "Indicative ready by",
    value:
      formatDate(result.deadline ?? result.estimatedReadyBy) ??
      "Set once the quote is approved",
  };
}

/** Courier and AWB, prominent once the order has left the floor. */
function Shipment({ order }: { order: NonNullable<Tracking["order"]> }) {
  return (
    <div className="mt-6 rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-start gap-3">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
          <Truck className="size-4" strokeWidth={2} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[0.9375rem] font-medium">
            {order.status === "delivered" ? "Delivered" : "On its way"}
            {order.courier && <> with {order.courier}</>}
          </p>
          <dl className="mt-3 grid gap-4 sm:grid-cols-3">
            {order.trackingNo && (
              <div>
                <dt className="text-[0.75rem] text-muted">AWB / tracking no.</dt>
                <dd className="mt-0.5 font-mono text-[1rem] font-semibold tracking-wider select-all break-all">
                  {order.trackingNo}
                </dd>
              </div>
            )}
            {order.dispatchedAt && (
              <div>
                <dt className="text-[0.75rem] text-muted">Dispatched</dt>
                <dd className="mt-0.5 text-[0.9375rem] font-medium">
                  {formatDate(order.dispatchedAt)}
                </dd>
              </div>
            )}
            {order.deliveredAt ? (
              <div>
                <dt className="text-[0.75rem] text-muted">Delivered</dt>
                <dd className="mt-0.5 text-[0.9375rem] font-medium">
                  {formatDate(order.deliveredAt)}
                </dd>
              </div>
            ) : (
              order.expectedDelivery && (
                <div>
                  <dt className="text-[0.75rem] text-muted">Expected delivery</dt>
                  <dd className="mt-0.5 text-[0.9375rem] font-medium">
                    {formatDate(order.expectedDelivery)}
                  </dd>
                </div>
              )
            )}
          </dl>
        </div>
      </div>
    </div>
  );
}

function Fact({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <Icon className="mt-0.5 size-4 shrink-0 text-muted" strokeWidth={1.8} />
      <div className="min-w-0">
        <dt className="text-[0.75rem] text-muted">{label}</dt>
        <dd className="mt-0.5 text-[0.9375rem] font-medium break-words">
          {value}
        </dd>
      </div>
    </div>
  );
}
