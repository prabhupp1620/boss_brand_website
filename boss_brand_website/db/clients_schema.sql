-- =============================================================================
-- BOSS BRAND — happy clients (homepage logo strip)
--
-- Target: MariaDB 10.4 (XAMPP). Import after schema.sql.
--
-- Backs the continuously-scrolling client strip on the homepage.
-- Frontend: frontend/src/components/home/client-marquee.tsx
--           frontend/src/data/clients.ts   (expects GET /clients)
--
-- ⚠️ READ THIS BEFORE ADDING ROWS — SPEC §47.
-- A strip here previously listed Amazon, Samsung, Wipro, Infosys, Flipkart,
-- Zomato, Tata Digital, Swiggy, Reliance and HDFC Bank as customers. None of
-- them were. Publishing a logo you do not have permission to use is a legal
-- exposure, not just a content mistake, so `permission_granted` below defaults
-- to 0 and the public view refuses to serve a row until it is set. Add the
-- client when you win them; flip the flag when they say yes in writing.
-- =============================================================================

USE boss_brand;

SET NAMES utf8mb4;


-- -----------------------------------------------------------------------------
-- clients
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS clients (
  id            INT UNSIGNED   NOT NULL AUTO_INCREMENT,

  -- Stable public key. The frontend uses it as the React list key, so it must
  -- not change when the display name is edited — hence a slug rather than the
  -- name itself.
  slug          VARCHAR(80)    NOT NULL,

  -- As it should appear on the strip. Where no logo file exists the site
  -- renders this as a typographic wordmark, so it must be presentable on its
  -- own — "Zenith Retail", not "zenith_retail_pvt_ltd".
  name          VARCHAR(160)   NOT NULL,

  -- Path relative to the uploads root, e.g. 'clients/zenith.svg'. The API
  -- composes the absolute URL, exactly as it does for collection images —
  -- storing a full URL here would break the moment the host changes.
  -- NULL is normal and expected: names are signed off long before artwork
  -- arrives, and the site falls back to the wordmark.
  logo_path     VARCHAR(512)       NULL,

  -- Optional caption under the name ("Logistics", "Hospitality"). Shown only
  -- on the wordmark fallback, where there is room for it.
  sector        VARCHAR(80)        NULL,

  -- ⚠️ The gate. 0 = do not publish. A row is invisible to the site until
  -- this is 1, whatever else is set.
  permission_granted TINYINT(1) NOT NULL DEFAULT 0,
  -- Who confirmed it and when — so "can we show this logo?" has an answer a
  -- year from now without asking the client again.
  permission_note    VARCHAR(255)  NULL,
  permission_date    DATE          NULL,

  -- Soft hide, separate from permission: a client may be permitted but paused
  -- (contract ended, rebrand in progress) without losing the consent record.
  is_active     TINYINT(1)     NOT NULL DEFAULT 1,

  -- Strip order. Ties break on name so the sequence is stable rather than
  -- whatever order the rows happen to come back in.
  sort_order    SMALLINT UNSIGNED NOT NULL DEFAULT 0,

  created_at    TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP
                               ON UPDATE CURRENT_TIMESTAMP,

  PRIMARY KEY (id),
  UNIQUE KEY uq_clients_slug (slug),
  -- The public feed's exact filter and order, so it is one index read.
  KEY idx_clients_public (permission_granted, is_active, sort_order)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


-- -----------------------------------------------------------------------------
-- v_public_clients — what GET /clients should serve
--
-- Both gates applied here rather than in application code, so a missed WHERE
-- clause in a new endpoint cannot leak an unapproved logo.
-- -----------------------------------------------------------------------------
CREATE OR REPLACE VIEW v_public_clients AS
SELECT
  c.slug        AS id,
  c.name,
  c.logo_path,
  c.sector,
  c.sort_order
FROM clients c
WHERE c.permission_granted = 1
  AND c.is_active = 1
ORDER BY c.sort_order, c.name;


-- =============================================================================
-- API contract — GET /clients
--
-- The frontend's `Client` interface (frontend/src/data/clients.ts):
--
--   {
--     "success": true,
--     "message": "Success",
--     "data": [
--       {
--         "id":     "zenith-retail",                    <- clients.slug
--         "name":   "Zenith Retail",                    <- clients.name
--         "logo":   "http://127.0.0.1:8000/uploads/clients/zenith.svg",
--                                                       <- absolute URL built
--                                                          from logo_path,
--                                                          or null
--         "sector": "Retail"                            <- clients.sector, or null
--       }
--     ]
--   }
--
-- Notes for whoever builds the endpoint:
--   · Serve from v_public_clients. Do not query `clients` directly.
--   · `logo` must be ABSOLUTE and its host listed in next.config.ts
--     `images.remotePatterns`, or next/image refuses it at render time and it
--     shows as a broken image with no build error.
--   · An empty array is a valid, expected response — the section renders
--     nothing rather than an empty band. A 404 is also handled (treated as
--     empty), so the site is safe to deploy before this endpoint exists.
--   · Optional: add `clients_are_placeholder` to site_settings and expose it
--     as `clientsArePlaceholder`. While true the strip shows a visible
--     "Placeholder — awaiting client sign-off" notice. The frontend already
--     reads it and treats a missing value as false.
--
-- CRM page fields: name, slug, sector, logo upload, sort order, active,
-- and the three permission fields. Permission should be a deliberate step in
-- the UI — a checkbox plus who/when — not a default-on toggle.
-- =============================================================================


-- -----------------------------------------------------------------------------
-- Deliberately NO seed rows.
--
-- Every other seed file here ships sample data; this one must not. Inventing
-- a client is the exact failure this table is shaped to prevent. Add real ones
-- through the CRM. For local UI work, insert a row you can clearly tell is
-- fake and leave permission_granted at 0 until it is genuinely granted:
--
--   INSERT INTO clients (slug, name, sector, sort_order, permission_granted)
--   VALUES ('sample-client', '[Sample Client]', 'Demo', 10, 1);
-- -----------------------------------------------------------------------------
