"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ChevronDown, X } from "lucide-react";
import type { NavItem } from "@/data/navigation";
import type { Company } from "@/data/company";
import { Container } from "@/components/ui/container";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export function MobileNav({
  open,
  onClose,
  company,
  nav,
}: {
  open: boolean;
  onClose: () => void;
  company: Company;
  nav: NavItem[];
}) {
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
            <Logo />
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
              <ButtonLink
                href="/account"
                size="lg"
                variant="secondary"
                onClick={onClose}
              >
                Log in
              </ButtonLink>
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
          </Container>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
