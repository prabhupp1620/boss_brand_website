"use client";

/**
 * The strip above the main header: Track Order, the delivery checker and the
 * site search, plus the existing contact details.
 *
 * Shown to everyone, signed in or not — all three are things a visitor needs
 * before they have an account, and hiding search behind a login would work
 * against the catalogue. Signing in adds "My orders" to the account menu, not
 * to this bar.
 *
 * Collapses on scroll, matching the announcement bar it replaces.
 */

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { Headset, MapPin, MessageCircle, PackageSearch, Search, X } from "lucide-react";
import type { Company } from "@/data/company";
import { useStoredPincode } from "@/lib/stored-pincode";
import { Container } from "@/components/ui/container";
import { PincodeCheck, pincodeLabel } from "./pincode-check";
import { cn } from "@/lib/utils";

export function UtilityBar({
  company,
  scrolled,
  onOpenSearch,
}: {
  company: Company;
  scrolled: boolean;
  onOpenSearch: () => void;
}) {
  return (
    <div
      className={cn(
        "hidden overflow-visible surface-inverse text-white/85 transition-all duration-500 ease-[var(--ease-out-expo)] lg:block",
        scrolled ? "h-0 opacity-0" : "h-10 opacity-100",
      )}
      /* While collapsed the controls are not reachable, so take them out of
         the tab order too — a focus ring on an invisible button is worse
         than no control at all. */
      aria-hidden={scrolled}
      inert={scrolled}
    >
      <Container className="flex h-10 items-center justify-between gap-6 text-[0.75rem]">
        <div className="flex items-center gap-1">
          <TrackOrderLink />
          <Divider />
          <PincodeChecker />
          <Divider />
          <button
            type="button"
            onClick={onOpenSearch}
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors hover:bg-white/10 hover:text-white"
          >
            <Search className="size-3.5" strokeWidth={1.9} />
            Search products
          </button>
        </div>

        <div className="flex items-center gap-5">
          <a
            href={company.whatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 transition-colors hover:text-white"
          >
            <MessageCircle className="size-3.5" strokeWidth={1.8} />
            WhatsApp
          </a>
          <Link href="/contact" className="transition-colors hover:text-white">
            Contact
          </Link>
          <a
            href={`tel:${company.phoneRaw}`}
            className="flex items-center gap-1.5 transition-colors hover:text-white"
          >
            <Headset className="size-3.5" strokeWidth={1.8} />
            {company.phone}
          </a>
        </div>
      </Container>
    </div>
  );
}

function Divider() {
  return <span aria-hidden className="h-3.5 w-px bg-white/20" />;
}

function TrackOrderLink() {
  return (
    <Link
      href="/track"
      className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors hover:bg-white/10 hover:text-white"
    >
      <PackageSearch className="size-3.5" strokeWidth={1.9} />
      Track order
    </Link>
  );
}

/**
 * Delivery checker: the bar's trigger plus a popover around the shared form.
 *
 * The form itself lives in `pincode-check.tsx` because the mobile drawer
 * renders it inline — there is no popover at that width.
 */
function PincodeChecker() {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const { stored } = useStoredPincode();

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointer);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={wrapper} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition-colors hover:bg-white/10 hover:text-white"
      >
        <MapPin className="size-3.5" strokeWidth={1.9} />
        <span className="max-w-[14rem] truncate">{pincodeLabel(stored)}</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            /* tokens-default: this popover sits under the inverse bar but
               renders on the page background, so its text must flip back. */
            className="tokens-default absolute top-full left-0 z-50 mt-2 w-80 rounded-2xl border border-line bg-background p-4 text-foreground shadow-[0_24px_48px_-24px_var(--shadow-brand)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[0.875rem] font-medium">Delivery check</p>
                <p className="mt-0.5 text-[0.75rem] text-muted">
                  Transit time and COD for your PIN code.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="-mt-0.5 grid size-7 place-items-center rounded-md text-foreground/50 transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
              >
                <X className="size-3.5" strokeWidth={2} />
              </button>
            </div>

            <PincodeCheck autoFocus className="mt-3" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
