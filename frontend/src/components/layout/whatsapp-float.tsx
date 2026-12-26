import { cn } from "@/lib/utils";

/**
 * The number this button opens a chat with.
 *
 * E.164 without the plus, which is the only shape wa.me accepts — a number
 * with spaces, a leading 0 or a "+" either 404s or opens an empty chat.
 *
 * NOTE: this is deliberately NOT `company.whatsapp`. That field is
 * +91 93537 67060 and is what the header, footer, contact page, quote page
 * and both forms already link to. This button was asked for with a different
 * number, so it carries its own. If the two should be the same, change the
 * company profile in the CRM and point this at `company.whatsapp` instead —
 * two WhatsApp numbers on one site is a thing buyers notice.
 */
const WHATSAPP_NUMBER = "918152877026";

/** Prefilled first message. Saves the buyer typing and tells whoever picks
 *  the chat up where it came from, which a bare "hi" does not. */
const PREFILL = "Hi BOSS, I'd like a quote for corporate apparel.";

export function WhatsappFloat({ className }: { className?: string }) {
  const href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(PREFILL)}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      title="Chat on WhatsApp"
      /* z-40, deliberately under the header and the mobile menu (both z-50):
         a chat bubble floating on top of an open full-screen nav is the kind
         of thing that swallows taps meant for the menu.

         The bottom offset uses env(safe-area-inset-bottom) so the button
         clears the home indicator on an iPhone rather than sitting under it. */
      className={cn(
        "group fixed right-4 z-40 flex items-center gap-2.5 rounded-full",
        "bg-[#25D366] py-3 pr-3 pl-3 text-white shadow-[0_10px_30px_-8px_rgb(37_211_102/0.6)]",
        "transition-[transform,box-shadow,padding] duration-300 ease-[var(--ease-out-expo)]",
        "hover:shadow-[0_14px_36px_-8px_rgb(37_211_102/0.75)] motion-safe:hover:-translate-y-0.5",
        "focus-visible:ring-2 focus-visible:ring-[#25D366]/50 focus-visible:ring-offset-2",
        "focus-visible:ring-offset-background focus-visible:outline-none",
        "sm:right-6 sm:pr-4",
        className,
      )}
      style={{ bottom: "calc(1rem + env(safe-area-inset-bottom, 0px))" }}
    >
      <WhatsappIcon className="size-6 shrink-0" />
      {/* The label is the affordance on a desktop, where there is room for it.
          It is hidden below sm, where a 48px circle is the familiar pattern
          and a pill would crowd the thumb zone. */}
      <span className="hidden text-[0.8125rem] font-semibold whitespace-nowrap sm:inline">
        Chat with us
      </span>
    </a>
  );
}

function WhatsappIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden className={className}>
      <path d="M17.47 14.38c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15-.2.3-.77.96-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.25-.46-2.38-1.47-.88-.78-1.47-1.75-1.64-2.05-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.08-.15-.67-1.6-.92-2.2-.24-.58-.49-.5-.67-.51l-.57-.01c-.2 0-.52.07-.8.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.3 1.26.49 1.69.63.71.22 1.36.19 1.87.12.57-.09 1.75-.72 2-1.41.25-.69.25-1.28.17-1.4-.07-.13-.27-.2-.57-.35ZM12.05 21.8h-.01a9.8 9.8 0 0 1-4.99-1.37l-.36-.21-3.71.97.99-3.62-.23-.37a9.78 9.78 0 0 1-1.5-5.22c0-5.4 4.4-9.8 9.82-9.8a9.74 9.74 0 0 1 6.93 2.88 9.73 9.73 0 0 1 2.87 6.93c0 5.4-4.4 9.81-9.81 9.81ZM20.52 3.49A11.74 11.74 0 0 0 12.05 0C5.52 0 .2 5.31.2 11.84c0 2.09.55 4.13 1.59 5.93L.1 24l6.37-1.67a11.83 11.83 0 0 0 5.66 1.44h.01c6.53 0 11.84-5.31 11.85-11.84a11.77 11.77 0 0 0-3.47-8.44Z" />
    </svg>
  );
}
