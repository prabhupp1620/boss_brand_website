/**
 * Design palettes.
 *
 * Each entry mirrors a `[data-palette="design-n"]` block in globals.css. Every
 * ramp there was generated with contrast checked, so the switcher only has to
 * name things.
 *
 * Grouped by where each came from:
 *   1–3    the BossBrand colour document
 *   4–8    additions covering ground the first three don't
 *   9–12   further hues — red, olive, rose gold, sky
 *   13–19  requested directly, plus well-known pairings
 *   20–22  built on client-supplied hexes
 *   23–27  second batch of client hexes
 *
 * Every palette also supplies four gradients (`--p-grad-*`), so the gradient
 * treatments across the site restyle with the palette rather than being
 * pinned to one set of hues.
 *
 * ⚠️ The header switcher is a decision tool, not a customer feature. Remove
 * <PaletteMenu /> from site-header.tsx once a design is chosen.
 */
export interface Palette {
  id: string;
  /** Shown in the header dropdown. */
  label: string;
  name: string;
  feel: string;
  /** Primary, accent, background — in that order, for the swatch strip. */
  swatches: { label: string; hex: string; role: string }[];
  /** Measured, from the generator. Surfaced so trade-offs are visible. */
  notes: string[];
  /** Section header in the switcher — 22 entries need grouping to scan. */
  group?: string;
}

export const DEFAULT_PALETTE = "design-1";

export const PALETTES: Palette[] = [
  {
    group: "From your document",
    id: "design-1",
    label: "Design 1 — Navy + Champagne Gold",
    name: "Deep Navy + Champagne Gold + Off-White",
    feel: "Premium · Corporate · Luxury · Trustworthy",
    swatches: [
      { label: "Deep Navy", hex: "#071A2F", role: "Primary" },
      { label: "Champagne Gold", hex: "#C9A227", role: "Accent" },
      { label: "Premium Off-White", hex: "#F7F6F2", role: "Background" },
    ],
    notes: [
      "Doc's #1 recommendation",
      "Gold on background 2.2:1 — fill only, never text",
      "Gold on navy 7.2:1 ✓",
    ],
  },
  {
    id: "design-2",
    label: "Design 2 — Midnight Black + Metallic Gold",
    name: "Midnight Black + Metallic Gold + Ivory",
    feel: "Luxury · Fashion · Executive · Powerful",
    swatches: [
      { label: "Midnight Black", hex: "#0B0D0F", role: "Primary" },
      { label: "Metallic Gold", hex: "#D4AF37", role: "Accent" },
      { label: "Ivory", hex: "#FAF8F1", role: "Background" },
    ],
    notes: [
      "White on black 19.5:1 — see Design 14 for a brighter gold",
      "Gold on ivory 2.0:1 — fill only",
      "Gold on black 9.3:1 ✓ the boldest accent",
    ],
  },
  {
    id: "design-3",
    label: "Design 3 — Royal Navy + Electric Blue",
    name: "Royal Navy + Electric Blue + Cool White",
    feel: "Modern · Enterprise · Technology · Professional",
    swatches: [
      { label: "Royal Navy", hex: "#0A1F44", role: "Primary" },
      { label: "Electric Blue", hex: "#2563EB", role: "Accent" },
      { label: "Cool White", hex: "#F8FAFC", role: "Background" },
    ],
    notes: [
      "CTAs carry white text — dark on blue is only 3.2:1",
      "Accent passes as text on light — 4.9:1",
      "Blue on navy is 3.1:1, so a lighter tint is used on dark bands",
      "Reads as SaaS more than apparel",
    ],
  },
  {
    group: "Category coverage",
    id: "design-4",
    label: "Design 4 — Graphite + Emerald",
    name: "Graphite + Emerald + Porcelain",
    feel: "Modern · Confident · Sustainable · Considered",
    swatches: [
      { label: "Graphite", hex: "#14181C", role: "Primary" },
      { label: "Emerald", hex: "#0E7C5A", role: "Accent" },
      { label: "Porcelain", hex: "#F5F7F5", role: "Background" },
    ],
    notes: [
      "CTAs carry white text — dark on emerald is only 3.4:1",
      "Added — no green in the doc's three",
      "Green signals quality and sustainability, rare in corporate apparel",
      "Emerald passes as text on light — 4.8:1",
    ],
  },
  {
    id: "design-5",
    label: "Design 5 — Espresso + Copper",
    name: "Espresso + Copper + Sand",
    feel: "Warm · Tactile · Crafted · Premium",
    swatches: [
      { label: "Espresso", hex: "#241C17", role: "Primary" },
      { label: "Copper", hex: "#A95C29", role: "Accent" },
      { label: "Sand", hex: "#F8F5EF", role: "Background" },
    ],
    notes: [
      "CTAs carry white text — dark on copper is only 3.6:1",
      "Added — the only warm-neutral option",
      "Reads as fabric and craft rather than software",
      "Copper darkened 8% from #B4622C so white on the fill clears AA",
    ],
  },
  {
    id: "design-6",
    label: "Design 6 — Ink + Light Orange",
    name: "Ink + Light Orange + White",
    feel: "Energetic · Bold · Direct · Retail-forward",
    swatches: [
      { label: "Ink", hex: "#16120E", role: "Primary" },
      { label: "Light Orange", hex: "#FB923C", role: "Accent" },
      { label: "White", hex: "#FFFFFF", role: "Background" },
    ],
    notes: [
      "Light orange → gold gradient, on pure white",
      "The only palette with a true white background",
      "Bright enough to carry dark text on the fill — 8.2:1",
    ],
  },
  {
    id: "design-7",
    label: "Design 7 — Midnight Indigo + Violet",
    name: "Midnight Indigo + Violet + Frost",
    feel: "Premium · Creative · Distinctive · Modern",
    swatches: [
      { label: "Midnight Indigo", hex: "#141033", role: "Primary" },
      { label: "Violet", hex: "#7C3AED", role: "Accent" },
      { label: "Frost", hex: "#F7F5FF", role: "Background" },
    ],
    notes: [
      "Violet → magenta gradient, the most colourful of the set",
      "Nothing else in corporate apparel looks like this",
      "Accent as text on light is 5.3:1 — the strongest of the set",
    ],
  },
  {
    id: "design-8",
    label: "Design 8 — Deep Teal + Aqua",
    name: "Deep Teal + Aqua + Mist",
    feel: "Fresh · Technical · Clean · Dependable",
    swatches: [
      { label: "Deep Teal", hex: "#062723", role: "Primary" },
      { label: "Aqua", hex: "#0B7E74", role: "Accent" },
      { label: "Mist", hex: "#F2F8F7", role: "Background" },
    ],
    notes: [
      "Teal → cyan gradient, cool and clinical",
      "Teal deepened 15% from #0D9488 so white on the fill clears AA",
      "Sits between the corporate navies and the softer greens",
    ],
  },
  {
    group: "Further hues",
    id: "design-9",
    label: "Design 9 — Oxblood + Crimson",
    name: "Oxblood + Crimson + Bone",
    feel: "Bold · Heritage · Confident · Premium",
    swatches: [
      { label: "Oxblood", hex: "#2B0F16", role: "Primary" },
      { label: "Crimson", hex: "#C0273C", role: "Accent" },
      { label: "Bone", hex: "#FAF6F4", role: "Background" },
    ],
    notes: ["Red → coral gradient", "The only red in the set", "Reads sport and heritage"],
  },
  {
    id: "design-10",
    label: "Design 10 — Forest + Olive",
    name: "Forest + Olive + Chalk",
    feel: "Grounded · Utility · Natural · Durable",
    swatches: [
      { label: "Forest", hex: "#0C2A1D", role: "Primary" },
      { label: "Olive", hex: "#4D7C0F", role: "Accent" },
      { label: "Chalk", hex: "#F4F7F0", role: "Background" },
    ],
    notes: ["Olive → lime gradient", "Workwear and outdoor register", "Distinct from the emerald in Design 4"],
  },
  {
    id: "design-11",
    label: "Design 11 — Slate + Rose Gold",
    name: "Slate + Rose Gold + Pearl",
    feel: "Refined · Fashion · Gifting · Soft",
    swatches: [
      { label: "Slate", hex: "#1C1A22", role: "Primary" },
      { label: "Rose Gold", hex: "#9D5F68", role: "Accent" },
      { label: "Pearl", hex: "#FAF7F7", role: "Background" },
    ],
    notes: ["Rose gold → blush gradient", "Deepened 14% from #B76E79 for AA", "Strongest fit for premium gifting"],
  },
  {
    id: "design-12",
    label: "Design 12 — Steel Navy + Sky",
    name: "Steel Navy + Sky + Cloud",
    feel: "Open · Approachable · Clear · Modern",
    swatches: [
      { label: "Steel Navy", hex: "#1E3A5F", role: "Primary" },
      { label: "Sky", hex: "#38BDF8", role: "Accent" },
      { label: "Cloud", hex: "#F6F9FC", role: "Background" },
    ],
    notes: ["Sky → ice gradient", "The only mid-tone primary — dark bands are lighter", "Bright accent carries dark text"],
  },
  {
    group: "Requested + well-known",
    id: "design-13",
    label: "Design 13 — Petrol Teal + Amber",
    name: "Petrol Teal #005670 + Amber + Frost",
    feel: "Distinctive · Warm · Considered · Premium",
    swatches: [
      { label: "Petrol Teal", hex: "#005670", role: "Primary" },
      { label: "Amber", hex: "#FFC145", role: "Accent" },
      { label: "Frost", hex: "#F3F8F9", role: "Background" },
    ],
    notes: ["Built on your #005670", "A warm gold sat at 1.6:1 on it — amber is 5.1:1", "Amber carries dark teal text"],
  },
  {
    id: "design-14",
    label: "Design 14 — Jet Black + Bright Gold",
    name: "Jet Black + Bright Gold + Cream",
    feel: "Luxury · Maximal · Statement · Rich",
    swatches: [
      { label: "Jet Black", hex: "#0A0A0A", role: "Primary" },
      { label: "Bright Gold", hex: "#F2C14E", role: "Accent" },
      { label: "Cream", hex: "#FDFBF5", role: "Background" },
    ],
    notes: ["Second black + gold, brighter than Design 2", "Highest accent contrast of all 22 — 11.8:1", "Warmer and louder than Design 2"],
  },
  {
    id: "design-15",
    label: "Design 15 — Jet Black + Tiffany Blue",
    name: "Jet Black + Tiffany Blue + Ivory",
    feel: "Iconic · Gifting · Crisp · Memorable",
    swatches: [
      { label: "Jet Black", hex: "#111111", role: "Primary" },
      { label: "Tiffany Blue", hex: "#0ABAB5", role: "Accent" },
      { label: "Ivory", hex: "#F8FBFB", role: "Background" },
    ],
    notes: ["The classic gifting pairing", "Accent on black is 7.8:1", "Strong fit for the gifting catalogue"],
  },
  {
    id: "design-16",
    label: "Design 16 — Bordeaux + Antique Gold",
    name: "Bordeaux + Antique Gold + Cream",
    feel: "Classic · Formal · Established · Warm",
    swatches: [
      { label: "Bordeaux", hex: "#4A0E1E", role: "Primary" },
      { label: "Antique Gold", hex: "#C08A2E", role: "Accent" },
      { label: "Cream", hex: "#FBF7F2", role: "Background" },
    ],
    notes: ["Wine + gold, the hospitality standard", "Softer and older than Design 9", "Suits formal uniform lines"],
  },
  {
    id: "design-17",
    label: "Design 17 — Royal Purple + Gold",
    name: "Royal Purple + Gold + Lilac White",
    feel: "Regal · Ceremonial · Rich · Distinctive",
    swatches: [
      { label: "Royal Purple", hex: "#2A1052", role: "Primary" },
      { label: "Gold", hex: "#D4AF37", role: "Accent" },
      { label: "Lilac White", hex: "#F8F6FB", role: "Background" },
    ],
    notes: ["Purple + gold, the oldest luxury pairing", "Gold on purple is 7.7:1", "Deeper and more formal than Design 7"],
  },
  {
    id: "design-18",
    label: "Design 18 — Navy + Coral",
    name: "Navy + Coral + Porcelain",
    feel: "Friendly · Contemporary · Balanced · Warm",
    swatches: [
      { label: "Navy", hex: "#0B2545", role: "Primary" },
      { label: "Coral", hex: "#FF6B5B", role: "Accent" },
      { label: "Porcelain", hex: "#F7F9FC", role: "Background" },
    ],
    notes: ["Navy + coral, a well-worn favourite", "Warmest accent on a cool primary", "Softer than the crimson in Design 9"],
  },
  {
    id: "design-19",
    label: "Design 19 — Charcoal + Bronze",
    name: "Charcoal + Bronze + Linen",
    feel: "Industrial · Solid · Understated · Tactile",
    swatches: [
      { label: "Charcoal", hex: "#1A1A1A", role: "Primary" },
      { label: "Bronze", hex: "#96653B", role: "Accent" },
      { label: "Linen", hex: "#F7F5F2", role: "Background" },
    ],
    notes: ["Bronze → brass gradient", "Deepened 11% from #A97142 for AA", "Quieter cousin of the copper in Design 5"],
  },
  {
    group: "Your hex codes",
    id: "design-20",
    label: "Design 20 — Ocean Teal + Warm Sand",
    name: "Ocean Teal #016773 + Warm Sand + Frost",
    feel: "Coastal · Calm · Premium · Unusual",
    swatches: [
      { label: "Ocean Teal", hex: "#016773", role: "Primary" },
      { label: "Warm Sand", hex: "#FFDCA0", role: "Accent" },
      { label: "Frost", hex: "#F2F8F9", role: "Background" },
    ],
    notes: [
      "Built on your #016773",
      "That teal is mid-tone, so the accent had to reach L>=0.68 to carry its text",
      "Coral and amber both failed on it; sand is 5.0:1",
    ],
  },
  {
    id: "design-21",
    label: "Design 21 — Raspberry + Champagne",
    name: "Raspberry #8E244D + Champagne + Blush White",
    feel: "Vivid · Feminine · Premium · Distinctive",
    swatches: [
      { label: "Raspberry", hex: "#8E244D", role: "Primary" },
      { label: "Champagne", hex: "#F0C060", role: "Accent" },
      { label: "Blush White", hex: "#FBF5F7", role: "Background" },
    ],
    notes: ["Built on your #8E244D", "Works as a primary — white text on it is 8.4:1", "Champagne separates cleanly at 4.9:1"],
  },
  {
    id: "design-22",
    label: "Design 22 — Forest + Sage",
    name: "Forest + Sage #6A9C84 + Chalk",
    feel: "Natural · Quiet · Sustainable · Soft",
    swatches: [
      { label: "Forest", hex: "#12291F", role: "Primary" },
      { label: "Sage", hex: "#6A9C84", role: "Accent" },
      { label: "Chalk", hex: "#F4F7F4", role: "Background" },
    ],
    notes: [
      "Built on your #6A9C84",
      "Sage can't be the primary — white body text on it is only 3.1:1",
      "So it leads as the accent over a forest drawn from the same hue",
    ],
  },
  {
    group: "Your hex codes — batch 2",
    id: "design-23",
    label: "Design 23 — Dark Olive + Brass",
    name: "Dark Olive #303600 + Brass + Chalk",
    feel: "Military · Utilitarian · Rugged · Warm",
    swatches: [
      { label: "Dark Olive", hex: "#303600", role: "Primary" },
      { label: "Brass", hex: "#D9A441", role: "Accent" },
      { label: "Chalk", hex: "#F6F6EE", role: "Background" },
    ],
    notes: ["Built on your #303600", "Strong primary — white text 12.7:1", "Brass is the natural partner to olive"],
  },
  {
    id: "design-24",
    label: "Design 24 — Deep Pine + Mint",
    name: "Deep Pine #0B2D27 + Mint + Frost",
    feel: "Fresh · Clean · Calm · Contemporary",
    swatches: [
      { label: "Deep Pine", hex: "#0B2D27", role: "Primary" },
      { label: "Mint", hex: "#7EE0C4", role: "Accent" },
      { label: "Frost", hex: "#F1F7F4", role: "Background" },
    ],
    notes: ["Built on your #0B2D27", "Mint on pine is 9.4:1 — the brightest green pairing here", "Lighter feel than Design 22"],
  },
  {
    id: "design-25",
    label: "Design 25 — Mauve + Pale Champagne",
    name: "Mauve #9E4770 + Pale Champagne + Blush",
    feel: "Soft · Boutique · Feminine · Gifting",
    swatches: [
      { label: "Mauve", hex: "#9E4770", role: "Primary" },
      { label: "Pale Champagne", hex: "#F7E7C3", role: "Accent" },
      { label: "Blush", hex: "#FBF6F8", role: "Background" },
    ],
    notes: [
      "Built on your #9E4770",
      "Mid-tone primary, so the accent had to reach L>=0.775 to carry its text",
      "White on the mauve hero is 5.9:1 — the lowest here, still passing",
    ],
  },
  {
    id: "design-26",
    label: "Design 26 — Charcoal + Muted Sage",
    name: "Charcoal + Muted Sage #557665 + Oat",
    feel: "Understated · Urban · Quiet · Modern",
    swatches: [
      { label: "Charcoal", hex: "#1A1A1A", role: "Primary" },
      { label: "Muted Sage", hex: "#557665", role: "Accent" },
      { label: "Oat", hex: "#F5F4F0", role: "Background" },
    ],
    notes: [
      "Built on your #557665",
      "Too light to be a primary — white body text on it is 5.0:1",
      "Leads as the accent on charcoal instead, at 3.5:1",
    ],
  },
  {
    id: "design-27",
    label: "Design 27 — Deep Teal + Coral",
    name: "Deep Teal #004851 + Coral + Frost",
    feel: "Vivid · Coastal · Friendly · Confident",
    swatches: [
      { label: "Deep Teal", hex: "#004851", role: "Primary" },
      { label: "Coral", hex: "#FF9B7A", role: "Accent" },
      { label: "Frost", hex: "#F2F7F8", role: "Background" },
    ],
    notes: [
      "Built on your #004851",
      "Teal + coral, the strongest complementary pairing in the set",
      "Coral lightened from #FF8A65, which fell 0.014 short of carrying teal text",
    ],
  },
];
