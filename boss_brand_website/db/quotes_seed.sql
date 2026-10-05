-- =============================================================================
-- BOSS BRAND — branding method master + a worked quote request
--
-- Target: MariaDB 10.4 (XAMPP). Run after quotes_schema.sql.
-- Safe to re-run.
-- =============================================================================

USE boss_brand;

-- -----------------------------------------------------------------------------
-- 1. branding_methods
--
-- form_label is the EXACT checkbox value posted by quote-form.tsx, so an
-- incoming submission resolves with a plain equality match. slug is the
-- canonical key and lines up with data/customization.ts where a method exists
-- there too.
--
-- 'Blanks, no branding' has no content page — it is a form-only option, and a
-- meaningful signal for sales (stock order, not a decoration job).
-- -----------------------------------------------------------------------------
INSERT INTO branding_methods (slug, name, form_label, sort_order) VALUES
  ('screen-printing', 'Screen Printing',    'Screen print',        10),
  ('embroidery',      'Embroidery',         'Embroidery',          20),
  ('dtf-printing',    'DTF Printing',       'DTF / transfer',      30),
  ('sublimation',     'Sublimation',        'Sublimation',         40),
  ('woven-label',     'Woven Label',        'Woven label',         50),
  ('none',            'Blanks, no branding','Blanks, no branding', 60),
  -- Present in data/customization.ts but not offered on the quote form, so
  -- form_label stays NULL. The unique index tolerates many NULLs.
  ('heat-transfer',   'Heat Transfer',      NULL,                  70),
  ('custom-packaging','Custom Packaging',   NULL,                  80)
ON DUPLICATE KEY UPDATE
  name       = VALUES(name),
  form_label = VALUES(form_label),
  sort_order = VALUES(sort_order);


-- -----------------------------------------------------------------------------
-- 2. A worked example: one RFQ, two products, a real size run.
--
-- This is exactly the shape submitQuote() should write. Wrapped in a
-- transaction because a header with no lines is a useless enquiry.
-- -----------------------------------------------------------------------------
START TRANSACTION;

INSERT INTO quote_requests
  (reference, name, company, email, phone, destination, deadline, notes,
   status, source_page, ip_address, total_units)
VALUES
  ('RFQ-7K2Q4M', 'Priya Raman', 'Northwind Technologies',
   'priya@northwind.example', '+91 98450 12345',
   'Bengaluru, India', '2026-10-15',
   'Left chest logo, Pantone 072C. Need a pre-production sample before bulk.',
   'new', '/quote', '203.0.113.42', 0)
ON DUPLICATE KEY UPDATE
  name = VALUES(name), company = VALUES(company), notes = VALUES(notes);

SET @qid = (SELECT id FROM quote_requests WHERE reference = 'RFQ-7K2Q4M');

-- Replace-all on the children, so re-running does not stack duplicates.
DELETE FROM quote_request_branding WHERE quote_request_id = @qid;
DELETE FROM quote_request_lines    WHERE quote_request_id = @qid;

-- Branding: resolve the posted label against the master, keeping the raw
-- string either way so an unmatched label is still recorded.
INSERT INTO quote_request_branding (quote_request_id, branding_method_id, submitted_label)
SELECT @qid,
       (SELECT id FROM branding_methods WHERE form_label = v.label),
       v.label
FROM (SELECT 'Embroidery' AS label
      UNION ALL SELECT 'Screen print') v;

-- Line 1 — Premium Cotton Polo in Navy.
INSERT INTO quote_request_lines
  (quote_request_id, product_id, product_slug, product_name, colour_name, colour_hex, sort_order)
SELECT @qid, p.id, p.slug, p.name, 'Navy', '#1e2a4a', 0
FROM products p WHERE p.slug = 'premium-cotton-polo-tshirt';

SET @l1 = (SELECT id FROM quote_request_lines
            WHERE quote_request_id = @qid AND product_slug = 'premium-cotton-polo-tshirt');

INSERT INTO quote_request_line_sizes (quote_request_line_id, size_id, size_label, units)
SELECT @l1, s.id, s.label, v.units
FROM (SELECT 'M' AS lbl, 120 AS units
      UNION ALL SELECT 'L', 200
      UNION ALL SELECT 'XL', 80) v
JOIN sizes s ON s.label = v.lbl;

-- Line 2 — Oversized T-Shirt in Black.
INSERT INTO quote_request_lines
  (quote_request_id, product_id, product_slug, product_name, colour_name, colour_hex, sort_order)
SELECT @qid, p.id, p.slug, p.name, 'Black', '#17171b', 1
FROM products p WHERE p.slug = 'oversized-tshirt';

SET @l2 = (SELECT id FROM quote_request_lines
            WHERE quote_request_id = @qid AND product_slug = 'oversized-tshirt');

INSERT INTO quote_request_line_sizes (quote_request_line_id, size_id, size_label, units)
SELECT @l2, s.id, s.label, v.units
FROM (SELECT 'S' AS lbl, 50 AS units
      UNION ALL SELECT 'M', 150
      UNION ALL SELECT 'L', 100) v
JOIN sizes s ON s.label = v.lbl;

-- Roll the totals up. Do this LAST, once every size row exists.
UPDATE quote_request_lines l
SET l.line_units = COALESCE(
  (SELECT SUM(s.units) FROM quote_request_line_sizes s
    WHERE s.quote_request_line_id = l.id), 0)
WHERE l.quote_request_id = @qid;

UPDATE quote_requests q
SET q.total_units = COALESCE(
  (SELECT SUM(l.line_units) FROM quote_request_lines l
    WHERE l.quote_request_id = q.id), 0)
WHERE q.id = @qid;

COMMIT;


-- -----------------------------------------------------------------------------
-- 3. Verify — the two reads the CRM actually needs.
-- -----------------------------------------------------------------------------

-- The pipeline list.
SELECT reference, status, company, destination, deadline,
       line_count, total_units_live, branding
FROM v_quote_requests
ORDER BY created_at DESC;

-- The factory docket for one RFQ.
SELECT reference, product_name, colour_name, line_units_live, size_run
FROM v_quote_request_lines
WHERE reference = 'RFQ-7K2Q4M'
ORDER BY sort_order;
