/**
 * Icon registry for API-driven content.
 *
 * Content blocks store a lucide icon *name* because the database cannot hold a
 * React component. Only the icons actually used by seeded content are listed:
 * importing all of lucide to satisfy an arbitrary string would pull the whole
 * icon set into the bundle.
 *
 * An unknown or missing name resolves to null and the card renders without an
 * icon — new content never breaks a page just because nobody added its glyph.
 */

import {
  BadgeCheck,
  Boxes,
  ClipboardCheck,
  Clock3,
  Factory,
  FileText,
  Handshake,
  PaintBucket,
  Package,
  PackageCheck,
  Repeat,
  Ruler,
  Scissors,
  ShieldCheck,
  Shirt,
  Sparkles,
  Truck,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  BadgeCheck,
  Boxes,
  ClipboardCheck,
  Clock3,
  Factory,
  FileText,
  Handshake,
  PaintBucket,
  Package,
  PackageCheck,
  Repeat,
  Ruler,
  Scissors,
  ShieldCheck,
  Shirt,
  Sparkles,
  Truck,
};

export function iconByName(name: string | null | undefined): LucideIcon | null {
  return name ? (ICONS[name] ?? null) : null;
}
