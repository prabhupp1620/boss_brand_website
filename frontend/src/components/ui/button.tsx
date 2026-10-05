import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Button system, spec §9.
 *
 *   primary   — Deep Navy fill, gold on hover. The default CTA everywhere.
 *   hero      — Accent fill. Reserved for the single strongest CTA on a page.
 *               Text is `accent-foreground`, which is dark on the gold
 *               palettes and white on blue/emerald/copper — dark text only
 *               measures 3.2-3.6:1 on those, so it can't be hardcoded.
 *   secondary — White/transparent with a dark border.
 *   ghost     — Text-only.
 *   inverse   — White fill for use on navy surfaces.
 *
 * Radius is 12px (--radius-md), not a pill: spec §8 says avoid excessive
 * rounded/pill UI, which the previous `rounded-full` was.
 *
 * Hover carries a slight lift plus a soft shadow (spec §9); the gold glow is
 * kept to the hero variant so it stays a highlight rather than the norm.
 */
type Variant = "primary" | "hero" | "secondary" | "ghost" | "inverse";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-navy-950 text-white hover:bg-gold-500 hover:text-accent-foreground " +
    "shadow-[0_8px_24px_-10px_var(--shadow-brand)]",
  hero:
    "bg-gold-500 text-accent-foreground hover:bg-accent-hover " +
    "shadow-[0_10px_30px_-10px_var(--shadow-accent)]",
  secondary:
    "bg-surface-raised text-foreground border border-line-strong hover:border-foreground/40 hover:bg-surface",
  ghost: "text-foreground/75 hover:text-foreground hover:bg-foreground/[0.06]",
  inverse: "bg-white text-navy-950 hover:bg-accent hover:text-accent-foreground",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3.5 text-[0.8125rem] gap-1.5",
  md: "h-11 px-5 text-sm gap-2",
  lg: "h-13 px-7 text-[0.9375rem] gap-2.5",
};

const BASE =
  "group/btn inline-flex items-center justify-center rounded-md font-medium whitespace-nowrap " +
  "transition-[background-color,border-color,color,transform,box-shadow] duration-200 " +
  "ease-[var(--ease-out-expo)] hover:-translate-y-px active:translate-y-0 " +
  "disabled:pointer-events-none disabled:opacity-50 disabled:hover:translate-y-0";

interface ButtonBaseProps {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonBaseProps & Omit<React.ComponentProps<"button">, "children">) {
  return (
    <button
      className={cn(BASE, VARIANTS[variant], SIZES[size], className)}
      {...props}
    />
  );
}

export function ButtonLink({
  variant = "primary",
  size = "md",
  className,
  ...props
}: ButtonBaseProps & Omit<React.ComponentProps<typeof Link>, "children">) {
  return (
    <Link
      className={cn(BASE, VARIANTS[variant], SIZES[size], className)}
      {...props}
    />
  );
}
