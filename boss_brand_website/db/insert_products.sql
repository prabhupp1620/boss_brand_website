-- =============================================================================
-- BOSS BRAND — product insert queries (RUNNABLE)
--
-- Loads the five Corporate T-Shirt SKUs currently live on bossbrand.in, with
-- their images, sizes, colours and price tiers. Use this as the worked example
-- for every other category.
--
-- Target: MariaDB 10.4 (XAMPP). Paste into the phpMyAdmin SQL tab, or Import.
-- Prerequisites: schema.sql, then insert_collections.sql.
--
-- Every value here is a LITERAL. Unlike crm_upsert_product.template.sql — which
-- is a bind-parameter template for your CRM's code and will throw #1064 in
-- phpMyAdmin — this file runs as-is.
--
-- Safe to re-run: children are deleted and rebuilt, products upsert on slug.
-- =============================================================================

USE boss_brand;

-- -----------------------------------------------------------------------------
-- 1. The product rows.
--
-- collection_id is resolved with a scalar subquery on the slug, so you write
-- 'corporate-t-shirts' and never hardcode an id. Legal here because the
-- subquery reads `collections` while we insert into `products` — a different
-- table. (Pointing it back at `products` would trip MariaDB error #1093.)
-- -----------------------------------------------------------------------------
INSERT INTO products
  (slug, name, collection_id, garment, fabric, gsm, moq, status, badge, sort_order, crm_sku)
VALUES
  ('polyester-round-neck-110-130',
   'Polyester Round Neck 110–130 GSM',
   (SELECT id FROM collections WHERE slug = 'corporate-t-shirts'),
   'round-neck', '100% Polyester, moisture-wicking', '110–130 GSM',
   50, 'in-stock', 'Best seller', 1, 'BB-TS-001'),

  ('polyester-round-neck-110',
   'Polyester Round Neck 110 GSM',
   (SELECT id FROM collections WHERE slug = 'corporate-t-shirts'),
   'round-neck', '100% Polyester, sublimation-ready', '110 GSM',
   50, 'in-stock', NULL, 2, 'BB-TS-002'),

  ('full-sleeve-round-neck-tshirt',
   'Full-Sleeve Round Neck T-Shirt',
   (SELECT id FROM collections WHERE slug = 'corporate-t-shirts'),
   'full-sleeve', 'Combed cotton, bio-washed', '180 GSM',
   50, 'in-stock', NULL, 3, 'BB-TS-003'),

  ('oversized-tshirt',
   'Oversized T-Shirt',
   (SELECT id FROM collections WHERE slug = 'corporate-t-shirts'),
   'oversized', 'Heavyweight combed cotton, drop shoulder', '220 GSM',
   50, 'in-stock', 'New', 4, 'BB-TS-004'),

  ('premium-cotton-polo-tshirt',
   'Premium Cotton Polo T-Shirt',
   (SELECT id FROM collections WHERE slug = 'corporate-t-shirts'),
   'polo', 'Cotton pique, ribbed collar and cuffs', '220 GSM',
   50, 'in-stock', 'Best seller', 5, 'BB-TS-005')
ON DUPLICATE KEY UPDATE
  name          = VALUES(name),
  collection_id = VALUES(collection_id),
  garment       = VALUES(garment),
  fabric        = VALUES(fabric),
  gsm           = VALUES(gsm),
  moq           = VALUES(moq),
  status        = VALUES(status),
  badge         = VALUES(badge),
  sort_order    = VALUES(sort_order),
  crm_sku       = VALUES(crm_sku);


-- -----------------------------------------------------------------------------
-- 2. Clear the children before rebuilding them.
--
-- This is the replace-all contract: a product's images/sizes/colours/tiers are
-- a complete set, so wiping and re-inserting is the only way a colour you
-- REMOVED actually disappears from the site. It also makes this file re-runnable
-- (product_images has no unique key, so without this a second run would
-- duplicate every photo).
--
-- The slug list is repeated inline rather than held in a @variable. A user
-- variable picks up the CONNECTION's collation (utf8mb4_general_ci by default
-- in phpMyAdmin), while products.slug is utf8mb4_unicode_ci — comparing the two
-- throws "Illegal mix of collations" (#1267). Inline literals take the column's
-- collation and just work.
-- -----------------------------------------------------------------------------
DELETE FROM product_images
 WHERE product_id IN (SELECT id FROM products WHERE slug IN (
   'polyester-round-neck-110-130','polyester-round-neck-110',
   'full-sleeve-round-neck-tshirt','oversized-tshirt','premium-cotton-polo-tshirt'));

DELETE FROM product_sizes
 WHERE product_id IN (SELECT id FROM products WHERE slug IN (
   'polyester-round-neck-110-130','polyester-round-neck-110',
   'full-sleeve-round-neck-tshirt','oversized-tshirt','premium-cotton-polo-tshirt'));

DELETE FROM product_colours
 WHERE product_id IN (SELECT id FROM products WHERE slug IN (
   'polyester-round-neck-110-130','polyester-round-neck-110',
   'full-sleeve-round-neck-tshirt','oversized-tshirt','premium-cotton-polo-tshirt'));

DELETE FROM product_price_tiers
 WHERE product_id IN (SELECT id FROM products WHERE slug IN (
   'polyester-round-neck-110-130','polyester-round-neck-110',
   'full-sleeve-round-neck-tshirt','oversized-tshirt','premium-cotton-polo-tshirt'));


-- -----------------------------------------------------------------------------
-- 3. Images — sort_order 0 is the primary shot. Where a product has a second
--    image the card cross-fades to it on hover, so the alternate angle goes at 1.
-- -----------------------------------------------------------------------------
INSERT INTO product_images (product_id, url, alt, sort_order) VALUES
  ((SELECT id FROM products WHERE slug='polyester-round-neck-110-130'),
   '/products/polyester-round-neck-110-130-1.webp', 'Polyester Round Neck, front', 0),
  ((SELECT id FROM products WHERE slug='polyester-round-neck-110-130'),
   '/products/polyester-round-neck-110-130-2.webp', 'Polyester Round Neck, back', 1),
  ((SELECT id FROM products WHERE slug='polyester-round-neck-110-130'),
   '/products/polyester-round-neck-110-130-3.webp', 'Polyester Round Neck, detail', 2),

  ((SELECT id FROM products WHERE slug='polyester-round-neck-110'),
   '/products/polyester-round-neck-110-1.webp', 'Polyester Round Neck 110 GSM', 0),

  ((SELECT id FROM products WHERE slug='full-sleeve-round-neck-tshirt'),
   '/products/full-sleeve-round-neck-tshirt-1.webp', 'Full-Sleeve Round Neck T-Shirt', 0),

  ((SELECT id FROM products WHERE slug='oversized-tshirt'),
   '/products/oversized-tshirt-1.webp', 'Oversized T-Shirt', 0),

  ((SELECT id FROM products WHERE slug='premium-cotton-polo-tshirt'),
   '/products/premium-cotton-polo-tshirt-1.webp', 'Premium Cotton Polo, front', 0),
  ((SELECT id FROM products WHERE slug='premium-cotton-polo-tshirt'),
   '/products/premium-cotton-polo-tshirt-2.webp', 'Premium Cotton Polo, collar detail', 1);


-- -----------------------------------------------------------------------------
-- 4. Sizes — a deliberate cross join: every listed product × every listed size.
--    Beats writing 42 individual rows, and matching on `label` means a typo
--    inserts nothing rather than inventing a junk size.
--
--    Display order comes from sizes.sort_order, not from insert order.
-- -----------------------------------------------------------------------------

-- Four styles carry the full XS–5XL range.
INSERT INTO product_sizes (product_id, size_id)
SELECT p.id, s.id
FROM products p
JOIN sizes s ON s.label IN ('XS','S','M','L','XL','2XL','3XL','4XL','5XL')
WHERE p.slug IN ('polyester-round-neck-110-130','polyester-round-neck-110',
                 'full-sleeve-round-neck-tshirt','premium-cotton-polo-tshirt');

-- The oversized cut runs S–3XL only.
INSERT INTO product_sizes (product_id, size_id)
SELECT p.id, s.id
FROM products p
JOIN sizes s ON s.label IN ('S','M','L','XL','2XL','3XL')
WHERE p.slug = 'oversized-tshirt';


-- -----------------------------------------------------------------------------
-- 5. Colours — the standard 8-colour apparel palette on all five styles.
--    Swatch order inherits the master palette's sort_order.
-- -----------------------------------------------------------------------------
INSERT INTO product_colours (product_id, colour_id, sort_order)
SELECT p.id, c.id, c.sort_order
FROM products p
JOIN colours c ON c.name IN ('White','Black','Navy','Heather Grey',
                             'Bottle Green','Maroon','Royal Blue','Mustard')
WHERE p.slug IN ('polyester-round-neck-110-130','polyester-round-neck-110',
                 'full-sleeve-round-neck-tshirt','oversized-tshirt',
                 'premium-cotton-polo-tshirt');


-- -----------------------------------------------------------------------------
-- 6. Price tiers — "min_qty units and above cost unit_price each", INR,
--    excluding GST and branding. The deepest tier is the cheapest, and is what
--    the category card's "from Rs.X" is computed from.
-- -----------------------------------------------------------------------------
INSERT INTO product_price_tiers (product_id, min_qty, unit_price) VALUES
  ((SELECT id FROM products WHERE slug='polyester-round-neck-110-130'),   50,  79.00),
  ((SELECT id FROM products WHERE slug='polyester-round-neck-110-130'),  250,  64.00),
  ((SELECT id FROM products WHERE slug='polyester-round-neck-110-130'), 1000,  56.00),
  ((SELECT id FROM products WHERE slug='polyester-round-neck-110-130'), 5000,  49.00),

  ((SELECT id FROM products WHERE slug='polyester-round-neck-110'),       50,  72.00),
  ((SELECT id FROM products WHERE slug='polyester-round-neck-110'),      250,  59.00),
  ((SELECT id FROM products WHERE slug='polyester-round-neck-110'),     1000,  52.00),
  ((SELECT id FROM products WHERE slug='polyester-round-neck-110'),     5000,  45.00),

  ((SELECT id FROM products WHERE slug='full-sleeve-round-neck-tshirt'),  50, 169.00),
  ((SELECT id FROM products WHERE slug='full-sleeve-round-neck-tshirt'), 250, 142.00),
  ((SELECT id FROM products WHERE slug='full-sleeve-round-neck-tshirt'),1000, 124.00),

  ((SELECT id FROM products WHERE slug='oversized-tshirt'),               50, 219.00),
  ((SELECT id FROM products WHERE slug='oversized-tshirt'),              250, 189.00),
  ((SELECT id FROM products WHERE slug='oversized-tshirt'),             1000, 164.00),

  ((SELECT id FROM products WHERE slug='premium-cotton-polo-tshirt'),     50, 249.00),
  ((SELECT id FROM products WHERE slug='premium-cotton-polo-tshirt'),    250, 214.00),
  ((SELECT id FROM products WHERE slug='premium-cotton-polo-tshirt'),   1000, 186.00);


-- -----------------------------------------------------------------------------
-- Verify — this is exactly the payload the product grid renders.
-- -----------------------------------------------------------------------------
SELECT slug, name, gsm, status, badge, sizes, colours, tiers, images
FROM v_products
WHERE collection = 'corporate-t-shirts'
ORDER BY sort_order;
