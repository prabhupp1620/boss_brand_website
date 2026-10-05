import Link from "next/link";
import { ArrowRight, Mail } from "lucide-react";
import { getNavigation } from "@/data/navigation";
import { getCompany, type Company } from "@/data/company";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/ui/logo";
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

/** Glyphs for the social labels the profile can carry. */
type SocialIcon = React.ComponentType<{ className?: string }>;

const SOCIAL_ICONS: Record<string, SocialIcon> = {
  LinkedIn: LinkedInIcon,
  X: XIcon,
  Email: Mail,
};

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

export async function SiteFooter() {
  const [company, navigation] = await Promise.all([getCompany(), getNavigation()]);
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

        {/* Link columns */}
        <div className="grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-5">
          <div className="scroll-in-left lg:col-span-1">
            {/* Full lockup — the footer has room for the tagline rule that
                the header omits. */}
            <Logo tagline className="[&_img]:h-11" />
            <p className="mt-4 max-w-[15rem] text-sm leading-relaxed text-muted">
              {company.descriptor}. Bulk orders, corporate gifting, custom
              uniforms and branding — shipped from {company.city}.
            </p>
            <div className="mt-6 flex gap-2">
              {SOCIALS.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="grid size-9 place-items-center rounded-full border border-line-strong text-muted transition-all duration-300 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-accent-foreground"
                >
                  <Icon className="size-4" />
                </a>
              ))}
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
            <Link href="/legal/terms" className="transition-colors hover:text-foreground">
              Terms
            </Link>
            <Link href="/legal/privacy" className="transition-colors hover:text-foreground">
              Privacy
            </Link>
            <Link href="/legal/cookies" className="transition-colors hover:text-foreground">
              Cookies
            </Link>
          </div>
        </div>
      </Container>
    </footer>
  );
}
