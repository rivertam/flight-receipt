# howbad.org hub + leaf pages

Date: 2026-07-10
Status: approved for planning

## Goal

Restructure around howbad.org:

- Hub (/) = comparison bar chart with no subject. The chart is the product.
- Leaf pages = specialized views (flight, hamburgers) with a receipt; they set the chart scale from that subject.
- Aliases and how-bad.com redirect to canonical URLs.

Out of scope: water, lives taken, other non-CO2e metrics. Keep the chart interface open to them later; do not build them now.

## Approach

Multi-page Vite build + Cloudflare 301 redirects (not a client router).

```
dist/
  index.html              hub
  are/planes/index.html   flight leaf
  is/meat/index.html      meat leaf
```

Shared: emissions math, reference data, comparison chart, receipt bits.

## URLs

Canonical host: howbad.org
how-bad.com -> https://howbad.org/$path$query (301)

| Role    | Canonical     | 301 aliases |
|---------|---------------|-------------|
| Hub     | /             | -- |
| Flights | /are/planes/  | /are/flights, /is/a-flight, /is/a-plane, /flights (+ /flights/* -> /are/planes/*) |
| Meat    | /is/meat/     | /are/hamburgers -> /is/meat?type=hamburgers (merge inbound query) |

Share, QR, and canonical meta always use howbad.org + canonical path.

Flight query keys unchanged: from, to, cabin, oneway.

Meat query keys:

| Key    | Meaning                                      | Default |
|--------|----------------------------------------------|---------|
| type   | product kind                                 | hamburgers |
| n      | count                                        | 1 |
| per    | habit: omit / day / week / month             | omit = single occasion |
| size   | patty preset                                 | quarter (113 g) |
| patty  | beef / plant                                 | beef |
| cheese | 1 if cheese                                  | omit |
| bacon  | 1 if bacon                                   | omit |

No per => single-occasion total for receipt and chart scale.
With per => annualise for budget-years and chart scale.

## Comparison chart

Replace year-locked dashed-line-on-a-year-of-X with:

1. Scale: one CO2e width for a full bar (scaleKg).
2. Domain strategies: each domain (transport, food, home, habits, ...) given scaleKg picks unit, count, label, barFillKg so the bar is readable.

Heuristic: aim for roughly 0.25x-3x of scale as fill; step units (meal/week/month/year, miles/months of driving, etc.) as needed. Domains may use different ladders.

Hub: default scaleKg ~3.6-3.7 kg (one US quarter-pound burger). No subject line. Optional scale control is nice-to-have, not required for v1.

Leaves: scaleKg from the subject (flight tonnes, burger kg, or annualised habit). Subject can be its own 100% row; comparison rows use domain fills.

Cuts/zoom: keep on leaves where subject-tied; hub can ship adaptive bars without cut chips.

v1 metric is kgCO2e only. Reuse reference-data factors; change selection logic, not the tables, unless blocked.

## Flight leaf

Existing form, receipt, budget chart, sources at /are/planes/.

- Vite base/outDir -> /are/planes/
- Canonical / OG / share / QR -> https://howbad.org/are/planes
- ComparisonScale with flight CO2e as scale
- Link back to hub

Flight math unchanged except chart API shape.

## Meat leaf (/is/meat)

Form: n, optional per, size (85 / 113 default / 151 / 226 g), beef|plant, cheese, bacon if cheap.

Receipt default: 1x US quarter-pound beef patty ~3.6-3.7 kg CO2e (Heller/Thoma; matches existing chip; Poore dairy-herd ~33 kg/kg). Cite Poore for hierarchy and global beef-herd contrast (~11 kg same patty).

Itemization (Heller shares on beef patty):

- ~81% farm animal GHG -- label with cause language (enteric methane; manure/other farm N2O when a split is honest). Do not call the whole farm block methane if the source lumps gases.
- ~16% feed
- ~3% processing/packing
- cheese / bun / bacon / plant patty as add-on lines (Poore per-kg x mass)
- cooking/transport: omit or tiny fine print

Plant default ~0.4 kg per quarter-pound equivalent (Heller Beyond-style).

Sea ice: Notz & Stroeve (~3 m2 ice / tonne CO2, not CO2e). Apply to estimated CO2 fraction only (~50% of beef CO2e, disclosed). Omit ice when area < ~0.5 m2. No alternate small-scale ice metaphor in v1.

Food budget: ~0.775 t/yr 2030 food domain when quoting allowance years. Single occasion can quote days of that budget; per unlocks clearer annualised years.

Page: form -> receipt -> ComparisonScale -> sources; link to hub.

Out of scope v1: grass-fed toggle, cooking as a major line, non-hamburger types. Keep type= on the URL for aliases and later kinds.

## Cloudflare

After Pages deploy of dist/:

1. Primary domain: howbad.org
2. how-bad.com/* -> https://howbad.org/$1 (301, keep query)
3. Flight aliases -> /are/planes (301, keep query)
4. /are/hamburgers -> /is/meat with type=hamburgers merged into query (301)
5. Trailing-slash rule only if Pages does not already equate /are/planes and /are/planes/

Click-by-click checklist ships with implementation.

## Meat fine print

- Farm variance is huge; number is US-typical central.
- GWP100 for parity with flights.
- Cradle-to-retail; not cooked; no waste uplift by default.
- Global dedicated beef-herd intensity is ~3x the US default -- disclose if contrasted.
- No grass-fed green discount.

## Success

- howbad.org/ shows context-free adaptive chart
- /are/planes is the flight app; aliases 301 there
- /is/meat is the hamburger leaf; /are/hamburgers 301s with type=hamburgers
- how-bad.com 301s to howbad.org
- Share/QR/canonical never emit alias hosts or paths
- Chart rows adapt units to scale

## Non-goals

- React Router as primary routing
- Water / lives / multi-metric UI
- Rebuilding flight emissions science
- Serving aliases without redirect
