-- =============================================================================
-- BOSS BRAND — upsert_product() stored procedure
--
-- Replaces the old bind-parameter template, which could only be run from code
-- and threw #1064 in phpMyAdmin. This runs anywhere: paste it into the
-- phpMyAdmin SQL tab once to create the procedure, then CALL it — by hand, or
-- from your CRM with one statement instead of nine.
--
-- ⚠️ DOES NOT RUN ON THIS XAMPP INSTALL YET. It fails with
--      #1558 Column count of mysql.proc is wrong. Expected 21, found 20.
--    That is not a fault in this SQL — the XAMPP system tables were created by
--    MariaDB 10.1.8 while the server is 10.4.28, which blocks stored procedures
--    on EVERY database. Until someone runs mysql_upgrade, use
--    crm_upsert_one_product.sql instead: same logic, no procedure required.
--
--    To enable this file later:
--      /Applications/XAMPP/xamppfiles/bin/mysql_upgrade -u root
--    then re-run this file. Nothing here needs changing.
--
-- Target: MariaDB 10.4 (XAMPP). Prerequisites: schema.sql, insert_collections.sql.
--
-- Why a procedure rather than loose statements: pushing a product touches five
-- tables and must be all-or-nothing. A product that commits with images but no
-- price tiers renders a live card with no "from Rs.X" on it. The transaction
-- lives in here so no caller can forget it.
-- =============================================================================

USE boss_brand;

DROP PROCEDURE IF EXISTS upsert_product;

DELIMITER $$

CREATE PROCEDURE upsert_product(
  -- Identity. p_crm_id is your CRM's primary key and is what makes this
  -- idempotent: re-pushing the same product updates it instead of duplicating.
  IN p_crm_id          VARCHAR(64)  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  IN p_slug            VARCHAR(160) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  IN p_name            VARCHAR(200) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  IN p_collection_slug VARCHAR(120) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,

  -- Spec
  IN p_garment         VARCHAR(30)  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  IN p_fabric          VARCHAR(160) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  IN p_gsm             VARCHAR(40)  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  IN p_description     TEXT         CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  IN p_moq             INT,
  IN p_status          VARCHAR(20)  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  IN p_badge           VARCHAR(20)  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  IN p_sort_order      SMALLINT,
  IN p_crm_sku         VARCHAR(64)  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,

  -- Child lists, comma-separated. Pass '' or NULL to leave a list empty.
  --   p_images  '/products/a.webp,/products/b.webp'   first = primary
  --   p_sizes   'S,M,L,XL'                            must match sizes.label
  --   p_colours 'White,Black,Navy'                    must match colours.name
  --   p_tiers   '50:79.00,250:64.00,1000:56.00'       minQty:unitPrice
  IN p_images          TEXT         CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  IN p_sizes           TEXT         CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  IN p_colours         TEXT         CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci,
  IN p_tiers           TEXT         CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci
)
-- Every parameter above is pinned to utf8mb4_unicode_ci on purpose. Without it
-- they inherit the CONNECTION's collation (utf8mb4_general_ci in phpMyAdmin),
-- and every comparison against a column throws #1267 "Illegal mix of collations".
BEGIN
  DECLARE v_cid  INT UNSIGNED;
  DECLARE v_pid  INT UNSIGNED;
  DECLARE v_rest TEXT;
  DECLARE v_item VARCHAR(512);
  DECLARE v_i    SMALLINT DEFAULT 0;

  -- Roll back rather than leaving a half-written product behind, and re-raise
  -- so the caller actually hears about it instead of getting a silent no-op.
  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  -- Fail loudly on a bad category. Without this the old INSERT ... SELECT
  -- simply matched zero rows and inserted nothing, which looks like success.
  SELECT id INTO v_cid FROM collections WHERE slug = p_collection_slug;
  IF v_cid IS NULL THEN
    SIGNAL SQLSTATE '45000'
      SET MESSAGE_TEXT = 'upsert_product: unknown collection slug';
  END IF;

  START TRANSACTION;

  -- 1. The product row.
  INSERT INTO products
    (slug, name, collection_id, garment, fabric, gsm, description,
     moq, status, badge, sort_order, crm_id, crm_sku)
  VALUES
    (p_slug, p_name, v_cid, p_garment, p_fabric, NULLIF(p_gsm,''), NULLIF(p_description,''),
     p_moq, p_status, NULLIF(p_badge,''), p_sort_order, p_crm_id, p_crm_sku)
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

  -- Look up by slug, not LAST_INSERT_ID(): on the UPDATE branch that returns
  -- the previous statement's id, which would attach children to the wrong row.
  SELECT id INTO v_pid FROM products WHERE slug = p_slug;

  -- 2. Replace-all on the children. A product's images/sizes/colours/tiers are
  --    a complete set in the CRM, so mirroring it exactly is the only way a
  --    colour you REMOVED actually disappears from the site.
  DELETE FROM product_images      WHERE product_id = v_pid;
  DELETE FROM product_sizes       WHERE product_id = v_pid;
  DELETE FROM product_colours     WHERE product_id = v_pid;
  DELETE FROM product_price_tiers WHERE product_id = v_pid;

  -- 3a. Sizes and colours resolve against the master tables by name, so a typo
  --     inserts nothing rather than inventing a junk size. FIND_IN_SET does the
  --     whole split in one statement.
  IF p_sizes IS NOT NULL AND p_sizes <> '' THEN
    INSERT INTO product_sizes (product_id, size_id)
    SELECT v_pid, s.id FROM sizes s WHERE FIND_IN_SET(s.label, p_sizes);
  END IF;

  IF p_colours IS NOT NULL AND p_colours <> '' THEN
    INSERT INTO product_colours (product_id, colour_id, sort_order)
    SELECT v_pid, c.id, c.sort_order FROM colours c WHERE FIND_IN_SET(c.name, p_colours);
  END IF;

  -- 3b. Images are ORDER-SENSITIVE — first is primary, second is the hover
  --     cross-fade — so they get a real loop rather than FIND_IN_SET, which
  --     would not preserve position.
  IF p_images IS NOT NULL AND p_images <> '' THEN
    SET v_rest = p_images;
    SET v_i = 0;
    WHILE v_rest IS NOT NULL AND v_rest <> '' DO
      SET v_item = TRIM(SUBSTRING_INDEX(v_rest, ',', 1));
      IF v_item <> '' THEN
        INSERT INTO product_images (product_id, url, sort_order)
        VALUES (v_pid, v_item, v_i);
        SET v_i = v_i + 1;
      END IF;
      SET v_rest = IF(LOCATE(',', v_rest) > 0,
                      SUBSTRING(v_rest, LOCATE(',', v_rest) + 1), NULL);
    END WHILE;
  END IF;

  -- 3c. Tiers arrive as minQty:unitPrice pairs.
  IF p_tiers IS NOT NULL AND p_tiers <> '' THEN
    SET v_rest = p_tiers;
    WHILE v_rest IS NOT NULL AND v_rest <> '' DO
      SET v_item = TRIM(SUBSTRING_INDEX(v_rest, ',', 1));
      IF v_item <> '' THEN
        INSERT INTO product_price_tiers (product_id, min_qty, unit_price)
        VALUES (v_pid,
                CAST(SUBSTRING_INDEX(v_item, ':', 1)  AS UNSIGNED),
                CAST(SUBSTRING_INDEX(v_item, ':', -1) AS DECIMAL(10,2)));
      END IF;
      SET v_rest = IF(LOCATE(',', v_rest) > 0,
                      SUBSTRING(v_rest, LOCATE(',', v_rest) + 1), NULL);
    END WHILE;
  END IF;

  COMMIT;

  -- Hand the caller the id it just wrote, so the CRM can store the mapping.
  SELECT v_pid AS product_id, p_slug AS slug;
END$$

DELIMITER ;


-- =============================================================================
-- Usage — this is the whole CRM integration: one CALL per product.
-- Runnable as-is in phpMyAdmin.
-- =============================================================================

CALL upsert_product(
  'CRM-1001',                                  -- crm_id
  'premium-cotton-polo-tshirt',                -- slug
  'Premium Cotton Polo T-Shirt',               -- name
  'corporate-t-shirts',                        -- collection slug
  'polo',                                      -- garment
  'Cotton pique, ribbed collar and cuffs',     -- fabric
  '220 GSM',                                   -- gsm ('' for non-textile)
  'Ribbed collar and cuffs, colour-fast to 40 wash cycles.',
  50,                                          -- moq
  'in-stock',                                  -- status
  'Best seller',                               -- badge ('' for none)
  5,                                           -- sort_order
  'BB-TS-005',                                 -- crm_sku
  '/products/premium-cotton-polo-tshirt-1.webp,/products/premium-cotton-polo-tshirt-2.webp',
  'XS,S,M,L,XL,2XL,3XL,4XL,5XL',
  'White,Black,Navy,Heather Grey,Bottle Green,Maroon,Royal Blue,Mustard',
  '50:249.00,250:214.00,1000:186.00'
);

-- Read it back in the shape the product grid renders.
SELECT slug, name, gsm, badge, sizes, colours, tiers, images
FROM v_products
WHERE slug = 'premium-cotton-polo-tshirt';
