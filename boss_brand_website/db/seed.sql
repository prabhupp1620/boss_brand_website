-- =============================================================================
-- BOSS BRAND — reference data seed
--
-- Loads the eight departments plus the shared colour and size masters, so the
-- CRM only ever has to insert products and reference these by name/label.
--
-- Target: MariaDB 10.4 (XAMPP). Uses the VALUES(col) upsert form, not the
--         MySQL 8 `AS new` row alias.
--
-- Import: phpMyAdmin → select the `boss_brand` database → Import → this file.
-- Run schema.sql first. Every statement is an idempotent upsert, so this file
-- is safe to re-run as often as you like.
-- =============================================================================

USE boss_brand;

-- ------------------------------------------------------------------ colours --
INSERT INTO colours (name, hex, sort_order) VALUES
  ('White',         '#ffffff', 10),
  ('Black',         '#17171b', 20),
  ('Navy',          '#1e2a4a', 30),
  ('Charcoal',      '#3a3a42', 40),
  ('Heather Grey',  '#b9bcc2', 50),
  ('Steel',         '#9ba3ab', 60),
  ('Sky',           '#a8c8e8', 70),
  ('Royal Blue',    '#1f4fa8', 80),
  ('Bottle Green',  '#14513a', 90),
  ('Olive',         '#5c6347', 100),
  ('Maroon',        '#6d1f2c', 110),
  ('Terracotta',    '#b4553a', 120),
  ('Mustard',       '#d99b2b', 130),
  ('Beige',         '#d8c7ad', 140),
  ('Natural',       '#ded3bd', 150),
  ('Kraft',         '#c69c6d', 160)
ON DUPLICATE KEY UPDATE
  hex        = VALUES(hex),
  sort_order = VALUES(sort_order);

-- -------------------------------------------------------------------- sizes --
-- sort_order is the only thing keeping 2XL after XL. Insert new sizes with a
-- gap value rather than renumbering.
INSERT INTO sizes (label, sort_order) VALUES
  ('XS',        10),
  ('S',         20),
  ('M',         30),
  ('L',         40),
  ('XL',        50),
  ('2XL',       60),
  ('3XL',       70),
  ('4XL',       80),
  ('5XL',       90),
  ('One size', 100)
ON DUPLICATE KEY UPDATE
  sort_order = VALUES(sort_order);

-- -------------------------------------------------------------- collections --
-- These eight are fixed. The CRM should not create new rows here — it assigns
-- each product to one of these slugs.
--
-- NOTE on sku_count_override: these are the counts currently advertised on
-- bossbrand.in, which run ahead of the catalogue actually loaded. They are set
-- here so the site keeps showing today's numbers while you load products.
-- Once the CRM has pushed the real SKUs, clear them and the count goes live:
--   UPDATE collections SET sku_count_override = NULL, starting_price_override = NULL;
INSERT INTO collections
  (slug, name, tagline, image_url, garment, moq,
   starting_price_override, sku_count_override, sort_order)
VALUES
  ('corporate-t-shirts',
   'Corporate T-Shirts',
   'Round neck, polo, full-sleeve and oversized — 110 to 220 GSM',
   '/products/collection-corporate-t-shirts.webp',
   'round-neck', 50, 45.00, 68, 1),

  ('hoodies-sweatshirts-jackets',
   'Hoodies, Sweatshirts & Jackets',
   'Fleece-backed and brushed interiors, 320 to 420 GSM',
   '/products/collection-hoodies-sweatshirts-jackets.webp',
   'hoodie', 50, 289.00, 42, 2),

  ('corporate-uniforms',
   'Corporate Uniforms',
   'Formal shirts, blazers, aprons and front-of-house workwear',
   '/products/collection-corporate-uniforms.webp',
   'formal-shirt', 100, 196.00, 54, 3),

  ('caps-accessories',
   'Caps & Accessories',
   '6-panel, snapback, bucket hats, lanyards and socks',
   '/products/collection-caps-accessories.webp',
   'cap', 100, 54.00, 37, 4),

  ('corporate-gifting',
   'Corporate Gifting',
   'Drinkware, desk objects and curated festive hampers',
   '/products/collection-corporate-gifting.webp',
   'mug', 25, 119.00, 96, 5),

  ('employee-welcome-kits',
   'Employee Welcome Kits',
   'Day-one boxes assembled, branded and shipped to the desk',
   '/products/collection-employee-welcome-kits.webp',
   'kit-box', 25, 329.00, 18, 6),

  ('event-team-merchandise',
   'Event & Team Merchandise',
   'Jerseys, crew tees and lanyards for offsites and launches',
   '/products/collection-event-team-merchandise.webp',
   'oversized', 50, 86.00, 44, 7),

  ('promotional-merchandise',
   'Promotional Merchandise',
   'Totes, bottles and giveaways built for high-volume campaigns',
   '/products/collection-promotional-merchandise.webp',
   'tote', 250, 29.00, 61, 8)
ON DUPLICATE KEY UPDATE
  name                    = VALUES(name),
  tagline                 = VALUES(tagline),
  image_url               = VALUES(image_url),
  garment                 = VALUES(garment),
  moq                     = VALUES(moq),
  starting_price_override = VALUES(starting_price_override),
  sku_count_override      = VALUES(sku_count_override),
  sort_order              = VALUES(sort_order);
