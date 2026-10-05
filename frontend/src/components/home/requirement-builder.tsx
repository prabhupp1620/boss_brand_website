"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, MessageCircle } from "lucide-react";
import type { Company } from "@/data/company";
import { cn, formatNumber } from "@/lib/utils";

/**
 * Hero requirement builder.
 *
 * Replaces the previous "instant estimate" card, which computed a live per-unit
 * price from invented tiers. Spec §18 says pricing should not be public, and
 * §21 is explicit that a configurator should "submit the configuration to the
 * quotation system" instead of displaying an artificial price.
 *
 * So this collects the three things a quote actually needs — product, quantity,
 * branding — and hands them to /quote as query params.
 */
/** Volume presets for the slider; layout constants, not content. */
const QUANTITIES = [50, 100, 250, 500, 1000] as const;

export interface BuilderOption {
  /** Must be the real slug: /quote reads it from ?product= / ?branding=. */
  id: string;
  label: string;
}

/**
 * NOTE: not currently mounted on any page. The options are passed in rather
 * than hardcoded so that whenever it is mounted, the branding ids are the
 * actual `branding_methods` slugs — the previous hardcoded list used "dtf"
 * and "screen-print", which /quote cannot match, so the method silently
 * failed to pre-tick.
 */
export function RequirementBuilder({
  company,
  products,
  brandingOptions,
}: {
  company: Company;
  products: BuilderOption[];
  brandingOptions: BuilderOption[];
}) {
  const [product, setProduct] = useState<string>(products[0]?.id ?? "");
  const [qty, setQty] = useState<number>(250);
  const [branding, setBranding] = useState<string>(brandingOptions[0]?.id ?? "");

  const href = `/quote?product=${product}&qty=${qty}&branding=${branding}`;
  const productLabel =
    products.find((p) => p.id === product)?.label ?? products[0]?.label ?? "";

  return (
    <div className="rounded-2xl border border-white/12 bg-white/[0.04] p-6 backdrop-blur-sm sm:p-7">
      <div className="flex items-center justify-between gap-3">
        <p className="eyebrow text-accent-text">Build your requirement</p>
        <span className="rounded-sm bg-white/[0.07] px-2 py-1 text-[0.6875rem] text-white/70">
          Takes 20 seconds
        </span>
      </div>

      {/* ---- Product ------------------------------------------------- */}
      <fieldset className="mt-6">
        <legend className="text-[0.8125rem] font-medium text-white/85">
          What do you need?
        </legend>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {products.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setProduct(p.id)}
              aria-pressed={product === p.id}
              className={cn(
                "rounded-sm border px-2.5 py-2 text-[0.75rem] font-medium transition-all duration-200",
                product === p.id
                  ? "border-gold-500 bg-gold-500 text-accent-foreground"
                  : "border-white/15 text-white/70 hover:border-white/35 hover:text-white",
              )}
            >
              {p.label}
            </button>
          ))}
        </div>
      </fieldset>

      {/* ---- Quantity ------------------------------------------------ */}
      <fieldset className="mt-6">
        <legend className="text-[0.8125rem] font-medium text-white/85">
          Approximate quantity
        </legend>
        <div className="mt-3 flex gap-2">
          {QUANTITIES.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setQty(q)}
              aria-pressed={qty === q}
              className={cn(
                "tabular flex-1 rounded-sm border py-2 font-mono text-[0.75rem] transition-all duration-200",
                qty === q
                  ? "border-gold-500 bg-gold-500 text-accent-foreground"
                  : "border-white/15 text-white/70 hover:border-white/35 hover:text-white",
              )}
            >
              {q === 1000 ? "1000+" : q}
            </button>
          ))}
        </div>
      </fieldset>

      {/* ---- Branding ------------------------------------------------ */}
      <fieldset className="mt-6">
        <legend className="text-[0.8125rem] font-medium text-white/85">
          Branding method
        </legend>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {brandingOptions.map((b) => (
            <button
              key={b.id}
              type="button"
              onClick={() => setBranding(b.id)}
              aria-pressed={branding === b.id}
              className={cn(
                "rounded-sm border px-2.5 py-2 text-[0.75rem] font-medium transition-all duration-200",
                branding === b.id
                  ? "border-gold-500 bg-gold-500 text-accent-foreground"
                  : "border-white/15 text-white/70 hover:border-white/35 hover:text-white",
              )}
            >
              {b.label}
            </button>
          ))}
        </div>
      </fieldset>

      {/* ---- Summary ------------------------------------------------- */}
      <p className="mt-7 flex items-start gap-2 border-t border-white/10 pt-5 text-[0.8125rem] leading-relaxed text-white/75">
        <Check className="mt-0.5 size-4 shrink-0 text-gold-400" strokeWidth={2.4} />
        <span>
          {productLabel} · {formatNumber(qty)}
          {qty === 1000 ? "+" : ""} units ·{" "}
          {brandingOptions.find((b) => b.id === branding)?.label}
        </span>
      </p>

      <Link
        href={href}
        className="mt-4 flex h-13 w-full items-center justify-center gap-2.5 rounded-md bg-gold-500 px-7 text-[0.9375rem] font-medium text-accent-foreground transition-all duration-200 hover:-translate-y-px hover:bg-accent-hover"
      >
        Get a Custom Quote
        <ArrowRight className="size-4" strokeWidth={2.2} />
      </Link>

      <a
        href={company.whatsapp}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 flex items-center justify-center gap-2 text-[0.8125rem] text-white/65 transition-colors hover:text-white"
      >
        <MessageCircle className="size-4" strokeWidth={1.9} />
        Or ask on WhatsApp
      </a>
    </div>
  );
}
