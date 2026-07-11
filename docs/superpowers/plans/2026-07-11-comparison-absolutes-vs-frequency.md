# Comparison Absolutes vs Frequency Rates Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Comparison rows use absolute counts by default; when the meat form has a frequency, rows become per-day rates with a Day/Week/Month chip controlling bar tonnage.

**Architecture:** One catalog of countable base units in `comparison-scale.ts` (delete average-period ladders). `pickDomainRows` gains `mode: 'absolute' | 'rate'` and `periodDays`. MeatApp owns period chip state and computes `scaleKg` from `occasionKg` × form frequency × chip period; ice/budget stay annualised. Receipt coupon uses rate mode at `params.per` with no chip.

**Tech Stack:** Vite 8, React 19, TypeScript, Vitest + Testing Library, existing CSS.

**Spec:** `docs/superpowers/specs/2026-07-11-comparison-absolutes-vs-frequency-design.md`

---

## File map

| Path | Role |
|------|------|
| `src/lib/comparison-scale.ts` | Base units only; `mode` + `periodDays`; absolute vs rate picking/labels; export `PERIOD_DAYS` |
| `src/lib/comparison-scale.test.ts` | Absolute / rate / no-ladder tests |
| `src/lib/format.ts` | `roundRateCount` for sub-1 daily rates (optional if kept local to comparison-scale) |
| `src/lib/meat.ts` | `habitPeriodKg(occasionKg, formPer, chipPeriod)` helper |
| `src/lib/meat.test.ts` | Tests for `habitPeriodKg` |
| `src/components/ComparisonScale.tsx` | Period chip UI + pass mode/periodDays |
| `src/index.css` | Chip layout in chart header |
| `src/MeatApp.tsx` | Frequency mode wiring; period state; period-scaled chart kg |
| `src/components/ReceiptComparisons.tsx` | Accept mode + periodDays |
| `src/components/MeatReceipt.tsx` | Pass rate mode + period scale to coupon |
| `src/App.test.tsx` | Expect miles, not “months of average gas driving” |
| `src/MeatApp.test.tsx` | Frequency chart / chip expectations |
| `src/components/ReceiptComparisons.test.tsx` | Rate-mode coupon if needed |

---

### Task 1: `habitPeriodKg` helper (TDD)

**Files:**
- Modify: `src/lib/meat.ts`
- Modify: `src/lib/meat.test.ts`

- [ ] **Step 1: Write failing tests**

Add to `src/lib/meat.test.ts`:

```ts
import { habitPeriodKg } from './meat'

describe('habitPeriodKg', () => {
  test('week habit + week chip equals one occasion', () => {
    expect(habitPeriodKg(14.4, 'week', 'week')).toBeCloseTo(14.4, 5)
  })

  test('week habit + day chip is occasion / 7', () => {
    expect(habitPeriodKg(14.4, 'week', 'day')).toBeCloseTo(14.4 / 7, 5)
  })

  test('day habit + month chip is occasion × (365/12)', () => {
    expect(habitPeriodKg(3.7, 'day', 'month')).toBeCloseTo(3.7 * (365 / 12), 5)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bun run test src/lib/meat.test.ts`

Expected: FAIL — `habitPeriodKg` not exported / not defined.

- [ ] **Step 3: Implement helper**

In `src/lib/meat.ts`, add (near `occasionsPerYear`):

```ts
/** Days in a display period. Month = 365/12 everywhere. */
export const PERIOD_DAYS = {
  day: 1,
  week: 7,
  month: 365 / 12,
} as const

export type ChartPeriod = keyof typeof PERIOD_DAYS

/**
 * CO2e for one habit occurrence, scaled to the chart chip period.
 * formPer is the form frequency; chipPeriod is the Day/Week/Month control.
 */
export function habitPeriodKg(
  occasionKg: number,
  formPer: MeatPer,
  chipPeriod: ChartPeriod,
): number {
  const occasionsPerDay = occasionsPerYear(formPer) / 365
  return occasionKg * occasionsPerDay * PERIOD_DAYS[chipPeriod]
}
```

Export `occasionsPerYear` only if tests need it; otherwise keep it private and use via `habitPeriodKg`.

Note: `PERIOD_DAYS` may live in `comparison-scale.ts` instead if you prefer a single import for the chart — if so, import it from there in `meat.ts` rather than duplicating. **Do not define two different month lengths.**

- [ ] **Step 4: Run tests to verify they pass**

Run: `bun run test src/lib/meat.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/meat.ts src/lib/meat.test.ts
git commit -m "Add habitPeriodKg for comparison chart period scaling."
```

---

### Task 2: Strip period ladders + absolute-only catalog (TDD)

**Files:**
- Modify: `src/lib/comparison-scale.ts`
- Modify: `src/lib/comparison-scale.test.ts`
- Modify: `src/App.test.tsx` (expectation that currently requires “months of average gas driving”)

- [ ] **Step 1: Write / update failing tests**

Replace the vegan-weeks singular test and add absolute-mode assertions in `src/lib/comparison-scale.test.ts`:

```ts
test('absolute mode never uses average-period ladders', () => {
  for (const kg of [3.7, 14.4, 2500, 8000]) {
    const rows = pickDomainRows(kg)
    for (const row of rows) {
      expect(row.label.toLowerCase()).not.toMatch(
        /months of average|weeks of average|year of average|hot summer|diet coke a day/,
      )
      expect(row.id).not.toMatch(
        /gas-weeks|gas-months|gas-year|vegan-weeks|avg-months|avg-year|soda-year|ac-summer/,
      )
    }
  }
})

test('flight-scale transport row is gas miles', () => {
  const rows = pickDomainRows(2500)
  const transport = rows.find((r) => r.domain === 'transport')!
  expect(transport.id).toBe('transport:gas-miles')
  expect(transport.label.toLowerCase()).toMatch(/mile/)
  expect(transport.barFillKg / 2500).toBeGreaterThan(0.2)
  expect(transport.barFillKg / 2500).toBeLessThan(4)
})

test('excluding burgers and meals still yields a food row of vegan meals', () => {
  const rows = pickDomainRows(14.4, { excludeUnitIds: ['burgers', 'avg-meals'] })
  const food = rows.find((r) => r.domain === 'food')!
  expect(food.id).toBe('food:vegan-meals')
  expect(food.label.toLowerCase()).toMatch(/vegan meal/)
})
```

Update `src/App.test.tsx` comparison test — change the months assertion to miles:

```ts
expect(screen.getAllByText(/gas-car mile|miles in a gas|Driving ≈/i).length).toBeGreaterThan(0)
expect(screen.queryByText(/months of average gas driving/)).toBeNull()
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bun run test src/lib/comparison-scale.test.ts src/App.test.tsx`

Expected: FAIL on ladder / gas-miles assertions (ladders still present).

- [ ] **Step 3: Strip ladder units**

In `src/lib/comparison-scale.ts`:

- `transportUnits()`: keep only `gas-miles`.
- `foodUnits()`: keep `burgers`, `vegan-meals`, `avg-meals` only.
- `homeUnits()`: keep only `ac-hours`.
- `habitUnits()`: keep chatgpt, straw, soda, bottle activity units; remove `soda-year`.

Leave `pickDomainRows` signature unchanged in this task (still absolute-only behavior).

- [ ] **Step 4: Run tests to verify they pass**

Run: `bun run test src/lib/comparison-scale.test.ts src/App.test.tsx`

Expected: PASS (update any remaining tests that referenced `vegan-weeks` or ladder ids).

- [ ] **Step 5: Commit**

```bash
git add src/lib/comparison-scale.ts src/lib/comparison-scale.test.ts src/App.test.tsx
git commit -m "Drop average-period ladders from comparison units."
```

---

### Task 3: Rate mode in `pickDomainRows` (TDD)

**Files:**
- Modify: `src/lib/comparison-scale.ts`
- Modify: `src/lib/comparison-scale.test.ts`
- Optionally modify: `src/lib/format.ts` (if exporting `roundRateCount`)

- [ ] **Step 1: Write failing rate-mode tests**

```ts
test('rate mode labels are per day and fill matches period scale', () => {
  const scaleKg = 14.4 // one week of a weekly habit
  const periodDays = 7
  const rows = pickDomainRows(scaleKg, { mode: 'rate', periodDays })
  const transport = rows.find((r) => r.domain === 'transport')!
  expect(transport.label.toLowerCase()).toMatch(/a day/)
  expect(transport.label.toLowerCase()).toMatch(/mile/)
  expect(transport.barFillKg / scaleKg).toBeGreaterThan(0.2)
  expect(transport.barFillKg / scaleKg).toBeLessThan(4)
})

test('rate mode per-day labels stable when only periodDays changes with proportional scale', () => {
  const week = pickDomainRows(14.4, { mode: 'rate', periodDays: 7 })
  const day = pickDomainRows(14.4 / 7, { mode: 'rate', periodDays: 1 })
  expect(week.find((r) => r.domain === 'transport')!.label).toBe(
    day.find((r) => r.domain === 'transport')!.label,
  )
})

test('rate mode respects excludeUnitIds', () => {
  const rows = pickDomainRows(14.4, {
    mode: 'rate',
    periodDays: 7,
    excludeUnitIds: ['burgers', 'avg-meals'],
  })
  const food = rows.find((r) => r.domain === 'food')!
  expect(food.id).not.toMatch(/burgers|avg-meals/)
  expect(food.label.toLowerCase()).toMatch(/a day/)
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bun run test src/lib/comparison-scale.test.ts`

Expected: FAIL — `mode` ignored / labels lack “a day”.

- [ ] **Step 3: Implement rate mode**

Extend options and picking:

```ts
export type ComparisonMode = 'absolute' | 'rate'

export interface PickDomainRowsOptions {
  excludeUnitIds?: readonly string[]
  mode?: ComparisonMode
  /** Days in the bar period; required for mode === 'rate' (default 1 if omitted). */
  periodDays?: number
}
```

Add rate-friendly rounding (in `format.ts` or locally):

```ts
/** Like roundCount but allows values below 1 (e.g. 0.6 miles/day). */
export function roundRateCount(n: number): number {
  if (!(n > 0)) return 0
  if (n < 1) {
    const rounded = Math.round(n * 10) / 10
    return rounded > 0 ? rounded : Math.round(n * 100) / 100
  }
  if (n < 10) return Math.round(n * 10) / 10 // keep one decimal when helpful, or Math.round(n)
  return roundCount(n)
}
```

Prefer readable labels: for `n < 10` use at most one decimal; for integers use no trailing `.0`.

Rate label helpers (examples):

```ts
function approxRate(n: number, singular: string, plural = `${singular}s`): string {
  const count = roundRateCount(n)
  const formatted =
    count >= 10 ? String(roundCount(count)) : Number.isInteger(count) ? String(count) : count.toFixed(1)
  const noun = count === 1 ? singular : plural
  return `≈${formatted} ${noun} a day`
}
```

Wire `labelFor` for rate either by:

- adding optional `labelForRate?: (countPerDay: number) => string` on each `DomainUnit`, or
- a small map from unit id → rate labeler in `pickDomainRows`.

Recommended: add `labelForRate` next to `labelFor` on each remaining unit:

```ts
labelFor: (n) => `Driving ${approxUnits(n, 'gas-car mile')}`,
labelForRate: (n) => `Driving ${approxRate(n, 'mile')}`,
```

In `pickDomainRows` when `mode === 'rate'`:

```ts
const periodDays = options.periodDays ?? 1
const dailyKg = scaleKg / periodDays
// pickUnit against dailyKg (same band logic)
const { unit, count /* per day */, fillKg: dailyFill } = pickUnit(dailyKg, units)
// For rate, pickUnit's count uses roundCount — better: pick raw, then roundRateCount
```

Implement a `pickRateUnit(dailyKg, units)` that mirrors `pickUnit` but uses `roundRateCount` and allows counts `< 1` (do not force `Math.max(1, …)`).

```ts
const countPerDay = roundRateCount(dailyKg / unit.kgPerUnit)
const barFillKg = countPerDay * periodDays * unit.kgPerUnit
label: unit.labelForRate(countPerDay)
```

Default `mode` to `'absolute'` so hub/planes need no changes.

- [ ] **Step 4: Run tests to verify they pass**

Run: `bun run test src/lib/comparison-scale.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/comparison-scale.ts src/lib/comparison-scale.test.ts src/lib/format.ts
git commit -m "Add rate mode to comparison domain row picking."
```

---

### Task 4: Period chip on `ComparisonScale`

**Files:**
- Modify: `src/components/ComparisonScale.tsx`
- Modify: `src/index.css`
- Create or modify: a focused component test if the repo has `ComparisonScale` tests; otherwise cover via `MeatApp.test.tsx` in Task 5

- [ ] **Step 1: Extend props and render chip**

```tsx
import type { ChartPeriod } from '../lib/meat' // or from comparison-scale if PERIOD_DAYS lives there
import type { ComparisonMode } from '../lib/comparison-scale'

interface ComparisonScaleProps {
  scaleKg: number
  subject?: ComparisonSubject
  title?: string
  note?: string
  excludeUnitIds?: readonly string[]
  iceM2?: number
  showIce?: boolean
  mode?: ComparisonMode
  period?: ChartPeriod
  onPeriodChange?: (period: ChartPeriod) => void
  showPeriodChip?: boolean
}
```

Pass to picker:

```ts
const rows = pickDomainRows(scale, {
  excludeUnitIds,
  mode: mode ?? 'absolute',
  periodDays: period ? PERIOD_DAYS[period] : undefined,
})
```

Chip UI inside `.chart-card` header (top-right), only when `showPeriodChip`:

```tsx
<div className="chart-card-head">
  <p className="toggle-note">{note}</p>
  {showPeriodChip && period && onPeriodChange && (
    <div className="period-chip" role="group" aria-label="Comparison period">
      {(['day', 'week', 'month'] as const).map((p) => (
        <button
          key={p}
          type="button"
          className={period === p ? 'period-chip-btn is-active' : 'period-chip-btn'}
          aria-pressed={period === p}
          onClick={() => onPeriodChange(p)}
        >
          {p === 'day' ? 'Day' : p === 'week' ? 'Week' : 'Month'}
        </button>
      ))}
    </div>
  )}
</div>
```

Update default note when `mode === 'rate'`, e.g. `each row is a per-day rate; the chip sets how many days of tonnage the bars show`.

- [ ] **Step 2: CSS**

In `src/index.css`:

```css
.chart-card-head {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  justify-content: space-between;
  gap: 0.5rem 1rem;
  margin-bottom: 0.5rem;
}
.chart-card-head .toggle-note {
  margin: 0;
}
.period-chip {
  display: inline-flex;
  gap: 0.15rem;
}
.period-chip-btn {
  /* match existing quiet button language — no new purple/glow */
  font: inherit;
  font-size: 0.8rem;
  padding: 0.2rem 0.55rem;
  border: 1px solid var(--rule, currentColor);
  background: transparent;
  cursor: pointer;
}
.period-chip-btn.is-active {
  background: var(--ink);
  color: var(--paper, #fff);
}
```

Tune to existing tokens (`--ink`, borders) already used by the chart.

- [ ] **Step 3: Typecheck**

Run: `bun run typecheck`

Expected: PASS (call sites still optional props).

- [ ] **Step 4: Commit**

```bash
git add src/components/ComparisonScale.tsx src/index.css
git commit -m "Add period chip to comparison scale header."
```

---

### Task 5: Wire MeatApp frequency mode

**Files:**
- Modify: `src/MeatApp.tsx`
- Modify: `src/MeatApp.test.tsx`

- [ ] **Step 1: Write failing UI tests**

```ts
test('frequency habit shows per-day comparison labels and period chip', () => {
  window.history.replaceState(null, '', '/?type=hamburgers&n=4&per=week&bun=0')
  renderApp()
  expect(screen.getByRole('group', { name: /comparison period/i })).toBeDefined()
  expect(screen.getByRole('button', { name: /^week$/i })).toHaveAttribute('aria-pressed', 'true')
  expect(screen.getByText(/miles a day/i)).toBeDefined()
  expect(screen.queryByText(/months of average gas driving/i)).toBeNull()
  expect(screen.getByText(/this habit vs/i)).toBeDefined()
})

test('period chip day rescales subject kg but keeps per-day labels', () => {
  window.history.replaceState(null, '', '/?type=hamburgers&n=4&per=week&bun=0')
  renderApp()
  const weekLabel = screen.getByText(/miles a day/i).textContent
  fireEvent.click(screen.getByRole('button', { name: /^day$/i }))
  expect(screen.getByText(/miles a day/i).textContent).toBe(weekLabel)
})
```

Adapt selectors to whatever Testing Library helpers the file already uses (`toBeDefined` vs jest-dom). If `toHaveAttribute` is unavailable, assert `aria-pressed` via `getAttribute`.

- [ ] **Step 2: Run tests to verify they fail**

Run: `bun run test src/MeatApp.test.tsx`

Expected: FAIL — no chip / no per-day labels.

- [ ] **Step 3: Wire MeatApp**

```tsx
const [chartPeriod, setChartPeriod] = useState<ChartPeriod>(params.per ?? 'week')

useEffect(() => {
  if (params.per) setChartPeriod(params.per)
}, [params.per])

const frequency = Boolean(params.per)
const chartKg = frequency
  ? habitPeriodKg(impact.occasionKg, params.per!, chartPeriod)
  : impact.kgCO2e

// ComparisonScale:
<ComparisonScale
  scaleKg={chartKg}
  mode={frequency ? 'rate' : 'absolute'}
  showPeriodChip={frequency}
  period={frequency ? chartPeriod : undefined}
  onPeriodChange={setChartPeriod}
  title={frequency ? 'This habit vs. everything else' : 'This order vs. everything else'}
  note={
    frequency
      ? 'each row is a per-day rate — the chip sets how much tonnage the bars show'
      : undefined
  }
  subject={{
    label: frequency ? 'This habit' : 'This order',
    detail: /* keep existing habit/order detail copy */,
    kg: chartKg,
    sourceIds: ['meat', 'heller'],
  }}
  iceM2={impact.iceM2}
  showIce={impact.showIce}
  excludeUnitIds={...}
/>
```

Ice still uses annualised `impact` (unchanged).

- [ ] **Step 4: Run tests to verify they pass**

Run: `bun run test src/MeatApp.test.tsx`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/MeatApp.tsx src/MeatApp.test.tsx
git commit -m "Wire frequency comparison mode and period chip on meat."
```

---

### Task 6: Receipt coupon rate mode

**Files:**
- Modify: `src/components/ReceiptComparisons.tsx`
- Modify: `src/components/MeatReceipt.tsx`
- Modify: `src/components/ReceiptComparisons.test.tsx`

- [ ] **Step 1: Extend ReceiptComparisons**

```tsx
interface ReceiptComparisonsProps {
  scaleKg: number
  leafHref: string
  excludeUnitIds?: readonly string[]
  mode?: ComparisonMode
  periodDays?: number
}

const rows = pickDomainRows(scale, { excludeUnitIds, mode, periodDays })
```

- [ ] **Step 2: MeatReceipt passes period scale**

When `params.per`:

```tsx
const couponKg = habitPeriodKg(impact.occasionKg, params.per, params.per)
const periodDays = PERIOD_DAYS[params.per]

<ReceiptComparisons
  scaleKg={couponKg}
  mode="rate"
  periodDays={periodDays}
  leafHref={leafHref}
  excludeUnitIds={excludeUnitIds}
/>
```

When no `per`, keep `scaleKg={impact.kgCO2e}` absolute (default).

- [ ] **Step 3: Test**

```ts
test('frequency coupon rows use per-day labels', () => {
  render(
    <ReceiptComparisons
      scaleKg={14.4}
      leafHref="/is/meat/"
      mode="rate"
      periodDays={7}
      excludeUnitIds={['burgers', 'avg-meals']}
    />,
  )
  const labels = screen.getAllByText(/a day/i)
  expect(labels.length).toBeGreaterThan(0)
})
```

- [ ] **Step 4: Run tests**

Run: `bun run test src/components/ReceiptComparisons.test.tsx src/MeatApp.test.tsx`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/ReceiptComparisons.tsx src/components/MeatReceipt.tsx src/components/ReceiptComparisons.test.tsx
git commit -m "Use rate-mode comparison rows on frequency meat receipts."
```

---

### Task 7: Full regression + copy polish

**Files:**
- Modify as needed: `src/MeatApp.test.tsx`, `src/App.test.tsx`, sources blurb in `SourcesProvider.tsx` only if it still describes average-period ladders

- [ ] **Step 1: Run full suite**

Run: `bun run test`

Expected: PASS. Fix any stragglers (hub copy, sources methodology text mentioning “months of average driving”).

- [ ] **Step 2: Grep for dead ladder copy**

Run: `rg -n "months of average|weeks of average|32 miles/day|average gas driving" src`

Expected: no user-facing leftovers (comments in old specs/docs OK).

- [ ] **Step 3: Typecheck + commit**

```bash
bun run typecheck
git add -u
git commit -m "Polish comparison chart copy after absolute/rate split."
```

Only commit if there are real changes; skip empty commit.

---

## Self-review (plan vs spec)

| Spec requirement | Task |
|------------------|------|
| Absolute counts; no average ladders | Task 2 |
| Rate labels only when form has frequency | Tasks 3, 5 |
| Labels always per day | Task 3 |
| Chip Day/Week/Month; default = form `per` | Tasks 4, 5 |
| Chip only when frequency set | Task 5 |
| Flights/hub absolute | Task 2 + default mode |
| One catalog; multiply/divide | Tasks 2–3 |
| Period not in URL | Task 5 (local state) |
| Receipt uses form `per`, no chip | Task 6 |
| Ice stays annualised | Task 5 |
| Title not “one year of…” | Task 5 |
| Month = 365/12 | Task 1 |

No TBD placeholders. `PERIOD_DAYS` / `ChartPeriod` / `habitPeriodKg` / `mode` / `periodDays` naming is consistent across tasks.
