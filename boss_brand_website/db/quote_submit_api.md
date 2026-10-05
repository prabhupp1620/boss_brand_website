# Quote submission — the SQL your API needs to run

Reference for implementing the `DELIVERY-TODO` in `submitQuote()`
(`frontend/src/app/actions.ts`). Target: MariaDB 10.4.

**This is a document, not a runnable script.** The `?` marks are bind
parameters — your driver fills them in. Pasting these into phpMyAdmin will
throw `#1064`. To try the flow by hand instead, run `quotes_seed.sql`, which
does the same thing with literal values.

Placeholders are positional `?`, which works as-is with `mysql2` (Node),
`PDO` (PHP) and `mysql-connector-python`. **Never** build these strings by
concatenation — the basket comes from the browser.

---

## Order of operations

1. Honeypot check (no SQL)
2. Validate the fields
3. Parse and **re-resolve** the basket
4. `START TRANSACTION`
5. Insert the header
6. Insert branding
7. Insert each line + its size run
8. Roll up the totals
9. `COMMIT`

Steps 5–8 must be one transaction. A header that commits without lines is an
enquiry nobody can action.

---

## 0. Before any SQL

**Honeypot.** If `website` is non-empty the submitter is a bot. `actions.ts`
already returns a fake success for these. Write nothing, or insert with
`status = 'spam'` if you want to tune the filter later — but never let a bot
consume an `RFQ-` reference a human might quote back to you.

**Reference.** `reference()` in `actions.ts` builds `RFQ-` plus 6 characters
from `ABCDEFGHJKLMNPQRSTUVWXYZ23456789` (no `I`, `O`, `0`, `1` — it gets read
aloud on the phone). With 32⁶ ≈ 1.07 billion combinations collisions are rare
but not impossible, and `uq_quote_reference` will reject one with error
**1062**. Catch that specific code, generate a new reference, retry — cap it at
3 attempts so a genuine bug can't spin forever.

---

## 1. Validate the header

Mirror the rules already in `submitQuote()`: `name`, `company`, `email`,
`phone`, `destination` are required; `email` must match the regex; and if the
basket is empty then `notes` must be at least 10 characters.

Two conversions the DB will not do for you:

- `deadline` — the form posts `''` when blank. Convert to `NULL`. Inserting
  `''` into a `DATE` fails outright under strict mode.
- `notes`, and any other optional text — convert `''` to `NULL` so "empty" has
  one representation instead of two.

---

## 2. Re-resolve the basket

The basket is a `localStorage` value posted as a JSON string, so **every field
in it is attacker-controlled**. `actions.ts` already parses it defensively;
keep going in the same spirit — trust the `productSlug` only far enough to look
it up, and take every other value from your own tables.

Shape, from `lib/enquiry-store.ts`:

```json
[{ "id": "premium-cotton-polo-tshirt::Navy",
   "productSlug": "premium-cotton-polo-tshirt",
   "colourName": "Navy",
   "colourHex": "#1e2a4a",
   "quantities": { "M": 120, "L": 200, "XL": 80 } }]
```

Rules:

| Field | Treatment |
|---|---|
| `productSlug` | Look up. Not found or inactive → **skip the line**. |
| `colourName` | Accept as a snapshot, but re-read `colour_hex` from `colours`. |
| `colourHex` | **Discard.** Never store a colour the browser supplied. |
| `quantities` keys | Must exist in `sizes.label`. Unknown → skip that size. |
| `quantities` values | Positive integers only. `ck_qrls_units` rejects `0`. |
| line count | Cap it (100 is generous). |

Resolve a product and its colour in one round trip:

```sql
SELECT p.id   AS product_id,
       p.slug AS product_slug,
       p.name AS product_name,
       (SELECT c.hex
          FROM product_colours pc
          JOIN colours c ON c.id = pc.colour_id
         WHERE pc.product_id = p.id AND c.name = ?) AS colour_hex
FROM products p
WHERE p.slug = ? AND p.is_active = 1;
```

The colour lookup is a scalar subquery, not a `LEFT JOIN`. Joining
`product_colours` multiplies the result by every colour on the product — eight
rows for a product with eight colourways, when you want exactly one.

`colour_hex` comes back `NULL` if the colour isn't offered on that product —
store the submitted `colour_name` anyway (it is a record of what was asked for)
but leave the hex `NULL` rather than inventing one.

If **every** line is skipped, treat it as an empty basket and apply the
10-character `notes` rule before writing anything.

---

## 3. Insert the header

```sql
INSERT INTO quote_requests
  (reference, name, company, email, phone, destination, deadline, notes,
   status, source_page, referrer, utm_source, utm_medium, utm_campaign,
   ip_address, user_agent, total_units)
VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'new', ?, ?, ?, ?, ?, ?, ?, 0);
```

`total_units` starts at `0` and is corrected in step 6 — the size rows don't
exist yet.

Take the new id from your driver's `insertId` / `lastrowid`. This is the one
place `LAST_INSERT_ID()` is safe, because it is a plain `INSERT` with no
`ON DUPLICATE KEY UPDATE` branch.

```sql
SET @qid = LAST_INSERT_ID();
```

---

## 4. Insert branding

Repeated checkbox values, so loop once per ticked method. The subquery resolves
the canonical method while `submitted_label` keeps the raw posted string — if
someone edits the labels in `quote-form.tsx` and forgets `branding_methods`,
the FK goes `NULL` but the buyer's actual choice is still recorded.

```sql
INSERT INTO quote_request_branding
  (quote_request_id, branding_method_id, submitted_label)
VALUES (?, (SELECT id FROM branding_methods WHERE form_label = ?), ?);
```

Bind: `qid`, label, label.

---

## 5. Insert each line and its size run

Per surviving basket line:

```sql
INSERT INTO quote_request_lines
  (quote_request_id, product_id, product_slug, product_name,
   colour_name, colour_hex, sort_order, line_units)
VALUES (?, ?, ?, ?, ?, ?, ?, 0);
```

`product_name` and `colour_name` are **snapshots**, deliberately duplicated
from `products`. A quote is a historical record: when a product is renamed or
discontinued the FK goes `NULL` (`ON DELETE SET NULL`) and these columns are
what keep the enquiry readable. Don't "fix" this by joining at display time.

Then per size, using the line id from `insertId`:

```sql
INSERT INTO quote_request_line_sizes
  (quote_request_line_id, size_id, size_label, units)
VALUES (?, (SELECT id FROM sizes WHERE label = ?), ?, ?);
```

Bind: `lineId`, size label, size label, units.

If a buyer somehow submits the same product+colour twice,
`uq_line_product_colour` throws **1062**. Either dedupe in code first, or append
`ON DUPLICATE KEY UPDATE sort_order = VALUES(sort_order)` and merge.

---

## 6. Roll up the totals

Run last, once every size row exists. These are denormalised counters that let
the pipeline list sort by enquiry size without joining two child tables.

```sql
UPDATE quote_request_lines l
SET l.line_units = COALESCE(
  (SELECT SUM(s.units) FROM quote_request_line_sizes s
    WHERE s.quote_request_line_id = l.id), 0)
WHERE l.quote_request_id = ?;

UPDATE quote_requests q
SET q.total_units = COALESCE(
  (SELECT SUM(l.line_units) FROM quote_request_lines l
    WHERE l.quote_request_id = q.id), 0)
WHERE q.id = ?;
```

`COMMIT` here. On any error, `ROLLBACK` and return the form's existing error
shape — don't leave a half-written enquiry behind.

---

## 7. Reads for the CRM

Both views recompute totals from the children, so a stale counter from step 6
can never hide a 5,000-unit enquiry at the bottom of the queue.

```sql
-- Pipeline list
SELECT reference, status, company, destination, deadline,
       line_count, total_units_live, branding, created_at
FROM v_quote_requests
WHERE status = ?
ORDER BY created_at DESC
LIMIT ? OFFSET ?;

-- Factory docket for one RFQ
SELECT reference, product_name, colour_name, line_units_live, size_run
FROM v_quote_request_lines
WHERE reference = ?
ORDER BY sort_order;

-- Move it along the pipeline
UPDATE quote_requests
SET status = ?, status_note = ?, assigned_to = ?
WHERE reference = ?;

-- Write the costed quote back
UPDATE quote_requests
SET status = 'quoted', quoted_at = NOW(), quoted_total = ?
WHERE reference = ?;
```

`size_run` comes back pre-formatted as `M x 120, L x 200, XL x 80`, ordered by
the master size order rather than alphabetically.

---

## Gotchas that will bite

**Collation.** Bind parameters inherit the *connection's* collation. If your
driver connects as `utf8mb4_general_ci` and you compare against these
`utf8mb4_unicode_ci` columns, you get `#1267 Illegal mix of collations`. Set
`utf8mb4_unicode_ci` on the connection once, at pool creation.

**Emails are not unique.** `idx_quote_email` is a plain index — the same buyer
raising three RFQs is normal. Don't upsert on email.

**`reference` is the public key.** Expose it in URLs and emails; never `id`.

**Nothing here dedupes submissions.** A double-clicked submit button creates two
RFQs with different references. If that matters, rate-limit by IP or hash the
payload before step 3 — the schema won't stop it.
