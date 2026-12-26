/**
 * Display names for the garment slugs ("categories" in the header search).
 *
 * The slugs themselves are the API's `GARMENTS` enum. These labels mirror
 * `_CATEGORY_LABELS` in `app/services/search_service.py` — keep the two in
 * step, or a category hit and the page it opens will disagree on its name.
 */
export const GARMENT_LABEL: Record<string, string> = {
  "round-neck": "Round Neck T-Shirts",
  "full-sleeve": "Full Sleeve T-Shirts",
  oversized: "Oversized T-Shirts",
  polo: "Polo T-Shirts",
  hoodie: "Hoodies",
  sweatshirt: "Sweatshirts",
  jacket: "Jackets",
  "formal-shirt": "Formal Shirts",
  cap: "Caps",
  tote: "Tote Bags",
  mug: "Mugs",
  bottle: "Bottles",
  "kit-box": "Kit Boxes",
};
