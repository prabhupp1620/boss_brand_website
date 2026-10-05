# Happy clients — the endpoint the homepage needs

Spec for `GET /clients`, backing the scrolling client strip on the homepage.

- Frontend caller: `frontend/src/data/clients.ts` → `getClients()`
- Rendered by: `frontend/src/components/home/client-marquee.tsx`
- Table + view: `clients_schema.sql` in this folder

---

## The endpoint

```
GET {API_URL}/clients
```

`API_URL` is set in `frontend/.env.local`. In local development that makes the
full URL:

```
GET http://127.0.0.1:8000/api/v1/clients
```

No query parameters. No pagination — the strip shows every approved client, and
that list is tens of rows, not thousands.

**Serve it from `v_public_clients`, not from `clients` directly.** That view
applies both gates (`permission_granted = 1 AND is_active = 1`) and the sort
order. Querying the table directly is how an unapproved logo eventually ends up
on the homepage.

```sql
SELECT id, name, logo_path, sector FROM v_public_clients;
```

The view already orders by `sort_order`, then `name` to break ties.

---

## Response

Same envelope as every other endpoint — `apiGet()` unwraps `data` and throws on
anything where `success` is not `true`.

```json
{
  "success": true,
  "message": "Success",
  "data": [
    {
      "id": "zenith-retail",
      "name": "Zenith Retail",
      "logo": "http://127.0.0.1:8000/uploads/clients/zenith-retail.svg",
      "sector": "Retail"
    },
    {
      "id": "northwind-logistics",
      "name": "Northwind Logistics",
      "logo": null,
      "sector": "Logistics"
    },
    {
      "id": "kettle-co",
      "name": "Kettle & Co",
      "logo": "http://127.0.0.1:8000/uploads/clients/kettle-co.png",
      "sector": null
    }
  ]
}
```

### Fields

| field | type | source | required | notes |
|---|---|---|---|---|
| `id` | string | `clients.slug` | yes | React list key. Must stay stable when the name is edited — do **not** send the numeric id. |
| `name` | string | `clients.name` | yes | Rendered as a wordmark when `logo` is null, so it must read well on its own. |
| `logo` | string \| null | built from `clients.logo_path` | yes (value may be null) | **Absolute** URL. See the warning below. |
| `sector` | string \| null | `clients.sector` | yes (value may be null) | Small caption under the name. Only shown on the wordmark fallback. |

`logo` and `sector` are **required keys** on the frontend's `Client` type and
must be present on every row — send explicit `null` when there is no value.
Omitting them is not valid; only their *value* is nullable.

---

## The one thing that will silently break

`logo` must be an **absolute URL**, and its host must be listed in
`frontend/next.config.ts` under `images.remotePatterns`. Currently allowed:

- `http://127.0.0.1:8000`
- `http://localhost:8000`
- `https://storage.googleapis.com`

An unlisted host is refused by `next/image` **at render time, not at build
time** — there is no error in the build log, the image just doesn't appear.
When the API moves to a deployed host, that host has to be added there in the
same change.

Return a relative path (`/uploads/clients/zenith.svg`) and it will not render
at all. Build the absolute URL the same way the collections endpoint already
does for `image` and `cutout`.

---

## Edge cases the frontend already handles

You do not need to special-case these — they are handled, and they are worth
knowing so you don't design around them:

| situation | what the site does |
|---|---|
| `data: []` | The whole section renders nothing. No empty band, no heading. |
| endpoint returns 404 | Treated as empty. This is the state today, and the homepage is fine. |
| API unreachable | Treated as empty. |
| `logo` is null | Falls back to the client name as a wordmark. This is a designed state, not a degraded one. |
| one client | Renders, but a strip of one looks odd — four or more reads best. |

Because of the 404 handling, **the endpoint can ship whenever it's ready**.
Nothing on the site breaks in the meantime.

---

## Optional: the placeholder notice

If you add `clients_are_placeholder` to `site_settings` and expose it in the
settings payload as `clientsArePlaceholder` (boolean), the strip renders a
visible "Placeholder — awaiting client sign-off" line while it is true.

The frontend already reads it and treats a missing value as `false`, so this
is genuinely optional.

---

## Ordering

Controlled entirely by `sort_order` in the CRM — the frontend does not sort.
Send the rows in the order you want them displayed.

The strip duplicates the list internally to make the loop seamless, so a
client appears twice in the DOM. That is intentional; the duplicate is
`aria-hidden` so screen readers announce each name once. Do not send the list
twice.
