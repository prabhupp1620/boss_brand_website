"use client";

/**
 * Sign in / Register, in one dialog.
 *
 * Two forms rather than one with a mode flag: `useActionState` holds the
 * errors and pending state of a single action, and sharing one state between
 * two actions makes a failed sign-in show its error over the register tab.
 * Separate components keep each tab's state its own, and switching tabs
 * clears it, which is the behaviour you want anyway.
 */

import { useActionState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, ArrowRight, Loader2, Lock, X } from "lucide-react";
import {
  registerAccount,
  requestWhatsappCode,
  signIn,
  verifyWhatsappCode,
} from "@/app/auth-actions";
import { EMPTY_FORM_STATE } from "@/lib/form-state";
import { Field } from "@/components/forms/field";
import { useIsClient } from "@/lib/use-is-client";
import { cn } from "@/lib/utils";

export type AuthTab = "signin" | "register" | "whatsapp";

/* One place for the per-tab wording. A ternary chain was fine with two
   tabs; with three it silently labelled the WhatsApp tab "Create your
   account", which is only true the first time someone uses it. */
const TAB_COPY: Record<AuthTab, { label: string; heading: string }> = {
  signin: { label: "Sign in", heading: "Welcome back" },
  register: { label: "Create an account", heading: "Create your account" },
  whatsapp: { label: "Sign in with WhatsApp", heading: "Sign in with WhatsApp" },
};

export function AuthDialog({
  open,
  tab,
  onTabChange,
  onClose,
}: {
  open: boolean;
  tab: AuthTab;
  onTabChange: (tab: AuthTab) => void;
  onClose: () => void;
}) {
  const isClient = useIsClient();

  // Escape closes, and the page behind must not scroll while the dialog is up.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  if (!isClient) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-start justify-center overflow-y-auto bg-navy-950/60 p-4 backdrop-blur-sm sm:items-center"
          onClick={onClose}
          role="presentation"
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.98 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label={TAB_COPY[tab].label}
            className="my-auto w-full max-w-md rounded-3xl border border-line bg-background p-6 shadow-[0_32px_64px_-24px_var(--shadow-brand)] sm:p-8"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="eyebrow text-muted">Boss Brand account</p>
                <h2 className="mt-1.5 font-display text-2xl font-bold tracking-tight">
                  {TAB_COPY[tab].heading}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
                className="-mt-1 grid size-9 shrink-0 place-items-center rounded-md text-foreground/60 transition-colors hover:bg-foreground/[0.06] hover:text-foreground"
              >
                <X className="size-[1.1rem]" strokeWidth={2} />
              </button>
            </div>

            {/* Tabs */}
            <div
              role="tablist"
              aria-label="Account"
              className="mt-6 grid grid-cols-3 gap-1 rounded-xl bg-surface p-1"
            >
              {(
                [
                  ["signin", "Sign in"],
                  ["register", "Register"],
                  ["whatsapp", "WhatsApp"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={tab === key}
                  onClick={() => onTabChange(key)}
                  className={cn(
                    "rounded-lg px-2 py-2 text-[0.875rem] font-medium transition-colors duration-200",
                    tab === key
                      ? "bg-background text-foreground shadow-[0_2px_8px_-4px_var(--shadow-brand)]"
                      : "text-muted hover:text-foreground",
                  )}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="mt-6">
              {tab === "signin" && <SignInForm onDone={onClose} />}
              {tab === "register" && <RegisterForm onDone={onClose} />}
              {tab === "whatsapp" && <WhatsappForm onDone={onClose} />}
            </div>

            <p className="mt-6 flex items-start gap-2 text-[0.75rem] leading-relaxed text-muted">
              <Lock className="mt-0.5 size-3.5 shrink-0" strokeWidth={1.8} />
              Your account tracks your enquiries and prefills the quote form.
              We never share your details.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

/** Shown above the fields when the API rejected the whole submission. */
function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p
      role="alert"
      className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/[0.07] px-3.5 py-2.5 text-[0.8125rem] text-red-700 dark:text-red-300"
    >
      <AlertCircle className="mt-0.5 size-3.5 shrink-0" strokeWidth={2} />
      {message}
    </p>
  );
}

function SubmitButton({
  pending,
  children,
}: {
  pending: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="group/btn inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-navy-950 px-5 text-sm font-medium text-white transition-all duration-200 hover:bg-gold-500 hover:text-accent-foreground disabled:pointer-events-none disabled:opacity-60"
    >
      {pending ? (
        <>
          <Loader2 className="size-4 animate-spin" strokeWidth={2.2} />
          Just a moment
        </>
      ) : (
        <>
          {children}
          <ArrowRight className="size-3.5" strokeWidth={2.2} />
        </>
      )}
    </button>
  );
}

/**
 * The dialog closes itself once the action succeeds.
 *
 * The action already called `revalidatePath`, so by the time this effect runs
 * the server has sent down a header that knows who you are - closing is the
 * only thing left to do.
 */
function useCloseOnSuccess(ok: boolean, onDone: () => void) {
  const done = useRef(false);
  useEffect(() => {
    if (ok && !done.current) {
      done.current = true;
      onDone();
    }
  }, [ok, onDone]);
}

function SignInForm({ onDone }: { onDone: () => void }) {
  const [state, action, pending] = useActionState(signIn, EMPTY_FORM_STATE);
  useCloseOnSuccess(state.ok, onDone);

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormError message={state.errors.form} />
      <Field
        label="Email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@company.com"
        defaultValue={state.values.email}
        error={state.errors.email}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        error={state.errors.password}
      />
      <SubmitButton pending={pending}>Sign in</SubmitButton>
    </form>
  );
}

function RegisterForm({ onDone }: { onDone: () => void }) {
  const [state, action, pending] = useActionState(
    registerAccount,
    EMPTY_FORM_STATE,
  );
  useCloseOnSuccess(state.ok, onDone);

  return (
    <form action={action} className="flex flex-col gap-4">
      <FormError message={state.errors.form} />
      <Field
        label="Full name"
        name="name"
        required
        autoComplete="name"
        placeholder="Priya Sharma"
        defaultValue={state.values.name}
        error={state.errors.name}
      />
      <Field
        label="Work email"
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@company.com"
        defaultValue={state.values.email}
        error={state.errors.email}
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <Field
          label="Company"
          name="company"
          autoComplete="organization"
          placeholder="Acme Pvt Ltd"
          defaultValue={state.values.company}
          error={state.errors.company}
        />
        <Field
          label="Phone"
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="98765 43210"
          defaultValue={state.values.phone}
          error={state.errors.phone}
        />
      </div>
      <Field
        label="Password"
        name="password"
        type="password"
        required
        autoComplete="new-password"
        hint="At least 8 characters, mixing letters and numbers."
        error={state.errors.password}
      />
      <SubmitButton pending={pending}>Create account</SubmitButton>
    </form>
  );
}

/**
 * Sign in with a WhatsApp code.
 *
 * Two steps in one component, because they are one conversation: ask for
 * the number, then redeem the code. Splitting them into sibling components
 * would mean lifting the number into the parent, and the number is the only
 * thing step two needs from step one.
 *
 * `useActionState` is used twice — once per step — rather than once with a
 * mode flag. The errors are different shapes ("that is not a number" versus
 * "that code is wrong"), and sharing one state would show step one's error
 * over step two's form, which is the same bug the sign-in and register tabs
 * were split to avoid.
 */
function WhatsappForm({ onDone }: { onDone: () => void }) {
  const [sent, sendAction, sending] = useActionState(
    requestWhatsappCode,
    EMPTY_FORM_STATE,
  );
  const [verified, verifyAction, verifying] = useActionState(
    verifyWhatsappCode,
    EMPTY_FORM_STATE,
  );
  useCloseOnSuccess(verified.ok, onDone);

  // Step two begins once a code is actually on its way.
  if (!sent.ok) {
    return (
      <form action={sendAction} className="flex flex-col gap-4">
        <FormError message={sent.errors.form} />
        <Field
          label="WhatsApp number"
          name="phone"
          type="tel"
          required
          autoComplete="tel"
          placeholder="+91 98765 43210"
          hint="We'll message you a 6-digit code. No password needed."
          defaultValue={sent.values.phone}
          error={sent.errors.phone}
        />
        <SubmitButton pending={sending}>Send code</SubmitButton>
        <p className="text-[0.75rem] leading-relaxed text-muted">
          If this number has never ordered from us, signing in creates your
          account.
        </p>
      </form>
    );
  }

  return (
    <form action={verifyAction} className="flex flex-col gap-4">
      <FormError message={verified.errors.form} />

      <p className="rounded-xl border border-signal-500/30 bg-signal-500/[0.06] px-4 py-3 text-[0.8125rem] leading-relaxed text-signal-600 dark:text-signal-400">
        {sent.message}. It expires in five minutes.
      </p>

      {/* The number travels with the second step rather than being retyped:
          it has already been normalised once, and asking for it twice is
          where a digit gets dropped. */}
      <input type="hidden" name="phone" value={sent.values.phone} readOnly />

      <Field
        label="6-digit code"
        name="code"
        required
        autoComplete="one-time-code"
        placeholder="123456"
        error={verified.errors.code}
      />
      <Field
        label="Your name"
        name="name"
        hint="Only used if this is your first time — so we know what to call you."
        autoComplete="name"
        defaultValue={verified.values.name}
      />
      <SubmitButton pending={verifying}>Verify and sign in</SubmitButton>

      {/* A resend is a fresh send, so it goes back to step one rather than
          firing the request action again behind the scenes — the API's own
          cooldown message is worth showing on the form it belongs to. */}
      <button
        type="button"
        onClick={() => window.location.reload()}
        className="text-[0.75rem] text-muted underline-offset-2 transition-colors hover:text-foreground hover:underline"
      >
        Didn&apos;t get it? Start again
      </button>
    </form>
  );
}
