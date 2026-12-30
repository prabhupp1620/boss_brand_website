"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  ChevronDown,
  Menu,
  PackageSearch,
  MessageCircle,
  Search,
  ShoppingBag,
} from "lucide-react";
import type { NavItem } from "@/data/navigation";
import type { Company } from "@/data/company";
import type { Account } from "@/lib/session";
import { cn } from "@/lib/utils";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Logo, type Brand } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
/* ⚠️ Dev tool — remove this import and <PaletteMenu /> once a design is chosen. */
import { PaletteMenu } from "@/components/dev/palette-menu";
import { useEnquiryCount } from "@/lib/enquiry-store";
import { AccountMenu } from "@/components/auth/account-menu";
import { SearchOverlay } from "@/components/search/search-overlay";
import { UtilityBar } from "./utility-bar";
import { MobileNav } from "./mobile-nav";

/**
 * Sticky header. The hero is a light gradient, so text stays themed at every
 * scroll position — only the backdrop changes: transparent at the top,
 * frosted glass once the user scrolls past the announcement bar.
 */
export function SiteHeader({
  company,
  nav,
  account,
  brand,
}: {
  company: Company;
  nav: NavItem[];
  /** Resolved on the server; `null` when nobody is signed in. */
  account: Account | null;
  /** Logo set in the CRM; built-in artwork when absent. */
  brand?: Brand;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [openPanel, setOpenPanel] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const enquiryUnits = useEnquiryCount();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* ⌘K / Ctrl-K opens search, the convention people now expect. "/" is
     deliberately not bound: it would swallow the slash in every other input
     on the page. */
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const transparent = !scrolled && !openPanel;

  return (
    <header
      className="fixed inset-x-0 top-0 z-50"
      onMouseLeave={() => setOpenPanel(null)}
    >
      {/* Reading progress. Driven by the native scroll timeline, so it costs
          no scroll listener and updates on the compositor. Where scroll
          timelines are unsupported the bar simply sits at full width and is
          invisible against the header, which is why it is only 2px and
          accent-coloured rather than a labelled control. */}
      <div
        aria-hidden
        className={cn(
          "pointer-events-none absolute inset-x-0 top-0 z-10 h-0.5 transition-opacity duration-500",
          scrolled ? "opacity-100" : "opacity-0",
        )}
      >
        <div className="scroll-progress bg-grad-accent h-full w-full" />
      </div>
      {/* Utility strip — Track order, delivery check and search, plus the
          contact details the announcement bar used to carry. Collapses on
          scroll to reclaim vertical space. */}
      <UtilityBar
        company={company}
        scrolled={scrolled}
        onOpenSearch={() => setSearchOpen(true)}
      />

      {/* Main bar */}
      <div
        className={cn(
          "border-b transition-all duration-500 ease-[var(--ease-out-expo)]",
          /* Over the navy hero the header is transparent, so its tokens flip
             to light-on-dark; once scrolled it sits on the page background
             and reverts. */
          transparent
            ? "tokens-inverse border-transparent bg-transparent"
            /* Opaque while the mega panel is open: a translucent bar over the
               navy hero rendered as a grey band. */
            : openPanel
              ? "border-line bg-background shadow-[0_8px_32px_-24px_var(--shadow-brand)]"
              : "border-line bg-background/85 shadow-[0_8px_32px_-24px_var(--shadow-brand)] backdrop-blur-xl backdrop-saturate-150",
        )}
      >
        <Container
          className={cn(
            /* lg:gap-4, not 6: the account control added ~45px to a row
               that already filled the container at 1440. Tightening the three
               gaps and the nav padding below buys it back without dropping
               WhatsApp or the cart, neither of which has anywhere else to
               live once the utility strip collapses on scroll. */
            "flex items-center gap-3 transition-[height] duration-500 ease-[var(--ease-out-expo)] lg:gap-4",
            scrolled ? "h-16" : "h-[4.5rem]",
          )}
        >
          <Logo brand={brand} />

          {/* Desktop nav */}
          <nav className="ml-4 hidden items-center gap-1 lg:flex">
            {nav.map((item) => {
              const active = openPanel === item.label;
              return (
                <Link
                  key={item.label}
                  href={item.href ?? "#"}
                  onMouseEnter={() => setOpenPanel(item.panel ? item.label : null)}
                  onFocus={() => setOpenPanel(item.panel ? item.label : null)}
                  aria-expanded={item.panel ? active : undefined}
                  className={cn(
                    "group/nav relative flex items-center gap-1 rounded-full px-2.5 py-2 text-[0.875rem] font-medium whitespace-nowrap transition-colors duration-200",
                    active
                      ? "text-accent-text"
                      : "text-foreground/70 hover:text-foreground",
                  )}
                >
                  {item.label}
                  {/* Accent underline wiping out from the centre. */}
                  <span
                    aria-hidden
                    className={cn(
                      "bg-grad-accent absolute inset-x-3 bottom-1 h-0.5 origin-center scale-x-0 rounded-full transition-transform duration-400 ease-[var(--ease-out-expo)] group-hover/nav:scale-x-100",
                      active && "scale-x-100",
                    )}
                  />
                  {item.pending && (
                    <span
                      title="Page in progress"
                      className="ml-0.5 size-1.5 rounded-full bg-gold-500"
                      aria-label="coming soon"
                    />
                  )}
                  {item.panel && (
                    <ChevronDown
                      className={cn(
                        "size-3.5 transition-transform duration-300",
                        active && "rotate-180",
                      )}
                      strokeWidth={2}
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
            {/* Search and theme are secondary — at 320px the bar needs the
                room for the logo and the menu trigger. */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              className="hidden size-9 place-items-center rounded-md text-foreground/70 transition-colors duration-200 hover:bg-foreground/[0.06] hover:text-foreground min-[400px]:grid"
            >
              <Search className="size-[1.05rem]" strokeWidth={1.9} />
            </button>

            <ThemeToggle className="hidden min-[400px]:grid" />

            {/* ⚠️ Design palette switcher — decision tool, remove before
                launch. Development only: it is ~156px wide and the action row
                has no room for it beside the account controls, where it
                pushed "Register" off the edge of the bar. The full switcher
                lives at /dev/palettes either way. */}
            {process.env.NODE_ENV === "development" && (
              <div className="hidden 2xl:block">
                <PaletteMenu />
              </div>
            )}

            <a
              href={company.whatsapp}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat on WhatsApp"
              className="hidden size-9 place-items-center rounded-md text-foreground/70 transition-colors duration-200 hover:bg-foreground/[0.06] hover:text-foreground min-[400px]:grid"
            >
              <MessageCircle className="size-[1.05rem]" strokeWidth={1.9} />
            </a>

            {/* Cart — bossbrand.in's header carries one, so this does too. */}
            <Link
              href="/cart"
              aria-label={`Enquiry basket, ${enquiryUnits} units`}
              className="relative grid size-9 place-items-center rounded-md text-foreground/70 transition-colors duration-200 hover:bg-foreground/[0.06] hover:text-foreground"
            >
              <ShoppingBag className="size-[1.05rem]" strokeWidth={1.9} />
              {enquiryUnits > 0 && (
                <span className="absolute -top-1 -right-1 grid h-4 min-w-4 place-items-center rounded-full bg-accent px-1 font-mono text-[0.5625rem] font-semibold text-accent-foreground">
                  {enquiryUnits > 999 ? "999+" : enquiryUnits}
                </span>
              )}
            </Link>

            {/* Account. Sits left of the CTA so the strongest action on the
                bar stays rightmost. */}
            <AccountMenu account={account} className="hidden md:flex" />

            <ButtonLink
              href="/quote"
              size="sm"
              variant="hero"
              className="hidden sm:inline-flex"
            >
              Get a Quote
              <ArrowRight className="size-3.5" strokeWidth={2.2} />
            </ButtonLink>

            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="grid size-9 place-items-center rounded-md text-foreground lg:hidden"
            >
              <Menu className="size-5" strokeWidth={1.9} />
            </button>
          </div>
        </Container>

        {/* Mega-menu panel */}
        <AnimatePresence>
          {openPanel && (
            <MegaPanel
              key={openPanel}
              label={openPanel}
              nav={nav}
              onClose={() => setOpenPanel(null)}
            />
          )}
        </AnimatePresence>
      </div>

      <MobileNav
        brand={brand}
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        company={company}
        nav={nav}
        account={account}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
    </header>
  );
}

function MegaPanel({
  label,
  onClose,
  nav,
}: {
  label: string;
  onClose: () => void;
  nav: NavItem[];
}) {
  const item = nav.find((n) => n.label === label);
  if (!item?.panel) return null;

  const { columns, feature } = item.panel;

  /* The grid is four link tracks plus the feature card. A panel with fewer
     than four columns (Solutions has one) would otherwise leave the remaining
     tracks empty and crowd everything into the left fifth. Short panels span
     the free tracks and flow their links into sub-columns instead.

     Class strings are literal because Tailwind scans source text — a computed
     `lg:col-span-${n}` would not be generated. */
  const SPAN: Record<number, string> = {
    1: "lg:col-span-4",
    2: "lg:col-span-2",
    3: "lg:col-span-2 xl:col-span-1",
  };
  const span = SPAN[columns.length] ?? "";
  /* A column spanning several tracks is far too wide for a single stack of
     links, so its list becomes a grid of its own. */
  const wide = columns.length < 3;

  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="absolute inset-x-0 top-full border-b border-line bg-background shadow-[0_24px_48px_-24px_var(--shadow-brand)]"
    >
      <Container className="grid gap-10 py-10 lg:grid-cols-[repeat(4,minmax(0,1fr))_18rem]">
        {columns.map((col) => (
          <div key={col.heading} className={span}>
            <p className="eyebrow mb-5 text-muted">{col.heading}</p>
            <ul
              className={cn(
                wide
                  ? "grid gap-x-6 gap-y-1 sm:grid-cols-2 xl:grid-cols-3"
                  : "space-y-1",
              )}
            >
              {col.links.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    onClick={onClose}
                    className="group flex flex-col gap-0.5 rounded-xl px-3 py-2.5 transition-colors duration-200 hover:bg-surface"
                  >
                    <span className="flex items-center gap-1.5 text-[0.9375rem] font-medium text-foreground">
                      {link.label}
                      <ArrowUpRight
                        className="size-3.5 -translate-x-1 text-accent-text opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100"
                        strokeWidth={2.2}
                      />
                    </span>
                    {link.description && (
                      <span className="text-[0.8125rem] leading-snug text-muted">
                        {link.description}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        {feature && (
          <Link
            href={feature.href}
            onClick={onClose}
            className="group relative flex flex-col justify-between overflow-hidden rounded-3xl surface-inverse p-7 text-white"
          >
            <div aria-hidden className="absolute inset-0 bg-grid-on-inverse opacity-70" />
            <div
              aria-hidden
              className="absolute -right-16 -bottom-16 size-48 rounded-full bg-white/15 blur-3xl transition-all duration-700 group-hover:bg-white/25"
            />
            <div className="relative">
              <PackageSearch className="mb-5 size-6 text-white" strokeWidth={1.7} />
              <p className="font-display text-xl font-bold tracking-tight">
                {feature.title}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-white/75">
                {feature.body}
              </p>
            </div>
            <span className="relative mt-8 inline-flex items-center gap-2 text-sm font-medium text-white">
              {feature.cta}
              <ArrowRight
                className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={2.2}
              />
            </span>
          </Link>
        )}
      </Container>
    </motion.div>
  );
}
