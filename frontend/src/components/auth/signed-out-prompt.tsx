"use client";

/**
 * Shown on /account when nobody is signed in.
 *
 * Opens the same dialog the header uses rather than redirecting to a separate
 * sign-in URL — there isn't one, and inventing a page here would mean two
 * different ways to sign in.
 */

import { useState } from "react";
import { LogIn, UserPlus } from "lucide-react";
import { AuthDialog, type AuthTab } from "./auth-dialog";

export function SignedOutPrompt() {
  const [tab, setTab] = useState<AuthTab | null>(null);

  return (
    <div className="rounded-2xl border border-line bg-surface p-10 text-center">
      <p className="text-lg font-medium">Sign in to see your orders</p>
      <p className="mx-auto mt-2 max-w-md text-[0.9375rem] leading-relaxed text-muted">
        Your account lists every enquiry raised with your email address and
        prefills the quote form, so you don&rsquo;t retype your details.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => setTab("signin")}
          className="inline-flex h-11 items-center gap-2 rounded-md bg-navy-950 px-5 text-sm font-medium text-white transition-colors duration-200 hover:bg-gold-500 hover:text-accent-foreground"
        >
          <LogIn className="size-4" strokeWidth={2} />
          Sign in
        </button>
        <button
          type="button"
          onClick={() => setTab("register")}
          className="inline-flex h-11 items-center gap-2 rounded-md border border-line-strong bg-surface-raised px-5 text-sm font-medium transition-colors duration-200 hover:border-foreground/40 hover:bg-surface"
        >
          <UserPlus className="size-4" strokeWidth={2} />
          Create an account
        </button>
      </div>
      <p className="mt-6 text-[0.8125rem] text-muted">
        Have a reference instead?{" "}
        <a href="/track" className="text-accent-text hover:underline">
          Track an order
        </a>
        .
      </p>

      <AuthDialog
        open={tab !== null}
        tab={tab ?? "signin"}
        onTabChange={setTab}
        onClose={() => setTab(null)}
      />
    </div>
  );
}
