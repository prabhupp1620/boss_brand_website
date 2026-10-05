-- =============================================================================
-- BOSS BRAND — upsert ONE product (RUNNABLE, no stored procedure needed)
--
-- Copy this block, swap the values in section 0, run. That is the whole
-- workflow for adding a product by hand.
--
-- Target: MariaDB 10.4 (XAMPP). Prerequisites: schema.sql, insert_collections.sql.
--
-- Use this file if `CALL upsert_product(...)` fails with
--   #1558 Column count of mysql.proc is wrong
-- which means the XAMPP system tables predate the server and mysql_upgrade has
-- not been run. This file uses no procedures, so it works regardless.
--
-- Safe to re-run: the product upserts on slug, children are rebuilt.
-- =============================================================================

USE boss_brand;

-- -----------------------------------------------------------------------------
-- 0. THE ONLY PART YOU EDIT.
--
-- These are session variables, so they survive across the statements below.
-- Note the explicit COLLATE on every string: a bare user variable inherits the
-- CONNECTION collation (utf8mb4_general_ci in phpMyAdmin), and comparing that
-- against a utf8mb4_unicode_ci column throws #1267 "Illegal mix of collations".
-- -----------------------------------------------------------------------------
SET @crm_id      = 'CRM-1006'                                    COLLATE utf8mb4_unicode_ci;
SET @slug        = 'cotton-round-neck-180'                       COLLATE utf8mb4_unicode_ci;
SET @name        = 'Cotton Round Neck 180 GSM'                   COLLATE utf8mb4_unicode_ci;
SET @collection  = 'corporate-t-shirts'                          COLLATE utf8mb4_unicode_ci;
SET @garment     = 'round-neck'                                  COLLATE utf8mb4_unicode_ci;
SET @fabric      = '100% combed cotton, bio-washed'              COLLATE utf8mb4_unicode_ci;
SET @gsm         = '180 GSM'                                     COLLATE utf8mb4_unicode_ci;
SET @description = NULL;
SET @moq         = 50;
SET @status      = 'in-stock'                                    COLLATE utf8mb4_unicode_ci;
SET @badge       = NULL;   -- 'Best seller' | 'New' | 'Sold out' | NULL
SET @sort_order  = 6;
SET @crm_sku     = 'BB-TS-006'                                   COLLATE utf8mb4_unicode_ci;

-- Child lists. Sizes and colours must match the master tables exactly.
SET @images  = ''                                                COLLATE utf8mb4_unicode_ci;
SET @sizes   = 'XS,S,M,L,XL,2XL,3XL,4XL,5XL'                     COLLATE utf8mb4_unicode_ci;
SET @colours = 'White,Black,Navy,Heather Grey,Bottle Green,Maroon,Royal Blue,Mustard'
                                                                 COLLATE utf8mb4_unicode_ci;


-- -----------------------------------------------------------------------------
-- 1. Guard: fail loudly on an unknown category.
--
-- Without this, an INSERT that resolves the collection by slug would simply
-- match zero rows and write nothing — which reads as success in phpMyAdmin.
-- -----------------------------------------------------------------------------
SET @cid = (SELECT id FROM collections WHERE slug = @collection);

SELECT IF(@cid IS NULL,
          CONCAT('STOP - unknown collection slug: ', @collection),
          CONCAT('OK - collection id ', @cid)) AS precheck;


START TRANSACTION;

-- -----------------------------------------------------------------------------
-- 2. The product row.
-- -----------------------------------------------------------------------------
INSERT INTO products
  (slug, name, collection_id, garment, fabric, gsm, description,
   moq, status, badge, sort_order, crm_id, crm_sku)
VALUES
  (@slug, @name, @cid, @garment, @fabric, @gsm, @description,
   @moq, @status, @badge, @sort_order, @crm_id, @crm_sku)
ON DUPLICATE KEY UPDATE
  slug          = VALUES(slug),
  name          = VALUES(name),
  collection_id = VALUES(collection_id),
  garment       = VALUES(garment),
  fabric        = VALUES(fabric),
  gsm           = VALUES(gsm),
  description   = VALUES(description),
  moq           = VALUES(moq),
  status        = VALUES(status),
  badge         = VALUES(badge),
  sort_order    = VALUES(sort_order),
  crm_sku       = VALUES(crm_sku);

-- Look up by slug, not LAST_INSERT_ID(): on the UPDATE branch that returns the
-- PREVIOUS statement's id, which would attach the children to the wrong row.
SET @pid = (SELECT id FROM products WHERE slug = @slug);


-- -----------------------------------------------------------------------------
-- 3. Replace-all on the children. Deleting first is the only way a colour you
--    REMOVED actually disappears from the site, and it keeps this file
--    re-runnable (product_images has no unique key, so a second run would
--    otherwise duplicate every photo).
-- -----------------------------------------------------------------------------
DELETE FROM product_images      WHERE product_id = @pid;
DELETE FROM product_sizes       WHERE product_id = @pid;
DELETE FROM product_colours     WHERE product_id = @pid;
DELETE FROM product_price_tiers WHERE product_id = @pid;

-- Sizes and colours: FIND_IN_SET splits the list and joins it to the master
-- table in one statement. Matching on the name means a typo inserts nothing
-- rather than inventing a junk size.
INSERT INTO product_sizes (product_id, size_id)
SELECT @pid, s.id FROM sizes s WHERE FIND_IN_SET(s.label, @sizes);

INSERT INTO product_colours (product_id, colour_id, sort_order)
SELECT @pid, c.id, c.sort_order FROM colours c WHERE FIND_IN_SET(c.name, @colours);

-- Images are order-sensitive (first = primary, second = hover cross-fade), so
-- they are listed explicitly rather than split from a string. Add one row per
-- photo, sort_order 0, 1, 2 ... Delete these two lines if the product has none.
INSERT INTO product_images (product_id, url, alt, sort_order)
SELECT @pid, '/products/cotton-round-neck-180-1.webp', @name, 0
WHERE '' <> '';   -- no photography for this SKU yet; drops to zero rows

-- Price tiers: "min_qty units and above cost unit_price each", INR ex-GST.
INSERT INTO product_price_tiers (product_id, min_qty, unit_price) VALUES
  (@pid,   50, 139.00),
  (@pid,  250, 119.00),
  (@pid, 1000, 104.00),
  (@pid, 5000,  94.00);

COMMIT;


-- -----------------------------------------------------------------------------
-- 4. Verify — the exact payload the product grid renders.
-- -----------------------------------------------------------------------------
SELECT slug, name, gsm, status, badge, sizes, colours, tiers, images
FROM v_products
WHERE slug = @slug;
