"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowRight,
  ChevronDown,
  LogOut,
  MapPin,
  PackageSearch,
  Search,
  X,
} from "lucide-react";
import type { NavItem } from "@/data/navigation";
import type { Company } from "@/data/company";
import type { Account } from "@/lib/session";
import { signOut } from "@/app/auth-actions";
import { Container } from "@/components/ui/container";
import { Button, ButtonLink } from "@/components/ui/button";
import { Logo, type Brand } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { AuthDialog, type AuthTab } from "@/components/auth/auth-dialog";
import { PincodeCheck } from "./pincode-check";

export function MobileNav({
  open,
  onClose,
  company,
  nav,
  account,
  onOpenSearch,
  brand,
}: {
  brand?: Brand;
  open: boolean;
  onClose: () => void;
  company: Company;
  nav: NavItem[];
  account: Account | null;
  onOpenSearch: () => void;
}) {
  /* The drawer carries its own dialog rather than sharing the header's: the
     header's account menu is hidden below `md`, so there is nothing to open
     from here. Only one can ever be on screen at a time. */
  const [authTab, setAuthTab] = useState<AuthTab | null>(null);
  const [signingOut, startSignOut] = useTransition();
  // Lock body scroll and wire up Escape while the drawer is open.
  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 bg-background lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Site menu"
        >
          <Container className="flex h-[4.5rem] items-center justify-between">
            <Logo brand={brand} />
            <div className="flex items-center gap-2">
              {/* The header hides this below 400px, so the drawer carries it. */}
              <ThemeToggle />
              <button
                type="button"
                onClick={onClose}
                aria-label="Close menu"
                className="grid size-9 place-items-center rounded-full text-foreground"
              >
                <X className="size-5" strokeWidth={1.9} />
              </button>
            </div>
          </Container>

          <Container className="h-[calc(100dvh-4.5rem)] overflow-y-auto pb-12">
            {/* Same three utilities as the desktop strip, which is hidden at
                this width. */}
            <div className="mb-6 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenSearch();
                }}
                className="flex items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface-raised px-4 py-3 text-[0.875rem] font-medium transition-colors hover:bg-surface"
              >
                <Search className="size-4" strokeWidth={1.9} />
                Search
              </button>
              <Link
                href="/track"
                onClick={onClose}
                className="flex items-center justify-center gap-2 rounded-xl border border-line-strong bg-surface-raised px-4 py-3 text-[0.875rem] font-medium transition-colors hover:bg-surface"
              >
                <PackageSearch className="size-4" strokeWidth={1.9} />
                Track order
              </Link>
            </div>

            {/* The third utility. Inline rather than a popover: there is no
                bar to anchor one to at this width. */}
            <div className="mb-6 rounded-xl border border-line bg-surface p-4">
              <p className="flex items-center gap-2 text-[0.875rem] font-medium">
                <MapPin className="size-4" strokeWidth={1.9} />
                Check delivery
              </p>
              <p className="mt-0.5 mb-3 text-[0.75rem] text-muted">
                Transit time and COD for your PIN code.
              </p>
              <PincodeCheck />
            </div>

            <nav className="divide-y divide-line border-y border-line">
              {nav.map((item, i) => (
                <motion.div
                  key={item.label}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    delay: 0.05 + i * 0.05,
                    duration: 0.4,
                    ease: [0.16, 1, 0.3, 1],
                  }}
                >
                  {item.panel ? (
                    <details className="group">
                      <summary className="flex cursor-pointer list-none items-center justify-between py-4 font-display text-xl font-bold tracking-tight">
                        {item.label}
                        <ChevronDown
                          className="size-5 text-muted transition-transform duration-300 group-open:rotate-180"
                          strokeWidth={2}
                        />
                      </summary>
                      <ul className="space-y-1 pb-4">
                        {item.panel.columns.flatMap((c) => c.links).map((link) => (
                          <li key={link.label}>
                            <Link
                              href={link.href}
                              onClick={onClose}
                              className="block rounded-lg px-3 py-2 text-[0.9375rem] text-muted transition-colors hover:bg-surface hover:text-foreground"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </details>
                  ) : (
                    <Link
                      href={item.href ?? "#"}
                      onClick={onClose}
                      className="block py-4 font-display text-xl font-bold tracking-tight"
                    >
                      {item.label}
                    </Link>
                  )}
                </motion.div>
              ))}
            </nav>

            <div className="mt-8 flex flex-col gap-3">
              <ButtonLink href="/quote" size="lg" onClick={onClose}>
                Get a quote
                <ArrowRight className="size-4" strokeWidth={2.2} />
              </ButtonLink>
              {account ? (
                <>
                  <ButtonLink
                    href="/account"
                    size="lg"
                    variant="secondary"
                    onClick={onClose}
                  >
                    My orders
                  </ButtonLink>
                  <Button
                    size="lg"
                    variant="ghost"
                    disabled={signingOut}
                    onClick={() =>
                      startSignOut(async () => {
                        await signOut();
                        onClose();
                      })
                    }
                  >
                    <LogOut className="size-4" strokeWidth={2} />
                    {signingOut ? "Signing out…" : `Sign out of ${account.email}`}
                  </Button>
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    size="lg"
                    variant="secondary"
                    onClick={() => setAuthTab("signin")}
                  >
                    Sign in
                  </Button>
                  <Button
                    size="lg"
                    variant="secondary"
                    onClick={() => setAuthTab("register")}
                  >
                    Register
                  </Button>
                </div>
              )}
              <ButtonLink
                href="/cart"
                size="lg"
                variant="secondary"
                onClick={onClose}
              >
                Cart
              </ButtonLink>
            </div>

            <p className="mt-8 text-sm text-muted">
              Talk to a specialist
              <a
                href={`tel:${company.phoneRaw}`}
                className="mt-1 block font-mono text-base text-foreground"
              >
                {company.phone}
              </a>
            </p>

            <AuthDialog
              open={authTab !== null}
              tab={authTab ?? "signin"}
              onTabChange={setAuthTab}
              onClose={() => setAuthTab(null)}
            />
          </Container>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
