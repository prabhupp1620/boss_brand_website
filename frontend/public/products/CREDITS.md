# Catalogue image provenance

Every image in this folder, where it came from, and whether it is safe to ship.
Source PNGs/JPEGs were resized to a 1200×1600 bounding box and converted to
WebP at q82 (24.5 MB → ~1.5 MB total).

## Owned — from bossbrand.in

Pulled from your own Shopify CDN. No licensing question; these are yours.

| File | Source |
| --- | --- |
| `collection-*.webp` (8 files) | bossbrand.in collection banners |
| `polyester-round-neck-110-130-{1,2,3}.webp` | bossbrand.in product |
| `polyester-round-neck-110-1.webp` | bossbrand.in product |
| `full-sleeve-round-neck-tshirt-1.webp` | bossbrand.in product |
| `oversized-tshirt-1.webp` | bossbrand.in product |
| `premium-cotton-polo-tshirt-{1,2}.webp` | bossbrand.in product |

## Licensed stock — placeholders

Free for commercial use, no attribution required (Unsplash License / Pexels
License). Still **placeholders**: they are not your product, so replace them
with real photography before launch.

| File | Source | Photo ID |
| --- | --- | --- |
| `six-panel-cap-1.webp` | Unsplash | `ozdzzeBu4Go` |
| `ceramic-coffee-mug-1.webp` | Unsplash | `xf38DdLyBvI` |
| `insulated-steel-bottle-1.webp` | Unsplash | `dGIEMeN2MV8` |
| `pullover-hoodie-1.webp` | Unsplash | `NXZFzJwE6Sg` |
| `crew-neck-sweatshirt-1.webp` | Unsplash | `7cERndkOyDw` |
| `canvas-tote-bag-1.webp` | Pexels | `4068314` |

⚠️ `insulated-steel-bottle-1.webp` has a small third-party brand mark on the
bottle. Fine for internal review, not for a live storefront — swap it first.

## No photo — vector fallback

No acceptable blank-product stock shot could be sourced for these, so
`ProductCard` renders the vector garment silhouette instead. What stock exists
is either a branded/printed product or a lifestyle shot that would clash with
the studio look of the rest of the grid.

- `softshell-bomber-jacket`
- `formal-corporate-shirt`
- `corporate-blazer`
- `day-one-welcome-kit`
- `team-jersey-tee`

## Adding a real photo

1. Drop the file in here as `<product-slug>-1.webp` (`-2` for the hover shot).
2. Add the path to that product's `images` array in `src/data/products.ts`.

The card picks it up automatically and stops using the silhouette. Two or more
images enables the hover cross-fade.
