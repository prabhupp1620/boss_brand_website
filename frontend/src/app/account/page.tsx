import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Inbox, PackageSearch } from "lucide-react";
import { getMyOrders } from "@/data/tracking";
import { getSession } from "@/lib/session";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { PageHero } from "@/components/ui/page-hero";
import { SignedOutPrompt } from "@/components/auth/signed-out-prompt";
import { FaqSection } from "@/components/ui/faq-section";
import { fillTokens, getFaqs, getPageCopy, sectionOr } from "@/data/site";

export const metadata: Metadata = {
  title: "My orders",
  description: "Your Boss Brand enquiries and their status.",
  alternates: { canonical: "/account" },
  /* Per-visitor content; nothing here belongs in an index. */
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

const CURRENCY = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default async function AccountPage() {
  /* The FAQ is fetched before the branch, because the signed-OUT view needs
     it most: someone reading this page without an account is deciding
     whether to make one, and those questions are the answer. */
  const [account, faqs, copy] = await Promise.all([
    getSession(),
    getFaqs("account"),
    getPageCopy("account"),
  ]);
  /* `description` is the signed-out standfirst, `note` the signed-in one,
     where {email} becomes the account's address. */
  const hero = sectionOr(copy["page.account.hero"], {
    title: "Your",
    highlight: "orders",
    description:
      "Sign in to see every enquiry you have raised and where each one has got to.",
    note: "Every enquiry raised with {email}.",
  });
  const faqCopy = sectionOr(copy["account.faq"], { title: "About your account" });

  /* Not a redirect: the sign-in form is a dialog in the header, so sending
     someone to another URL would take them away from the page they asked
     for. The prompt opens the same dialog in place. */
  if (!account) {
    return (
      <>
        <PageHero
          crumbs={[{ label: "Home", href: "/" }, { label: "My orders" }]}
          title={hero.title}
          highlight={hero.highlight ?? undefined}
          standfirst={hero.description ?? undefined}
          pattern="orbits"
        />
        <Container className="section-y max-w-2xl">
          <SignedOutPrompt />
        </Container>

        <FaqSection faqs={faqs} section={faqCopy} />
      </>
    );
  }

  const orders = await getMyOrders();

  return (
    <>
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "My orders" }]}
        title={hero.title}
        highlight={hero.highlight ?? undefined}
        standfirst={fillTokens(hero.note, { email: account.email }) ?? undefined}
        pattern="orbits"
      />

      <Container className="section-y max-w-4xl">
        {orders.length === 0 ? (
          <div className="rounded-2xl border border-line bg-surface p-10 text-center">
            <Inbox className="mx-auto size-10 text-muted" strokeWidth={1.6} />
            <p className="mt-5 text-lg font-medium">No orders yet</p>
            <p className="mx-auto mt-2 max-w-md text-[0.9375rem] leading-relaxed text-muted">
              Enquiries you raise with this email address will appear here. If
              you have ordered with us before under a different address, track
              it by reference instead.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <ButtonLink href="/quote" size="sm">
                Request a quote
                <ArrowRight className="size-3.5" strokeWidth={2.2} />
              </ButtonLink>
              <ButtonLink href="/track" size="sm" variant="secondary">
                Track by reference
              </ButtonLink>
            </div>
          </div>
        ) : (
          <ul className="divide-y divide-line border-y border-line">
            {orders.map((order) => (
              <li key={order.reference}>
                <Link
                  href={`/track?ref=${order.reference}`}
                  className="group flex flex-wrap items-center gap-x-6 gap-y-2 py-5 transition-colors hover:bg-surface"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-surface-raised text-muted">
                    <PackageSearch className="size-5" strokeWidth={1.8} />
                  </span>

                  <span className="min-w-0 flex-1">
                    <span className="block font-mono text-[0.9375rem] font-semibold tracking-wider">
                      {order.reference}
                    </span>
                    <span className="mt-0.5 block truncate text-[0.8125rem] text-muted">
                      {order.totalUnits} units · {order.lineCount} line
                      {order.lineCount === 1 ? "" : "s"} · {order.destination}
                    </span>
                    {order.order && (
                      <span className="mt-1 block text-[0.8125rem] text-muted">
                        Order{" "}
                        <span className="font-mono text-foreground">
                          {order.order.number}
                        </span>
                        {order.order.trackingNo ? (
                          <>
                            {" · "}
                            {order.order.courier ?? "Courier"} AWB{" "}
                            <span className="font-mono text-foreground">
                              {order.order.trackingNo}
                            </span>
                          </>
                        ) : (
                          order.order.courier && <> · {order.order.courier}</>
                        )}
                        {order.order.expectedDelivery && (
                          <> · Expected {formatDate(order.order.expectedDelivery)}</>
                        )}
                        {order.order.deliveredAt && (
                          <> · Delivered {formatDate(order.order.deliveredAt)}</>
                        )}
                      </span>
                    )}
                  </span>

                  <span className="text-right">
                    <span className="block text-[0.8125rem] font-medium">
                      {order.statusLabel}
                    </span>
                    <span className="mt-0.5 block text-[0.75rem] text-muted">
                      {formatDate(order.placedAt)}
                    </span>
                  </span>

                  {order.quotedTotal !== null && (
                    <span className="shrink-0 font-mono text-[0.875rem] tabular-nums">
                      {CURRENCY.format(order.quotedTotal)}
                    </span>
                  )}

                  <ArrowRight
                    className="size-4 shrink-0 text-muted transition-transform duration-300 group-hover:translate-x-1"
                    strokeWidth={2}
                  />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Container>

      <FaqSection faqs={faqs} section={faqCopy} />
    </>
  );
}
