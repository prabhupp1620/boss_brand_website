-- =============================================================================
-- BOSS BRAND — the eight product categories
-- Backs "Eight departments. One purchase order."
--
-- Target: MariaDB 10.4 (XAMPP). Run schema.sql first.
-- Paste straight into the phpMyAdmin SQL tab, or Import this file.
--
-- ids are written EXPLICITLY (1-8) on purpose. products.collection_id is a
-- foreign key, so pinning the ids means a product export from dev imports into
-- staging or production without remapping anything. Do not renumber them.
--
-- Column notes:
--   garment  - must be one of the silhouettes in components/product/garment.tsx.
--              Used as the card fallback when image_url is missing.
--   *_override - the SKU count and "from" price the card ADVERTISES. Both are
--              otherwise derived live from the products table by v_collections.
--              These carry today's bossbrand.in numbers, which run ahead of the
--              catalogue you are about to load. Clear them once the real SKUs
--              are in (statement at the bottom of this file).
--   sort_order - carousel order, left to right.
-- =============================================================================

USE boss_brand;

INSERT INTO collections
  (id, slug, name, tagline, image_url, garment, moq,
   starting_price_override, sku_count_override, sort_order, is_active)
VALUES
  (1, 'corporate-t-shirts',
      'Corporate T-Shirts',
      'Round neck, polo, full-sleeve and oversized — 110 to 220 GSM',
      '/products/collection-corporate-t-shirts.webp',
      'round-neck', 50, 45.00, 68, 1, 1),

  (2, 'hoodies-sweatshirts-jackets',
      'Hoodies, Sweatshirts & Jackets',
      'Fleece-backed and brushed interiors, 320 to 420 GSM',
      '/products/collection-hoodies-sweatshirts-jackets.webp',
      'hoodie', 50, 289.00, 42, 2, 1),

  (3, 'corporate-uniforms',
      'Corporate Uniforms',
      'Formal shirts, blazers, aprons and front-of-house workwear',
      '/products/collection-corporate-uniforms.webp',
      'formal-shirt', 100, 196.00, 54, 3, 1),

  (4, 'caps-accessories',
      'Caps & Accessories',
      '6-panel, snapback, bucket hats, lanyards and socks',
      '/products/collection-caps-accessories.webp',
      'cap', 100, 54.00, 37, 4, 1),

  (5, 'corporate-gifting',
      'Corporate Gifting',
      'Drinkware, desk objects and curated festive hampers',
      '/products/collection-corporate-gifting.webp',
      'mug', 25, 119.00, 96, 5, 1),

  (6, 'employee-welcome-kits',
      'Employee Welcome Kits',
      'Day-one boxes assembled, branded and shipped to the desk',
      '/products/collection-employee-welcome-kits.webp',
      'kit-box', 25, 329.00, 18, 6, 1),

  (7, 'event-team-merchandise',
      'Event & Team Merchandise',
      'Jerseys, crew tees and lanyards for offsites and launches',
      '/products/collection-event-team-merchandise.webp',
      'oversized', 50, 86.00, 44, 7, 1),

  (8, 'promotional-merchandise',
      'Promotional Merchandise',
      'Totes, bottles and giveaways built for high-volume campaigns',
      '/products/collection-promotional-merchandise.webp',
      'tote', 250, 29.00, 61, 8, 1)

-- Makes the file safe to re-run: on a second run this updates the eight rows
-- in place instead of failing on duplicate ids. Drop these six lines if you
-- want a re-run to error loudly instead.
ON DUPLICATE KEY UPDATE
  slug                    = VALUES(slug),
  name                    = VALUES(name),
  tagline                 = VALUES(tagline),
  image_url               = VALUES(image_url),
  garment                 = VALUES(garment),
  moq                     = VALUES(moq),
  starting_price_override = VALUES(starting_price_override),
  sku_count_override      = VALUES(sku_count_override),
  sort_order              = VALUES(sort_order),
  is_active               = VALUES(is_active);


-- Verify — this is exactly what the carousel renders.
SELECT slug, name, moq, starting_price, sku_count, garment
FROM v_collections
WHERE is_active = 1
ORDER BY sort_order;


-- -----------------------------------------------------------------------------
-- Switch the cards to live numbers. Run this ONCE the CRM has pushed the real
-- SKUs — until then it will show "0 SKUs" on every card.
--
--   UPDATE collections SET sku_count_override = NULL, starting_price_override = NULL;
--
-- After clearing, a category with no products yet returns starting_price NULL.
-- Collection.startingPrice is typed non-nullable in the frontend, so either
-- COALESCE it in the API or keep an override on the empty ones.
-- -----------------------------------------------------------------------------
