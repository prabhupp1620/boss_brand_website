import Image from "next/image";
import type { Client } from "@/data/clients";

/**
 * Happy clients — a continuously scrolling logo strip.
 *
 * A marquee, not a carousel: it never pages or snaps, it just drifts right to
 * left at a constant speed. That is deliberate — a carousel asks to be
 * operated, and this is ambient proof you read while scrolling past.
 *
 * HOW THE LOOP IS SEAMLESS: the list is rendered twice inside a track, and
 * the animation translates the track by exactly -50%. At the end of the cycle
 * the second copy sits precisely where the first began, so the reset is
 * invisible. Both halves must be identical or the seam shows.
 *
 * THE OVERFLOW TRAP: the track is wider than the viewport by design, so the
 * masked wrapper MUST clip it. An earlier marquee on this site shipped
 * without `overflow-hidden` on the reel and gave the whole page a horizontal
 * scrollbar.
 *
 * Duration scales with the number of logos so the speed stays constant
 * regardless of how many there are — a fixed duration would make 4 logos
 * crawl and 40 sprint.
 */
export function ClientMarquee({
  clients,
  heading,
  standfirst,
  isPlaceholder = false,
}: {
  clients: Client[];
  heading?: string;
  standfirst?: string;
  /** Renders a visible provisional notice (spec §47). */
  isPlaceholder?: boolean;
}) {
  // No clients, no section. An empty band is worse than no band.
  if (clients.length === 0) return null;

  const seconds = Math.max(18, clients.length * 4.5);

  return (
    <section className="relative border-y border-line bg-surface py-10 sm:py-12">
      {/*
        Label sits INLINE beside the strip rather than as a centred stack
        above it. The previous version spent a heading, a standfirst and a
        notice — three stacked lines — before the logos even started, which
        made a supporting detail as tall as a real section.
      */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:gap-8">
        <div className="shrink-0 px-5 text-center sm:px-8 lg:w-52 lg:px-0 lg:pl-8 lg:text-left xl:w-60 xl:pl-12">
          <p className="eyebrow text-accent-text">{heading ?? "Happy clients"}</p>
          <p className="mt-1.5 text-[0.875rem] leading-snug text-muted">
            {standfirst ?? "Teams that reorder, season after season."}
          </p>
          {isPlaceholder && (
            <p className="mt-1 font-mono text-[0.625rem] tracking-wider text-amber-700 uppercase dark:text-amber-400">
              Placeholder
            </p>
          )}
        </div>

        {/* Reel. `overflow-hidden` is load-bearing (see the note above), and
            the mask fades both ends so logos enter and leave rather than
            popping. `min-w-0` lets it shrink inside the flex row — without it
            the track's intrinsic width pushes the label off screen. */}
        <div
          className="group relative min-w-0 flex-1 overflow-hidden mask-fade-x"
          aria-label="Client logos"
        >
          <ul
            className="animate-marquee flex w-max items-center gap-4 group-hover:[animation-play-state:paused] sm:gap-5"
            style={{ ["--marquee-duration" as string]: `${seconds}s` }}
          >
          {/* Rendered twice — the second copy is what makes the wrap
              seamless. It is aria-hidden so the names are announced once. */}
            {[0, 1].map((copy) =>
              clients.map((client) => (
                <li
                  key={`${copy}-${client.id}`}
                  aria-hidden={copy === 1}
                  className="shrink-0"
                >
                  <ClientMark client={client} />
                </li>
              )),
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}

/**
 * One client, as a compact chip.
 *
 * Bare wordmarks at 2xl with a caption underneath made the strip as tall as a
 * content section and read as a list of headings. A bordered chip is smaller,
 * gives each name an edge to sit against, and looks deliberate on a busy
 * homepage — and it is the same height whether the client has a logo file or
 * not, so the row never goes ragged mid-scroll.
 */
function ClientMark({ client }: { client: Client }) {
  return (
    <span className="group/chip relative flex h-[4.25rem] items-center gap-3.5 overflow-hidden rounded-2xl border border-line bg-surface-raised px-5 transition-all duration-500 ease-[var(--ease-out-expo)] hover:-translate-y-1 hover:border-accent/50 hover:shadow-[0_20px_40px_-18px_var(--shadow-brand)] sm:h-[4.75rem] sm:px-6">
      {/* Accent wash blooming in from the left on hover. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-grad-accent opacity-0 transition-opacity duration-500 group-hover/chip:opacity-[0.09]"
      />
      {/* Single diagonal sheen pass, replayed on each hover. */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-y-0 -left-full w-2/3 group-hover/chip:animate-sheen"
        style={{ backgroundImage: "var(--grad-sheen)" }}
      />

      {client.logo ? (
        <Image
          src={client.logo}
          alt={client.name}
          width={160}
          height={48}
          /* Greyed back so a row of competing brand colours doesn't outshout
             the page; full colour on hover. */
          /* Always full colour. It was greyscale until hover, which hid the
             very thing the strip exists to show — and on a marquee nobody
             hovers every card as it passes. */
          className="relative z-10 h-10 w-auto max-w-[9rem] rounded-md object-contain transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/chip:scale-105 sm:h-12"
        />
      ) : (
        <span className="relative z-10 grid size-10 shrink-0 place-items-center rounded-xl bg-accent/12 font-display text-[0.875rem] font-extrabold text-accent-text transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/chip:scale-105 sm:size-12">
          {/* Initials stand in for the missing mark — a chip with only text
              looks unfinished next to one with a logo. */}
          {initials(client.name)}
        </span>
      )}

      <span className="relative z-10 flex min-w-0 flex-col">
        <span className="text-[1rem] leading-tight font-semibold whitespace-nowrap text-foreground transition-colors duration-500 group-hover/chip:text-accent-text sm:text-[1.0625rem]">
          {client.name}
        </span>
        {client.sector && (
          <span className="mt-0.5 font-mono text-[0.625rem] leading-tight tracking-wider whitespace-nowrap text-muted uppercase">
            {client.sector}
          </span>
        )}
      </span>
    </span>
  );
}

/** "Kettle & Co" -> "KC". Ampersands and short words are skipped. */
function initials(name: string) {
  return name
    .split(/\s+/)
    .filter((w) => /[a-z]/i.test(w[0] ?? ""))
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");
}
