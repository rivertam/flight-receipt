# Cloudflare redirects for howbad.org

Primary custom domain on the Pages project: **howbad.org**.
Also add **how-bad.com** as a custom domain (or only as a redirect source — either works if DNS is on Cloudflare).

Create these under **Rules → Redirect Rules** (301 Permanent). Preserve the query string unless a rule says otherwise.

## 1. how-bad.com → howbad.org

- If: Hostname equals `how-bad.com` (include `www.how-bad.com` if you use it)
- Then: Dynamic redirect to `concat("https://howbad.org", http.request.uri.path, if(len(http.request.uri.query) > 0, concat("?", http.request.uri.query), ""))`
- Or static wildcard if your plan supports: `https://howbad.org/${1}` with from `how-bad.com/*`

## 2. Flight aliases → /are/planes

These are also shipped in `public/_redirects` (copied into `dist/` on build) so
Pages picks them up without dashboard rules. Vite dev/preview use the same
map via `src/lib/aliases.ts`.

| From | To |
|------|-----|
| `/flights` | `/are/planes/` |
| `/flights/*` | `/are/planes/:splat` |
| `/are/flights` | `/are/planes/` |
| `/is/a-flight` | `/are/planes/` |
| `/is/a-plane` | `/are/planes/` |

`/flights/receipt/` (and any other `/flights/...` path) already maps to
`/are/planes/receipt/` through the splat rule — no extra redirect needed.

Preserve query (`?from=JFK&to=CDG` stays).

## 3. Hamburger alias → /is/meat

| From | To |
|------|-----|
| `/are/hamburgers` | `/is/meat?type=hamburgers` (merge any existing query: keep `n`, `per`, etc., and set/override `type=hamburgers`) |

In the expression editor, a practical approach:

- If URI Path equals `/are/hamburgers` (or starts with it)
- Dynamic destination that rebuilds the query with `type=hamburgers` plus inbound params

If dynamic merge is awkward in the UI, use two steps: redirect path to `/is/meat` preserving query, and accept that sharers should include `type=hamburgers` — or use a tiny Worker. Prefer a single Redirect Rule with query rewrite when available.

## 4. Trailing slashes

Only add a rule if `/are/planes` 404s while `/are/planes/` works (Pages usually serves `index.html` for both).

## After deploy

1. Deploy `dist/` to the Pages project.
2. Confirm `https://howbad.org/` (hub chart), `/are/planes/?from=JFK&to=CDG`, `/is/meat/?type=hamburgers&n=1`.
3. Confirm `https://how-bad.com/are/planes` lands on howbad.org with the same path.
4. Confirm `https://howbad.org/flights?from=JFK&to=CDG` 301s to `/are/planes?...`.
