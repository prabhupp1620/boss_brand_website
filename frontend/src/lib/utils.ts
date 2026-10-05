import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/** Merge conditional classes while letting later Tailwind utilities win. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 1240 -> "1,240" with Indian-style grouping disabled for predictability. */
export function formatNumber(value: number) {
  return new Intl.NumberFormat("en-US").format(value);
}

/** 49 -> "₹49" */
export function formatINR(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

/** 820000 -> "820K", 1820000 -> "1.82M". For dense stat labels. */
export function formatCompact(value: number) {
  if (value >= 1_000_000) {
    const m = value / 1_000_000;
    return `${m % 1 === 0 ? m : m.toFixed(2).replace(/0$/, "")}M`;
  }
  if (value >= 1_000) return `${Math.round(value / 1_000)}K`;
  return String(value);
}

/**
 * Today in Asia/Kolkata as `YYYY-MM-DD`.
 *
 * The timezone is pinned rather than taken from the runtime because this value
 * is produced in two places that must agree: the `min` attribute rendered on
 * the client, and the server-side guard in `submitQuote`. A Vercel function
 * runs in UTC while the buyer is on IST (+05:30), so an unpinned "today"
 * disagrees across the date line every evening — the form would offer a date
 * the server then rejects.
 *
 * `en-CA` is the shortest way to get ISO order out of `toLocaleDateString`.
 */
export function todayInIndia() {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
}
