# Comparison chart: absolutes vs frequency rates

Date: 2026-07-11
Status: approved for planning

## Goal

Make comparison rows feel concrete:

- **One-shots** (order, flight, hub): absolute counts only — e.g. “Driving ≈6,300 gas-car miles”, never “≈10 months of average gas driving”.
- **Frequency forms** (meat `per=day|week|month`): same underlying units, but left labels are **per-day rates** — e.g. “Driving ≈5 miles a day”. Bar kg follows a selectable period that defaults to the form frequency.

No U.S.-average driving/diet ladders (32 mi/day, “months of average diet”, etc.) in either mode.

## Decisions

| Topic | Choice |
|-------|--------|
| Default framing | Absolute counts |
| When rates appear | Only when the meat form has a frequency |
| Rate label period | Always **per day** |
| Bar tonnage period | Chip: Day / Week / Month; default = form `per` |
| Chip visibility | Only when form has frequency |
| Flights / hub | Absolute only; no chip |
| Data model | One catalog of countable units; rate mode is multiply/divide |
| Period in URL | Out of scope (chip is UI state) |
| Year on chip | Out of scope |

## Behavior

### Absolute mode

Used when there is no form frequency (meat one-shot, planes, hub).

- Domain rows pick friendly **counts** of base units so bar fill sits in the existing readable band (~0.25×–3.5× scale).
- Labels: `Driving ≈N gas-car miles`, `≈N vegan meals`, `≈N hours of central A/C`, etc.
- **Removed** from the picker ladder: `gas-weeks`, `gas-months`, `gas-year`, `vegan-weeks`, `avg-months`, `avg-year`, `soda-year`, `ac-summer`. Large scales just use larger counts of the base unit (many miles, many meals, many hours).

### Frequency mode

Used on meat when `params.per` is set.

1. **Period chip** (chart top-right): Day | Week | Month. Default = `params.per`. Local UI state only.
2. **Scale kg** = CO2e of one habit occurrence × occurrences in the selected period  
   (e.g. 4 burgers/week + chip Week → kg of 4 burgers; chip Day → kg of 4/7 burgers).
3. **Subject row**: habit wording unchanged in spirit (“4× hamburgers every week”); kg column follows the chip.
4. **Comparison labels**: always per-day rates derived from the period scale:  
   `unitsPerDay = (scaleKg / daysInPeriod) / kgPerUnit`  
   e.g. “Driving ≈5 miles a day”. Bar fill still equals the period’s kg equivalent of that daily rate (so fills match the subject).
5. Changing the chip rescales all kg numbers; relative bar fills stay the same; per-day labels stay the same.

### Receipt coupon

Same row logic as the on-page chart for the current scale. Frequency receipts use the form’s `per` as the period (no chip on the tape). Absolute receipts stay absolute.

## Architecture

### `src/lib/comparison-scale.ts`

- Single catalog of **base** `DomainUnit`s per domain (transport miles, food meals/burgers, home AC hours, habit items).
- Delete period-ladder units listed above.
- `pickDomainRows(scaleKg, options)` gains:
  - `mode?: 'absolute' | 'rate'` (default `'absolute'`)
  - `periodDays?: number` (required when `mode === 'rate'`; see Constants)
- Absolute: existing `pickUnit` count selection + count labels.
- Rate: for each domain, choose the preferred base unit (same preference order as absolute, but scoring against **daily** kg = `scaleKg / periodDays`), then label with per-day phrasing. `barFillKg` = `unitsPerDay * periodDays * kgPerUnit` (≈ scale after rounding).

### `src/components/ComparisonScale.tsx`

- New optional props: `mode`, `period`, `onPeriodChange`, `showPeriodChip` (or derive chip from `mode === 'rate'` + period handlers).
- When chip shown, render Day/Week/Month control in the chart header (top-right).
- Pass mode + periodDays through to `pickDomainRows`.
- Update default note copy if it still implies “not everything forced to a year” in a way that conflicts.

### Call sites

- **MeatApp**: if `params.per`, frequency mode + chip defaulting to `per`; chart `scaleKg` / subject kg = habit impact for the **selected period** (not the annualised total). Title shifts away from “One year of this habit…” to habit-vs-everything (period-neutral). Ice callout and any budget-years copy below the chart keep using the existing **annualised** `impact` (out of scope to redesign). Else absolute, chart uses one-order kg as today.
- **Meat receipt / ReceiptComparisons**: frequency → `mode: 'rate'` with `periodDays` from `params.per`; coupon scale = one period of the habit at `params.per` (no chip). Absolute receipts stay absolute.
- **Planes / Hub**: absolute (no API change required beyond defaults).

### Constants

```
periodDays: day → 1, week → 7, month → 365/12
```

Use the same month length everywhere (chip, scale, rate math).

## Testing

- Absolute burger/flight scale: no label matches `/months of average|weeks of average|year of average/`.
- Absolute large flight: transport row is miles (large count), still in fill band.
- Frequency `per=week`, chip week: subject kg ≈ n burgers; transport label matches `/miles a day/`; fill ≈ subject kg.
- Chip Day vs Week: per-day labels identical; subject kg scales by ~7.
- `excludeUnitIds` still drops self-comparisons on meat.
- Receipt coupon rows follow the same mode rules.

## Out of scope

- Encoding chip period in the URL
- Year option on the chip
- Period chip on planes/hub
- Reintroducing average-American benchmarks as comparison units
- Changing ice callout / budget copy beyond what scale changes imply
