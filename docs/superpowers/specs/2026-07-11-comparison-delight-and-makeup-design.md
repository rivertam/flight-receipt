# Comparison delight + make-up chips

**Date:** 2026-07-11  
**Status:** Draft for review  
**Surfaces:** Hub, planes leaf, meat leaf (shared `ComparisonScale`)  
**Depends on:** Absolute vs frequency-rate comparison mode (`2026-07-11-comparison-absolutes-vs-frequency-design.md`)

## Problem

The comparison chart got clearer and more honest (absolutes by default; per-day rates only when the form has a frequency), but it lost delight: vivid countable analogies, relative “how much worse than the greener option” framing, and the old interactive “what would you give up to make up for this?” feeling. All domain bars are the same ink color. The hub still scales to one hamburger instead of the site’s Paris story.

Constraint: recover richness **without increasing page scroll**. Same row count; chips live in the existing chart header.

## Goals

1. **One chart system** on hub and leaves — same rows, chips, and unit picker; only the **subject** (and excludes) change.
2. **Vivid absolute analogies** — concrete countable units (tanks of gas, NYC→LA drives, A/C hours), not “months of average American driving.”
3. **Make-up chips** — compact header chips; each owns one domain row and rewrites it in place into a relative abstain/switch story. No combined progress meter.
4. **Hub focus** — subject = one person’s **2030 Paris-aligned year** (~2.5 t); subject bar is a **stacked slice bar** of indicative domain shares; comparison rows still compare vivid units against the **whole** year.
5. **Color** — stable domain hues on comparison fills and on hub subject slices so the chart reads as one system.
6. Keep existing **absolute / rate + period chip** behavior on frequency meat.

## Non-goals

- Rebuilding the old full lifestyle multi-slice bars with erase/fade cut animations.
- Make-up chips on the receipt coupon (coupon stays simple comparison rows).
- Average-day / average-year **ladder** units framed as “typical American” daily habits (explicitly rejected earlier).
- Growing vertical layout (no new sections below the chart for this feature).

## Unified model

| Surface | Subject / full-bar scale | Subject bar rendering | Comparison rows |
|---|---|---|---|
| **Hub** | 2030 Paris year = 2.5 t CO₂e | Stacked slices (indicative domain split) | Vivid absolutes vs **entire** 2.5 t |
| **Planes** | This flight’s kg | Solid subject fill (`--cost`) | Same machinery; exclude flight-redundant units if any |
| **Meat** | Order kg, or habit period kg when frequency set | Solid subject fill | Absolute, or rate + period chip when `per` is set |

Hub and leaves are the same component with different props — not parallel chart implementations.

## Hub stacked subject

### Scale

- Full bar = `BUDGET_TARGETS` 2030 `total` (2.5 t) → **2500 kg**.
- Replace `HUB_DEFAULT_SCALE_KG = 3.7` (hamburger) with this Paris year scale.
- Hub copy: one-line lede about a 1.5 °C personal year, not “on the scale of one hamburger.”

### Slices

Use the indicative 2030 domain shares from the 1.5-Degree Lifestyles methodology (same family of sources already cited for travel 17% / 0.425 t):

| Slice | Share | Tonnes | Maps toward chart domain color |
|---|---|---|---|
| Nutrition / food | 29% | 0.725 | food |
| Housing | 31% | 0.775 | home |
| Mobility / travel | 17% | 0.425 | transport |
| Goods | 10% | 0.25 | habits (or shared “stuff” hue) |
| Services | 8% | 0.20 | habits |
| Leisure | 4% | 0.10 | habits |

Implementation may render **six** slices (faithful to the report) or collapse goods + services + leisure into one “stuff & leisure” slice for a quieter bar — prefer **six with tooltips** if contrast stays clear; otherwise collapse to four visual groups matching transport / food / home / habits.

**Reconcile existing constants:** `TRAVEL_BUDGET_TONNES_PER_YEAR = 0.425` stays. `FOOD_BUDGET_TONNES_PER_YEAR` is currently `0.775` (31%); the indicative **nutrition** share is **29% → 0.725**. Spec decision: set food budget to **0.725** to match the hub nutrition slice, and note the change in methodology copy + meat receipt “food allowance” math. Do not leave hub slices and receipt budgets disagreeing.

Cite `budgets` (and Paris sources as today) on the hub subject detail.

### Interaction on slices

- Hover/focus tooltip: slice name + tonnes + short “indicative share of a 2030 1.5 °C year.”
- No click-to-filter required for v1.

## Comparison rows (default, chip off)

### Domains (unchanged set)

`transport`, `food`, `home`, `habits` — one row each via `pickDomainRows`.

### Vivid absolute catalog

Expand per-domain unit ladders with **concrete** units. Prefer earlier units when they fit the friendly fill band (existing `pickUnit` scoring). Examples (not exhaustive):

- **Transport:** gas-car miles → 12-gal tanks → NYC→LA one-ways → short-haul flight seat as a large-scale unit (if sourced).
- **Food:** quarter-pound burgers / vegan meals / average-diet meals (counts), not “year of average diet.”
- **Home:** A/C hours → therms or hot showers → “≈N hours that make a hot summer of central A/C” as a **count of hours**, labeled plainly (not “average American summer” lifestyle framing).
- **Habits:** ChatGPT queries, straws, Diet Coke cans, bottles (as now).

Rate mode (`labelForRate`) stays per-day labels; vivid large-scale units that only make sense as one-shots stay absolute-only or get sensible per-day forms where math works.

### Color

- Each domain has a stable CSS color (reuse validated hues from the old chart: teal / brick / gold / etc., CVD-aware).
- Default comparison bar fills use the domain color instead of flat `--ink`.
- Hub subject slices use the same palette so stacked bar ↔ rows match.

## Make-up chips

### Placement

- Compact chip strip inside existing `chart-card-head` (alongside period chip when frequency meat shows it).
- Present on **hub, planes, and meat** — same control.

### Behavior

- One chip (or small chip group) **owns one domain**.
- Verb-led labels, e.g. Drive less, Go EV, Eat plants, Sweat it out, Skip the soda.
- **Off:** domain row = vivid absolute (or rate) analogy against `scaleKg`.
- **On:** that row **rewrites in place** via `pickMakeupRow(subjectKg, domain, chipId)` into a relative make-up story:
  - **Abstain:** skip ≈N units of the dirty activity.
  - **Switch:** replace dirty with clean for ≈N units (gas→EV miles, beef→veggie meals, etc.).
- No stacked “% of bill covered” meter.
- Multiple domains may be on at once; each rewrite is independent.
- Toggle off restores the default analogy for that domain.

### Math

- **Absolute mode:** abstain count ≈ `scaleKg / dirtyKgPerUnit`; switch count ≈ `scaleKg / (dirtyKgPerUnit - cleanKgPerUnit)` when the delta is positive (else omit that chip). `barFillKg` for the rewritten row ≈ count × dirty (abstain) or count × delta (switch), still within a readable band of `scaleKg`.
- **Rate mode:** compute per-day subject `dailyKg = scaleKg / periodDays`. Label counts are per-day (`dailyKg / dirty…`). `barFillKg` remains period-scaled (`dailyFill × periodDays`) so the make-up row stays aligned with other bars on the same chip period.
- Friendly rounding via existing helpers. Copy stays short: label + one detail line with citation ids.

### Frequency meat

- Period chip still sets how many days of tonnage the **bars** show.
- Make-up labels in rate mode stay per-day (“skip ≈2 gas-car miles a day”), matching comparison-row convention.
- `scaleKg` for fills = current `chartKg` (period-scaled).

## Component / data shape

### `ComparisonSubject` extension

```ts
interface SubjectSlice {
  id: string
  label: string
  kg: number
  color: string // or domain key resolved in CSS
  sourceIds?: string[]
}

interface ComparisonSubject {
  label: string
  detail: string
  kg: number
  sourceIds?: string[]
  slices?: SubjectSlice[] // hub Paris year only
}
```

When `slices` is present and sums (≈) to `kg`, render stacked segments; otherwise solid `--cost` fill.

### Library

- `parisYearSubject()` (or equivalent) in a small budget helper next to existing `BUDGET_TARGETS` / travel & food budget constants.
- `comparison-scale.ts`: vivid units + `pickMakeupRow` + domain color metadata.
- `ComparisonScale.tsx`: chip state, stacked subject, domain-colored fills, makeup rewrite wiring.
- `HubApp.tsx`: Paris subject + updated title/lede; drop hamburger default scale.
- Planes / meat: pass through unchanged scale/subject; enable chips (no per-page chart forks).

## Scroll budget (hard constraint)

- No additional chart rows.
- Chips and period controls share `chart-card-head` (wrap on narrow screens without adding a new section).
- No pull-quote block restored for this feature.
- Ice callout on leaves unchanged.

## Copy / methodology

- Update hub lede and chart note for Paris-year framing.
- Sources drawer blurb: stacked indicative shares; make-up chips; vivid units; absolute vs rate unchanged.
- Flag food-budget constant alignment (0.725 vs current 0.775) in methodology if changed.

## Testing

- Unit: vivid unit picking at burger-scale and flight-scale / Paris-year-scale; no banned average-day ladder ids.
- Unit: makeup abstain/switch math for gas↔EV and beef↔veggie; refuse non-positive deltas.
- Unit: `parisYearSubject` slice sum ≈ 2500 kg; travel slice = 425 kg.
- Component: chip toggles rewrite one row and restore on toggle off.
- Hub: stacked subject visible; title/scale not hamburger.
- Meat frequency: period chip + make-up coexist; per-day labels stable when only period changes.
- Regression: existing absolute/rate tests remain green.

## Open implementation choices (resolved defaults)

1. **Six vs collapsed hub slices** — default six with tooltips; collapse only if visual muddiness shows up in implementation.
2. **Food budget constant** — align to 0.725 t (29% nutrition); update meat allowance copy/tests.
3. **Chip set per domain** — ship 1–2 chips per domain max (e.g. transport: Drive less + Go EV) so the header stays one line on desktop.

## Success criteria

- Hub, planes, and meat feel like the same instrument with different subjects.
- First viewport chart height stays comparable to today (no new major blocks).
- Users can answer both “what’s this like?” (vivid absolute) and “what would make up for it?” (chip rewrite) without leaving the chart.
- No return of “≈32 miles a day average American” style ladders.
