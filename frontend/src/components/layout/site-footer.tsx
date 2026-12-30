import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { getNavigation } from "@/data/navigation";
import { getCompany, type Company } from "@/data/company";
import { Container } from "@/components/ui/container";
import { Logo, brandFrom } from "@/components/ui/logo";
import { getSiteSettings } from "@/data/catalog";
import { Button } from "@/components/ui/button";
import { SlideBackdrop } from "@/components/home/slide-backdrop";

/* lucide v1 removed brand glyphs, so the two social marks are inlined here. */
type IconProps = { className?: string };

function LinkedInIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M4.98 3.5A2.5 2.5 0 1 1 0 3.5a2.5 2.5 0 0 1 4.98 0ZM.22 8.25h4.55V24H.22V8.25Zm7.5 0h4.36v2.15h.06c.61-1.15 2.1-2.37 4.32-2.37 4.62 0 5.47 3.04 5.47 6.99V24h-4.55v-7.98c0-1.9-.03-4.35-2.65-4.35-2.65 0-3.06 2.07-3.06 4.21V24H7.72V8.25Z" />
    </svg>
  );
}

function XIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M18.24 2.25h3.31l-7.23 8.26L22.82 21.75h-6.66l-5.22-6.82-5.97 6.82H1.66l7.73-8.84L1.24 2.25h6.83l4.71 6.23 5.46-6.23Zm-1.16 17.52h1.83L7.01 4.13H5.04l12.04 15.64Z" />
    </svg>
  );
}

function YouTubeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.88.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z" />
    </svg>
  );
}

function InstagramIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23a3.7 3.7 0 0 1-.9 1.38c-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23C2.17 15.58 2.16 15.2 2.16 12s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16ZM12 0C8.74 0 8.33.01 7.05.07 5.78.13 4.9.33 4.14.63c-.79.3-1.46.72-2.13 1.38A5.9 5.9 0 0 0 .63 4.14c-.3.77-.5 1.64-.56 2.91C.01 8.33 0 8.74 0 12s.01 3.67.07 4.95c.06 1.27.26 2.15.56 2.91.3.79.72 1.46 1.38 2.13a5.9 5.9 0 0 0 2.13 1.38c.77.3 1.64.5 2.91.56C8.33 23.99 8.74 24 12 24s3.67-.01 4.95-.07c1.27-.06 2.15-.26 2.91-.56a5.9 5.9 0 0 0 2.13-1.38 5.9 5.9 0 0 0 1.38-2.13c.3-.77.5-1.64.56-2.91.06-1.28.07-1.69.07-4.95s-.01-3.67-.07-4.95c-.06-1.27-.26-2.15-.56-2.91a5.9 5.9 0 0 0-1.38-2.13A5.9 5.9 0 0 0 19.86.63c-.77-.3-1.64-.5-2.91-.56C15.67.01 15.26 0 12 0Zm0 5.84a6.16 6.16 0 1 0 0 12.32 6.16 6.16 0 0 0 0-12.32ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm7.85-10.4a1.44 1.44 0 1 1-2.88 0 1.44 1.44 0 0 1 2.88 0Z" />
    </svg>
  );
}

function FacebookIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M24 12.07C24 5.44 18.63.07 12 .07S0 5.44 0 12.07c0 5.99 4.39 10.95 10.13 11.86v-8.39H7.08v-3.47h3.05V9.43c0-3.01 1.79-4.67 4.53-4.67 1.31 0 2.69.24 2.69.24v2.95h-1.52c-1.49 0-1.96.93-1.96 1.88v2.25h3.33l-.53 3.47h-2.8v8.39C19.61 23.02 24 18.06 24 12.07Z" />
    </svg>
  );
}

/** Glyphs for the social labels the profile can carry. */
type SocialIcon = React.ComponentType<{ className?: string }>;

const SOCIAL_ICONS: Record<string, SocialIcon> = {
  LinkedIn: LinkedInIcon,
  Instagram: InstagramIcon,
  YouTube: YouTubeIcon,
  Facebook: FacebookIcon,
  X: XIcon,
  Email: Mail,
};

/**
 * The short legal strip at the very bottom of the footer.
 *
 * These used to point at /legal/terms, /legal/privacy and /legal/cookies —
 * routes that have never existed, so all three 404'd. Policies are served by
 * the API from the `policies` table and rendered at /policies/<slug>, and the
 * slug here IS that table's key: change one and the link breaks again, so
 * they are kept together.
 *
 * There is no standalone cookie policy. Cookies are a section inside the
 * privacy policy, so "Cookies" deep-links to that section's anchor rather
 * than to a page that would have to be written to justify the link.
 */
const LEGAL_LINKS = [
  { label: "Terms", href: "/policies/terms-of-service" },
  { label: "Privacy", href: "/policies/privacy-policy" },
  { label: "Cookies", href: "/policies/privacy-policy#cookies" },
];

/**
 * Social links come from `company_profile.socials`; the email link is always
 * appended from the profile's own address so the two can't disagree.
 */
function socialsFor(company: Company) {
  return [
    ...company.socials.map((s) => ({
      label: s.label,
      href: s.href,
      Icon: SOCIAL_ICONS[s.label] ?? Mail,
    })),
    { label: "Email", href: `mailto:${company.email}`, Icon: Mail },
  ];
}

/**
 * Rate-card signup.
 *
 * Held back at the client's request — the offer is real but not ready to be
 * promised, and a form that collects emails against a rate card nobody sends
 * is worse than no form. Flip {SHOW_RATE_CARD} to bring it back; nothing else
 * needs changing.
 */
const SHOW_RATE_CARD: boolean = false;

function RateCardSignup() {
  return (
    <>
      {/* Newsletter / lead capture */}
      <div className="grid gap-10 border-b border-line py-16 xl:grid-cols-[1.1fr_1fr] xl:gap-20">
        <div>
          {/* Sized below the section scale on purpose: this sits in a
              narrow footer column, where display-sm wraps to two lines. */}
          <h2 className="font-display text-[1.75rem] leading-tight font-bold tracking-[-0.03em] sm:text-[2rem]">
            Pricing that moves with your volume.
          </h2>
          <p className="mt-4 max-w-md text-base leading-relaxed text-muted">
            Monthly rate cards across every category, plus first access to
            overrun stock at clearance pricing.
          </p>
        </div>

        <div className="xl:pt-3">
          <form className="flex flex-col gap-3 sm:flex-row">
            <label htmlFor="footer-email" className="sr-only">
              Work email
            </label>
            <input
              id="footer-email"
              type="email"
              required
              placeholder="you@company.com"
              className="h-12 flex-1 rounded-full border border-line-strong bg-surface-raised px-5 text-sm text-foreground placeholder:text-muted/70 transition-colors focus:border-gold-500 focus:outline-none"
            />
            <Button type="submit" size="lg" className="sm:w-auto">
              Get the rate card
              <ArrowRight className="size-4" strokeWidth={2.2} />
            </Button>
          </form>
          <p className="mt-3 text-xs text-muted">
            B2B enquiries only. We reply within one business day.
          </p>
        </div>
      </div>
    </>
  );
}

export async function SiteFooter() {
  const [company, navigation, settings] = await Promise.all([getCompany(), getNavigation(), getSiteSettings()]);
  const SOCIALS = socialsFor(company);
  const footerNav = navigation.footer;

  return (
    <footer className="relative border-t border-line surface-inverse">
      {/* Decorative layers are clipped HERE, not on the <footer>.
          `overflow-hidden` on the footer would make it a scroll container,
          and the scroll-driven reveals below resolve against the page. */}
      <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
        {/* Concentric rings drifting against the scroll, so the footer has depth
            behind the grid rather than being a flat slab. `scroll-drift` is
            scroll-linked — it tracks position continuously instead of playing
            once — and degrades to a static backdrop where scroll timelines are
            unsupported. */}
        <SlideBackdrop
          variant="rings"
          className="scroll-drift top-auto left-auto -right-[18%] -bottom-[55%] hidden aspect-square h-[115%] w-auto opacity-[0.16] lg:block"
        />
        <div aria-hidden className="absolute inset-0 bg-grid mask-fade-b" />

        {/* Lit rim along the top edge, fading out at both ends. */}
      </div>

      <span
        aria-hidden
        className="bg-grad-accent absolute inset-x-0 top-0 h-px opacity-60 mask-fade-x"
      />

      <Container className="relative">
        {SHOW_RATE_CARD && <RateCardSignup />}

        {/* Link columns */}
        <div className="grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-5">
          <div className="scroll-in-left lg:col-span-1">
            {/* Full lockup — the footer has room for the tagline rule that
                the header omits. */}
            <Logo tagline brand={brandFrom(settings)} className="[&_img]:h-11" />
            <p className="mt-4 max-w-[15rem] text-sm leading-relaxed text-muted">
              {company.descriptor}. Bulk orders, corporate gifting, custom
              uniforms and branding — shipped from {company.city}.
            </p>
            <div className="mt-6 flex gap-2">
              {SOCIALS.map(({ label, href, Icon }) => {
                /* The profiles are off-site, so they open in a new tab and
                   carry noreferrer. mailto: is not a tab, so it gets
                   neither — target="_blank" on it opens a blank window in
                   some browsers before the mail client takes over. */
                const external = href.startsWith("http");
                return (
                  <a
                    key={label}
                    href={href}
                    aria-label={label}
                    title={label}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    className="grid size-9 place-items-center rounded-full border border-line-strong text-muted transition-all duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-accent-foreground"
                  >
                    <Icon className="size-4" />
                  </a>
                );
              })}
            </div>
          </div>

          {footerNav.map((col) => (
            <div key={col.heading} className="scroll-rise">
              <p className="eyebrow mb-5 text-muted">{col.heading}</p>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      href={link.href}
                      className="group/fl inline-flex items-center gap-1.5 text-sm text-muted transition-colors hover:text-accent-text"
                    >
                      {/* Arrow occupies no width until hover, so the label
                          does not shift when it appears. */}
                      <ArrowRight
                        aria-hidden
                        className="size-3.5 w-0 -translate-x-1 opacity-0 transition-all duration-300 ease-[var(--ease-out-expo)] group-hover/fl:w-3.5 group-hover/fl:translate-x-0 group-hover/fl:opacity-100"
                        strokeWidth={2.2}
                      />
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-4 border-t border-line py-8 text-xs text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} {company.name}. All rights reserved.</p>
          <div className="flex gap-6">
            {LEGAL_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="transition-colors hover:text-foreground"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </Container>
    </footer>
  );
}
