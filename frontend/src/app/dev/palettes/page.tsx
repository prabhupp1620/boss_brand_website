import type { Metadata } from "next";
import { PALETTES } from "@/data/palettes";
import { Container } from "@/components/ui/container";
import { PaletteSwitcher } from "@/components/dev/palette-switcher";

export const metadata: Metadata = {
  title: "Palette preview",
  robots: { index: false, follow: false },
};

/**
 * Dev-only palette preview. Not linked from the site.
 *
 * Applying a palette stores it and sets `data-palette` on <html>, so the whole
 * site can then be browsed in that palette — the point being to compare options
 * on real pages rather than on swatches.
 */
export default function PalettesPage() {
  return (
    <section className="bg-background pt-32 pb-20 sm:pt-40">
      <Container>
        <h1 className="text-display-md">Palette preview</h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-muted">
          Apply a palette, then browse the site normally — the choice persists.
          Add more in{" "}
          <code className="rounded-sm bg-foreground/[0.06] px-1.5 py-0.5 font-mono text-[0.9375rem]">
            globals.css
          </code>{" "}
          and{" "}
          <code className="rounded-sm bg-foreground/[0.06] px-1.5 py-0.5 font-mono text-[0.9375rem]">
            data/palettes.ts
          </code>
          .
        </p>

        <div className="mt-12">
          <PaletteSwitcher palettes={PALETTES} />
        </div>
      </Container>
    </section>
  );
}
