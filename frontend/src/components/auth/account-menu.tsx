"use client";

/**
 * The header's account control.
 *
 * Signed out it is a pair of buttons that open the auth dialog; signed in it
 * is an avatar chip with a dropdown. Both live in one component so the header
 * has a single slot whose width does not jump when the session resolves.
 */

import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, LogOut, PackageSearch, User, UserPlus } from "lucide-react";
import { signOut } from "@/app/auth-actions";
import type { Account } from "@/lib/session";
import { cn } from "@/lib/utils";
import { AuthDialog, type AuthTab } from "./auth-dialog";

export function AccountMenu({
  account,
  className,
}: {
  account: Account | null;
  className?: string;
}) {
  const [dialog, setDialog] = useState<AuthTab | null>(null);

  if (account) {
    return <SignedIn account={account} className={className} />;
  }

  return (
    <>
      <div className={cn("flex items-center gap-1.5", className)}>
        {/* Two labelled buttons need ~150px, and the header bar only has that
            much to spare from `xl` up — below it the same dialog opens from a
            single icon. Register is the dialog's other tab, so nothing is
            unreachable at the narrower width. */}
        <button
          type="button"
          onClick={() => setDialog("signin")}
          aria-label="Sign in or register"
          className="grid size-9 place-items-center rounded-md text-foreground/70 transition-colors duration-200 hover:bg-foreground/[0.06] hover:text-foreground xl:hidden"
        >
          <User className="size-[1.05rem]" strokeWidth={1.9} />
        </button>

        <button
          type="button"
          onClick={() => setDialog("signin")}
          className="hidden h-9 items-center gap-1.5 rounded-md px-3 text-[0.8125rem] font-medium whitespace-nowrap text-foreground/75 transition-colors duration-200 hover:bg-foreground/[0.06] hover:text-foreground xl:inline-flex"
        >
          <User className="size-[1.05rem]" strokeWidth={1.9} />
          Sign in
        </button>
        <button
          type="button"
          onClick={() => setDialog("register")}
          className="hidden h-9 items-center gap-1.5 rounded-md border border-line-strong bg-surface-raised px-3 text-[0.8125rem] font-medium whitespace-nowrap text-foreground transition-colors duration-200 hover:border-foreground/40 hover:bg-surface xl:inline-flex"
        >
          <UserPlus className="size-[1.05rem]" strokeWidth={1.9} />
          Register
        </button>
      </div>

      <AuthDialog
        open={dialog !== null}
        tab={dialog ?? "signin"}
        onTabChange={setDialog}
        onClose={() => setDialog(null)}
      />
    </>
  );
}

function SignedIn({
  account,
  className,
}: {
  account: Account;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const wrapper = useRef<HTMLDivElement>(null);

  // A dropdown that only closed on its own trigger would be left hanging by
  // any click elsewhere on the page.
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

  const short = account.name.trim().split(/\s+/)[0] || account.name;
  const parts = account.name.trim().split(/\s+/).filter(Boolean);
  const mark =
    parts.length > 1
      ? (parts[0][0] + parts[parts.length - 1][0]).toUpperCase()
      : (parts[0] ?? "?").slice(0, 2).toUpperCase();

  return (
    <div ref={wrapper} className={cn("relative", className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex h-9 items-center gap-2 rounded-md pr-2 pl-1 text-[0.8125rem] font-medium text-foreground transition-colors duration-200 hover:bg-foreground/[0.06]"
      >
        <span className="grid size-7 place-items-center rounded-md bg-navy-950 font-mono text-[0.6875rem] font-semibold text-white">
          {mark}
        </span>
        <span className="hidden max-w-[7rem] truncate xl:inline">{short}</span>
        <ChevronDown
          className={cn(
            "size-3.5 transition-transform duration-300",
            open && "rotate-180",
          )}
          strokeWidth={2}
        />
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            role="menu"
            className="absolute right-0 top-full z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-line bg-background shadow-[0_24px_48px_-24px_var(--shadow-brand)]"
          >
            <div className="border-b border-line px-4 py-3">
              <p className="truncate text-[0.875rem] font-medium">{account.name}</p>
              <p className="truncate text-[0.75rem] text-muted">{account.email}</p>
            </div>
            <div className="p-1.5">
              <Link
                href="/account"
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[0.875rem] transition-colors hover:bg-surface"
              >
                <PackageSearch className="size-4 text-muted" strokeWidth={1.8} />
                My orders
              </Link>
              <button
                type="button"
                role="menuitem"
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    await signOut();
                    setOpen(false);
                  })
                }
                className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-[0.875rem] transition-colors hover:bg-surface disabled:opacity-60"
              >
                <LogOut className="size-4 text-muted" strokeWidth={1.8} />
                {pending ? "Signing out…" : "Sign out"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
