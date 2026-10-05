-- =============================================================================
-- BOSS BRAND — catalogue schema
-- Backs the "Eight departments. One purchase order." section and everything
-- downstream of it (/collections, /collections/[slug], /products).
--
-- Target: MariaDB 10.4 (the engine XAMPP ships as "MySQL").
--   Written against 10.4 specifically, which is why you will NOT see
--   JSON_ARRAYAGG (10.5+), `INSERT ... AS new` alias syntax (MySQL 8.0.19+),
--   or the utf8mb4_0900 collations (MySQL 8 only) anywhere below.
--
-- Import: phpMyAdmin → Import → choose this file. It creates the database, so
--         you do not need to select one first.
--
-- The column set is a 1:1 mirror of the TypeScript contract in
-- frontend/src/types/index.ts. Field-by-field mapping is at the bottom.
-- =============================================================================

CREATE DATABASE IF NOT EXISTS boss_brand
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE boss_brand;

SET NAMES utf8mb4;


-- -----------------------------------------------------------------------------
-- 1. collections — the eight departments
--
-- Fixed, small, and editorially owned: the carousel renders these in
-- `sort_order` and the artwork already has the collection name typeset into
-- it, so `image_url` and `name` must agree.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS collections (
  id                 INT UNSIGNED    NOT NULL AUTO_INCREMENT,

  -- URL segment: /collections/{slug}. Never change this after launch — it is
  -- the public URL and the CRM's natural key for upserts.
  slug               VARCHAR(120)    NOT NULL,
  name               VARCHAR(160)    NOT NULL,

  -- One-liner on the card. Kept short deliberately: it renders at 13px on a
  -- three-line clamp, so >90 chars will visibly truncate.
  tagline            VARCHAR(255)    NOT NULL,

  -- 3:2 banner. Aspect ratio matters — the UI does not crop, so a
  -- non-3:2 upload will letterbox.
  image_url          VARCHAR(512)        NULL,

  -- Vector silhouette used when image_url is NULL. Must be one of the shapes
  -- drawn in components/product/garment.tsx.
  garment            ENUM(
                       'round-neck','full-sleeve','oversized','polo',
                       'hoodie','sweatshirt','jacket','formal-shirt',
                       'cap','tote','mug','bottle','kit-box'
                     )               NOT NULL,

  moq                INT UNSIGNED    NOT NULL DEFAULT 50,

  -- Both of these are DERIVED from products by default (see v_collections
  -- below). These columns exist only as manual overrides for when marketing
  -- wants to advertise a number the live catalogue does not yet back —
  -- e.g. "96 SKUs" while only 12 are loaded. Leave NULL to use the real count.
  starting_price_override DECIMAL(10,2) UNSIGNED NULL,
  sku_count_override      INT UNSIGNED           NULL,

  sort_order         SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_active          TINYINT(1)      NOT NULL DEFAULT 1,

  seo_title          VARCHAR(200)        NULL,
  seo_description    VARCHAR(400)        NULL,

  -- Primary key in your CRM. Makes sync idempotent: upsert on this, not on id.
  crm_id             VARCHAR(64)         NULL,

  created_at         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                     ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  UNIQUE KEY uq_collections_slug   (slug),
  UNIQUE KEY uq_collections_crm_id (crm_id),
  KEY idx_collections_listing      (is_active, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------------------------
-- 2. products
--
-- A product is a style, not a stockable unit. Size × colour combinations live
-- in product_variants; per-unit pricing lives in product_price_tiers.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS products (
  id                 INT UNSIGNED    NOT NULL AUTO_INCREMENT,

  slug               VARCHAR(160)    NOT NULL,
  name               VARCHAR(200)    NOT NULL,
  collection_id      INT UNSIGNED    NOT NULL,

  garment            ENUM(
                       'round-neck','full-sleeve','oversized','polo',
                       'hoodie','sweatshirt','jacket','formal-shirt',
                       'cap','tote','mug','bottle','kit-box'
                     )               NOT NULL,

  -- e.g. "100% Combed Cotton", "Poly-Cotton 60:40". Free text — it is shown
  -- verbatim on the spec line.
  fabric             VARCHAR(160)    NOT NULL,

  -- Fabric weight as copy, e.g. "180 GSM" or "180-200 GSM". NULL for
  -- non-textile items (mugs, bottles, kit boxes).
  gsm                VARCHAR(40)         NULL,

  -- Longer marketing copy for the product detail page. The card does not use it.
  description        TEXT                NULL,

  moq                INT UNSIGNED    NOT NULL DEFAULT 50,

  status             ENUM('in-stock','low','made-to-order')
                                     NOT NULL DEFAULT 'in-stock',

  -- Corner badge. NULL = no badge. Strings must match exactly; the UI
  -- switches on them.
  badge              ENUM('Best seller','New','Sold out') NULL,

  sort_order         SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_active          TINYINT(1)      NOT NULL DEFAULT 1,

  seo_title          VARCHAR(200)        NULL,
  seo_description    VARCHAR(400)        NULL,

  -- CRM linkage. crm_sku is your internal style code; keep it indexed so
  -- support can look a product up by the code the buyer quotes on the phone.
  crm_id             VARCHAR(64)         NULL,
  crm_sku            VARCHAR(64)         NULL,

  created_at         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                     ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  UNIQUE KEY uq_products_slug   (slug),
  UNIQUE KEY uq_products_crm_id (crm_id),
  KEY idx_products_collection   (collection_id, is_active, sort_order),
  KEY idx_products_crm_sku      (crm_sku),
  FULLTEXT KEY ft_products_search (name, fabric, description),

  CONSTRAINT fk_products_collection
    FOREIGN KEY (collection_id) REFERENCES collections (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------------------------
-- 3. product_images
--
-- Ordered. The first row (sort_order ASC) is primary; if a second exists the
-- card cross-fades to it on hover, so upload the alternate angle second.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_images (
  id                 INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  product_id         INT UNSIGNED    NOT NULL,
  url                VARCHAR(512)    NOT NULL,
  alt                VARCHAR(255)        NULL,
  sort_order         SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  created_at         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  KEY idx_product_images_product (product_id, sort_order),
  CONSTRAINT fk_product_images_product
    FOREIGN KEY (product_id) REFERENCES products (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------------------------
-- 4. colours — shared master palette
--
-- Deliberately a master table rather than a per-product string: the same
-- eight apparel colours repeat across ~70 SKUs, and a swatch hex typo is
-- otherwise invisible until it renders. Fix it once here.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS colours (
  id                 SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name               VARCHAR(60)     NOT NULL,
  -- Body fill used as the SVG/swatch colour. Store WITH the leading '#'.
  hex                CHAR(7)         NOT NULL,
  sort_order         SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  is_active          TINYINT(1)      NOT NULL DEFAULT 1,

  PRIMARY KEY (id),
  UNIQUE KEY uq_colours_name (name),
  -- MariaDB 10.2+ actually enforces this, unlike MySQL 5.x which parsed and
  -- ignored it. A bad hex is rejected at insert, not discovered in the browser.
  CONSTRAINT ck_colours_hex CHECK (hex REGEXP '^#[0-9a-fA-F]{6}$')
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS product_colours (
  product_id         INT UNSIGNED    NOT NULL,
  colour_id          SMALLINT UNSIGNED NOT NULL,
  sort_order         SMALLINT UNSIGNED NOT NULL DEFAULT 0,

  PRIMARY KEY (product_id, colour_id),
  KEY idx_product_colours_order  (product_id, sort_order),
  KEY idx_product_colours_colour (colour_id),
  CONSTRAINT fk_product_colours_product
    FOREIGN KEY (product_id) REFERENCES products (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_product_colours_colour
    FOREIGN KEY (colour_id) REFERENCES colours (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------------------------
-- 5. sizes — shared master
--
-- sort_order is what keeps "2XL" after "XL" instead of alphabetical nonsense.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS sizes (
  id                 SMALLINT UNSIGNED NOT NULL AUTO_INCREMENT,
  -- Exactly as displayed: "XS", "2XL", "One size".
  label              VARCHAR(20)     NOT NULL,
  sort_order         SMALLINT UNSIGNED NOT NULL DEFAULT 0,

  PRIMARY KEY (id),
  UNIQUE KEY uq_sizes_label (label)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS product_sizes (
  product_id         INT UNSIGNED    NOT NULL,
  size_id            SMALLINT UNSIGNED NOT NULL,

  PRIMARY KEY (product_id, size_id),
  KEY idx_product_sizes_size (size_id),
  CONSTRAINT fk_product_sizes_product
    FOREIGN KEY (product_id) REFERENCES products (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_product_sizes_size
    FOREIGN KEY (size_id) REFERENCES sizes (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------------------------
-- 6. product_price_tiers — volume breaks
--
-- "min_qty units and above cost unit_price each." Read back ordered by
-- min_qty ASC; the deepest tier is therefore the cheapest and is what the
-- "from Rs.X" figure on the collection card comes from.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_price_tiers (
  id                 INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  product_id         INT UNSIGNED    NOT NULL,
  min_qty            INT UNSIGNED    NOT NULL,
  -- Per-unit price in INR, exclusive of GST and branding.
  unit_price         DECIMAL(10,2) UNSIGNED NOT NULL,

  PRIMARY KEY (id),
  -- One price per break point. Stops the CRM double-writing a tier on resync.
  UNIQUE KEY uq_price_tier (product_id, min_qty),
  CONSTRAINT fk_price_tiers_product
    FOREIGN KEY (product_id) REFERENCES products (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT ck_price_tier_min_qty CHECK (min_qty >= 1)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------------------------
-- 7. product_variants — OPTIONAL, stock-level rows
--
-- Only needed once you want live stock ("48 units at Bengaluru"). The
-- collection carousel and the product cards work fine without this table.
-- One row per sellable size × colour, which is what a warehouse actually counts.
--
-- Caveat: uq_variant_combo does not constrain rows where size_id or colour_id
-- is NULL, because MariaDB treats NULLs as distinct in a unique index. For
-- one-size unbranded goods, point at the 'One size' row rather than NULL.
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS product_variants (
  id                 INT UNSIGNED    NOT NULL AUTO_INCREMENT,
  product_id         INT UNSIGNED    NOT NULL,
  size_id            SMALLINT UNSIGNED   NULL,
  colour_id          SMALLINT UNSIGNED   NULL,

  -- Barcode / warehouse SKU. This is the code printed on the carton label.
  sku                VARCHAR(64)     NOT NULL,
  stock_units        INT UNSIGNED    NOT NULL DEFAULT 0,
  -- Fulfilment hub, e.g. "Bengaluru", "Tiruppur".
  hub                VARCHAR(80)         NULL,

  status             ENUM('in-stock','low','made-to-order')
                                     NOT NULL DEFAULT 'in-stock',

  crm_id             VARCHAR(64)         NULL,
  updated_at         TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP
                                     ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  UNIQUE KEY uq_variants_sku  (sku),
  UNIQUE KEY uq_variant_combo (product_id, size_id, colour_id),
  KEY idx_variants_size       (size_id),
  KEY idx_variants_colour     (colour_id),
  CONSTRAINT fk_variants_product
    FOREIGN KEY (product_id) REFERENCES products (id)
    ON UPDATE CASCADE ON DELETE CASCADE,
  CONSTRAINT fk_variants_size
    FOREIGN KEY (size_id) REFERENCES sizes (id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_variants_colour
    FOREIGN KEY (colour_id) REFERENCES colours (id)
    ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- =============================================================================
-- Views — what the site reads
--
-- The site should SELECT from these, not from the base tables. sku_count and
-- starting_price are computed here so nobody has to remember to recalculate a
-- denormalised counter when the CRM adds a product.
--
-- Both views use correlated subqueries in the SELECT list rather than derived
-- tables in FROM — the form MariaDB 10.4 permits inside a view definition.
-- =============================================================================

CREATE OR REPLACE VIEW v_collections AS
SELECT
  c.id,
  c.slug,
  c.name,
  c.image_url AS image,
  c.tagline,
  c.garment,
  c.moq,
  -- Override wins; otherwise the real cheapest tier across the collection.
  COALESCE(
    c.starting_price_override,
    (SELECT MIN(t.unit_price)
       FROM product_price_tiers t
       JOIN products p ON p.id = t.product_id
      WHERE p.collection_id = c.id AND p.is_active = 1)
  ) AS starting_price,
  COALESCE(
    c.sku_count_override,
    (SELECT COUNT(*)
       FROM products p
      WHERE p.collection_id = c.id AND p.is_active = 1)
  ) AS sku_count,
  c.sort_order,
  c.is_active
FROM collections c;


-- One row per product with its children pre-serialised as JSON text, so the
-- API can hand a card straight to the frontend without N+1 queries.
--
-- MariaDB 10.4 has no JSON_ARRAYAGG, so the arrays are assembled with
-- GROUP_CONCAT over JSON_QUOTE/JSON_OBJECT. The result is valid JSON — parse
-- it in the app layer (json.loads / JSON.parse). If you ever move to
-- MariaDB 10.5+, these four subqueries collapse to JSON_ARRAYAGG calls.
CREATE OR REPLACE VIEW v_products AS
SELECT
  p.id,
  p.slug,
  p.name,
  c.slug AS collection,
  p.garment,
  p.fabric,
  p.gsm,
  p.moq,
  p.status,
  p.badge,
  p.sort_order,
  p.is_active,

  (SELECT CONCAT('[', COALESCE(GROUP_CONCAT(
            JSON_QUOTE(i.url) ORDER BY i.sort_order, i.id SEPARATOR ','), ''), ']')
     FROM product_images i
    WHERE i.product_id = p.id) AS images,

  (SELECT CONCAT('[', COALESCE(GROUP_CONCAT(
            JSON_QUOTE(sz.label) ORDER BY sz.sort_order SEPARATOR ','), ''), ']')
     FROM product_sizes ps
     JOIN sizes sz ON sz.id = ps.size_id
    WHERE ps.product_id = p.id) AS sizes,

  (SELECT CONCAT('[', COALESCE(GROUP_CONCAT(
            JSON_OBJECT('name', co.name, 'hex', co.hex)
            ORDER BY pc.sort_order, co.sort_order SEPARATOR ','), ''), ']')
     FROM product_colours pc
     JOIN colours co ON co.id = pc.colour_id
    WHERE pc.product_id = p.id) AS colours,

  (SELECT CONCAT('[', COALESCE(GROUP_CONCAT(
            JSON_OBJECT('minQty', t.min_qty, 'price', t.unit_price)
            ORDER BY t.min_qty SEPARATOR ','), ''), ']')
     FROM product_price_tiers t
    WHERE t.product_id = p.id) AS tiers

FROM products p
JOIN collections c ON c.id = p.collection_id;


-- =============================================================================
-- Mapping — TypeScript (frontend/src/types/index.ts) → SQL
--
--   Collection.slug           → collections.slug
--   Collection.name           → collections.name
--   Collection.image          → collections.image_url
--   Collection.tagline        → collections.tagline
--   Collection.startingPrice  → v_collections.starting_price   (derived)
--   Collection.moq            → collections.moq
--   Collection.skuCount       → v_collections.sku_count        (derived)
--   Collection.garment        → collections.garment
--
--   Product.slug              → products.slug
--   Product.name              → products.name
--   Product.collection        → collections.slug via products.collection_id
--   Product.garment           → products.garment
--   Product.fabric            → products.fabric
--   Product.gsm               → products.gsm            (NULL for non-textile)
--   Product.images[]          → product_images.url      ordered by sort_order
--   Product.sizes[]           → sizes.label             via product_sizes
--   Product.colours[]         → colours.name/.hex       via product_colours
--   Product.tiers[]           → product_price_tiers.min_qty / .unit_price
--   Product.moq               → products.moq
--   Product.status            → products.status
--   Product.badge             → products.badge
--
--   StockRow.sku/units/hub    → product_variants.sku / .stock_units / .hub
-- =============================================================================
