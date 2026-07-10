# howbad.org hub + leaf pages — design

**Date:** 2026-07-10  
**Status:** Approved for planning  
**Repo today:** Vite/React static app built as `howbadare.com/flights` with a static hub card at `/`.

## Goal

Rebrand and restructure around **howbad.org**:

- **Hub (`/`)** — the comparison bar chart with no subject overlaid (the chart *is* the product).
- **Leaf pages** — specialized views that set a subject (flight, hamburgers, …), show a receipt, and drive the same chart with that subject’s CO₂e as the scale.
- **Domains / aliases** — catchy paths and `how-bad.com` redirect into canonical URLs.

Out of scope for this pass: water usage, lives taken, or other non-CO₂e metrics (architecture should not paint us into a corner).

## Approach

**Multi-page Vite build + Cloudflare 301 redirects** (not a client-side SPA router).

```
dist/
├── index.html                 # hub
├── are/planes/index.html      # flight leaf
└── is/meat/index.html         # meat / hamburger leaf
```

Shared libraries: emissions math, reference data, comparison chart, receipt primitives.

## URL map & hosting

| Role | Canonical | 301 aliases (preserve query unless noted) |
| --- | --- | --- |
| Hub | `https://howbad.org/` | — |
| Flights | `https://howbad.org/are/planes/` | `/are/flights`, `/is/a-flight`, `/is/a-plane`, `/flights` (+ path under `/flights/*` → `/are/planes/*`) |
| Meat | `https://howbad.org/is/meat/` | `/are/hamburgers` → `/is/meat?type=hamburgers` **merging** inbound query |

**Hosts**

- Canonical: **howbad.org**
- **how-bad.com** → `https://howbad.org/${path}${query}` (301)

**In-app share / QR / canonical meta** always use howbad.org + canonical path (never aliases).

**Flight query keys** — unchanged: `from`, `to`, `cabin`, `oneway`.

**Meat query keys (v1)**

| Key | Meaning | Default |
| --- | --- | --- |
| `type` | product kind | `hamburgers` (set by `/are/hamburgers` redirect) |
| `n` | count | `1` |
| `per` | habit: omit \| `day` \| `week` \| `month` | omit ⇒ single occasion |
| `size` | patty size preset | `quarter` (113 g) |
| `patty` | `beef` \| `plant` | `beef` |
| `cheese` | `1` if cheese | omit |
| `bacon` | `1` if bacon | omit |

If `per` is absent, the receipt and chart scale use the single-occasion total. If `per` is set, annualise (`n × frequency × 52/12/365` as appropriate) for budget-years and for the chart scale.

## Comparison chart model

Replace year-locked “dashed line on a year of X” assumptions with:

1. **Scale** — a single CO₂e width for a full bar (`scaleKg`).
2. **Domain strategies** — each domain (transport, food, home energy, small habits, …) given `scaleKg` picks `{ unit, count, label, barFillKg }` so the bar is readable.

**Heuristic (v1):** prefer a friendly multiple of the scale (roughly ~0.25×–3× bar fill), stepping unit (meal → week → month → year, miles → months of driving, etc.) as needed. Domains may use different unit ladders; that discretion is the point.

**Hub:** default `scaleKg` ≈ one US ¼-lb burger (~3.6–3.7 kg) so the chart is immediately meaningful; no subject dashed line. Optional scale control is nice-to-have, not required for v1.

**Leaves:** set `scaleKg` from the subject (flight tonnes, burger order kg, or annualised habit total when `per` is set). Subject can appear as its own 100%-width row; comparison rows use domain fills — not one global dashed overlay on year-bars.

**Cuts / zoom:** keep on leaves where they still depend on a subject; hub can ship adaptive bars first without cut chips if those UX bits are subject-tied.

**Extensibility (shape only):** domain row interface is “fill against a scale in the active metric.” v1 metric is `kgCO2e` only. Future metrics (water, lives) are not implemented.

**Data:** reuse `reference-data` factors; change selection/presentation logic, not the underlying kg/unit tables, unless a bug or missing factor blocks a domain strategy.

## Flight leaf

Existing flight form, receipt, budget chart, and sources remain the specialized view at `/are/planes/`. Updates:

- Vite `base` / outDir → `/are/planes/`
- Canonical / OG / share / QR → `https://howbad.org/are/planes`
- Wire `ComparisonScale` with flight CO₂e as scale
- Hub footer / nav link to `/`

Calculation methodology unchanged except where the shared chart refactor requires API shape changes.

## Meat leaf (`/is/meat`)

### Form

- Count `n` (default 1)
- Optional `per`: unset | day | week | month
- Size: small 85 g / **¼ lb 113 g (default)** / third-pound 151 g / double 226 g
- Patty: **beef** | plant-based
- Add-ons: cheese; bacon if cheap to include

### Receipt (GWP100 CO₂e)

Default bill: **1 × US ¼-lb beef patty ≈ 3.6–3.7 kg CO₂e** (Heller & Keoleian 2018 / Thoma et al.; aligned with existing hamburger chip and Poore dairy-herd ~33 kg/kg). Cite Poore & Nemecek (2018) for food hierarchy and global beef-herd contrast (~11 kg same patty).

**Itemization (US beef patty shares from Heller):**

| Line | Share of patty | Labeling |
| --- | --- | --- |
| Farm animal GHG | ~81% | Prefer cause language: **enteric methane** and manure / other farm N₂O when a split is honest (Rotz/USDA); do **not** call the whole farm block “methane” if the source lumps gases |
| Feed & fertilizer | ~16% | Feed production |
| Processing / packing | ~3% | Slaughter & packing |
| Cheese / bun / bacon / plant patty | add-on SKUs | Poore per-kg factors × mass |
| Cooking / transport | omit or tiny fine print | Not major lines |

Plant default: ~0.4 kg per ¼-lb equivalent (Beyond-style LCA via Heller).

### Sea ice

Notz & Stroeve (~3 m² September ice / tonne **CO₂**, not CO₂e). Apply only to an estimated **CO₂ fraction** of the bill (~50% for beef as disclosed default).

**Omit** the ice graphic/line when computed area **&lt; ~0.5 m²** (a single burger is cm²-scale and reads as noise). Annualised habits may clear the threshold. No alternate small-scale ice metaphor in v1.

### Food budget

When showing “years of allowance,” use ~**0.775 t CO₂e/yr** 2030 food-domain indicative budget (Hot or Cool / 1.5-Degree Lifestyles family), not the travel slice. Single-occasion receipts can still quote days of that budget; `per` unlocks clearer annualised years.

### Page structure

Form → receipt → `ComparisonScale` → sources; link back to hub.

**Out of scope v1:** grass-fed toggle, cooking as a major line, non-hamburger `type`s (chicken etc.). `type=` remains on the URL for aliases and future kinds.

## Cloudflare (dashboard)

After Pages deploy of `dist/`:

1. Primary custom domain: **howbad.org**
2. Redirect Rule: `how-bad.com/*` → `https://howbad.org/$1` (301, include query)
3. Redirect Rules for flight aliases → `/are/planes` (301, preserve query)
4. Redirect Rule: `/are/hamburgers` → `/is/meat` with `type=hamburgers` merged into query (301)
5. Trailing-slash normalization only if Pages doesn’t already equate `/are/planes` and `/are/planes/`

Exact click-path checklist is delivered with implementation (not duplicated here as UI chrome changes).

## Honesty / fine print (meat)

- Huge farm-to-farm variance; number is US-typical central, not this cow.
- GWP100 for parity with flights; GWP20 would inflate methane a lot.
- Boundary cradle-to-retail; not cooked; waste not uplifted by default.
- Global dedicated beef-herd intensity is ~3× the US default — disclose if contrasted.
- Grass-fed is not offered as a green discount.

## Success criteria

- `howbad.org/` shows context-free adaptive comparison chart.
- `howbad.org/are/planes` is the flight app; listed aliases 301 there.
- `howbad.org/is/meat` is the hamburger receipt + chart; `/are/hamburgers` 301s with `type=hamburgers`.
- `how-bad.com` 301s to howbad.org.
- Share/QR/canonical never emit alias hosts or alias paths.
- Chart rows adapt units to scale (burger-scale does not show “a year of driving” as the only transport story).

## Non-goals

- Client-side React Router as the primary routing mechanism.
- Water / lives / multi-metric scales in UI.
- Rebuilding flight emissions science.
- Serving alias paths without redirect.
