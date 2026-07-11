# Comparison Delight + Make-up Chips Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restore vivid analogies, domain color, Paris-year hub stacked subject, and header make-up chips that rewrite domain rows into relative abstain/switch stories — without growing scroll — on hub, planes, and meat.

**Architecture:** Shared `ComparisonScale` everywhere. New `paris-budget.ts` owns the 2030 year subject + slices. `comparison-scale.ts` gains vivid absolute units, `DOMAIN_COLORS`, makeup chip defs, and `pickMakeupRow`. Chip state lives in `ComparisonScale`; leaves/hub only pass subject + scale. Absolute/rate + period chip behavior is preserved.

**Tech Stack:** Vite 8, React 19, TypeScript, Vitest + Testing Library, existing CSS.

**Spec:** `docs/superpowers/specs/2026-07-11-comparison-delight-and-makeup-design.md`

---

## File map

| Path | Role |
|------|------|
| `src/lib/paris-budget.ts` | 2030 slice tonnes, `parisYearSubject()`, colors for slices |
| `src/lib/paris-budget.test.ts` | Slice sum / travel / food alignment tests |
| `src/lib/meat.ts` | `FOOD_BUDGET_TONNES_PER_YEAR` → `0.725` |
| `src/lib/meat.test.ts` | Update any food-budget assertions |
| `src/lib/site.ts` | Hub scale = Paris year kg (2500) |
| `src/lib/comparison-scale.ts` | Vivid units, `DOMAIN_COLORS`, makeup chips, `pickMakeupRow` |
| `src/lib/comparison-scale.test.ts` | Vivid pick + makeup math + no ladder ids |
| `src/components/ComparisonScale.tsx` | Stacked subject, domain fills, makeup chip strip |
| `src/components/ComparisonScale.test.tsx` | Chip rewrite / stacked subject (create if missing) |
| `src/index.css` | Domain color vars, stacked bar, makeup chips in header |
| `src/HubApp.tsx` | Paris subject + copy |
| `src/HubApp.test.tsx` | Hub Paris framing (create) |
| `src/MeatApp.test.tsx` / `src/App.test.tsx` | Chip presence / vivid labels as needed |
| `src/components/SourcesProvider.tsx` | Methodology blurb |

---

### Task 1: Paris year subject + food budget align (TDD)

**Files:**
- Create: `src/lib/paris-budget.ts`
- Create: `src/lib/paris-budget.test.ts`
- Modify: `src/lib/meat.ts`
- Modify: `src/lib/site.ts`
- Modify: `src/lib/meat.test.ts` (only if assertions break)

- [ ] **Step 1: Write failing tests**

Create `src/lib/paris-budget.test.ts`:

```ts
import { describe, expect, test } from 'vitest'
import { FOOD_BUDGET_TONNES_PER_YEAR } from './meat'
import {
  PARIS_2030_TOTAL_KG,
  PARIS_2030_SLICES,
  parisYearSubject,
} from './paris-budget'

describe('parisYearSubject', () => {
  test('total is 2.5 t and slices sum to it', () => {
    expect(PARIS_2030_TOTAL_KG).toBe(2500)
    const sum = PARIS_2030_SLICES.reduce((s, x) => s + x.kg, 0)
    expect(sum).toBeCloseTo(2500, 5)
    const subject = parisYearSubject()
    expect(subject.kg).toBe(2500)
    expect(subject.slices?.length).toBe(6)
  })

  test('travel slice is 0.425 t; nutrition matches food budget constant', () => {
    const travel = PARIS_2030_SLICES.find((s) => s.id === 'travel')!
    const food = PARIS_2030_SLICES.find((s) => s.id === 'food')!
    expect(travel.kg).toBeCloseTo(425, 5)
    expect(food.kg).toBeCloseTo(FOOD_BUDGET_TONNES_PER_YEAR * 1000, 5)
    expect(FOOD_BUDGET_TONNES_PER_YEAR).toBeCloseTo(0.725, 5)
  })
})
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `bun run test src/lib/paris-budget.test.ts`

Expected: FAIL — module / exports missing; and/or food budget still 0.775.

- [ ] **Step 3: Implement**

Create `src/lib/paris-budget.ts` (own the slice types here; `ComparisonScale` imports them in Task 5 — no import from components into lib):

```ts
export interface SubjectSlice {
  id: string
  label: string
  kg: number
  /** Hex or CSS color — align with --domain-* in Task 2 */
  color: string
  sourceIds?: string[]
}

export interface ParisYearSubject {
  label: string
  detail: string
  kg: number
  sourceIds: string[]
  slices: SubjectSlice[]
}

/** 2030 total lifestyle target, kg CO2e. */
export const PARIS_2030_TOTAL_KG = 2500

/**
 * Indicative 2030 domain shares (1.5-Degree Lifestyles / Annex D family):
 * food 29%, housing 31%, mobility 17%, goods 10%, services 8%, leisure 4%.
 */
export const PARIS_2030_SLICES: SubjectSlice[] = [
  { id: 'food', label: 'Food', kg: 725, color: '#5a7a4a', sourceIds: ['budgets'] },
  { id: 'housing', label: 'Housing', kg: 775, color: '#b07900', sourceIds: ['budgets'] },
  { id: 'travel', label: 'Travel', kg: 425, color: '#2a78d6', sourceIds: ['budgets'] },
  { id: 'goods', label: 'Goods', kg: 250, color: '#7a5a8a', sourceIds: ['budgets'] },
  { id: 'services', label: 'Services', kg: 200, color: '#6a6a7a', sourceIds: ['budgets'] },
  { id: 'leisure', label: 'Leisure', kg: 100, color: '#8a6a5a', sourceIds: ['budgets'] },
]

export function parisYearSubject(): ParisYearSubject {
  return {
    label: 'One person’s 2030 climate year',
    detail:
      'indicative split of the ≈2.5 t CO₂e/yr 1.5 °C lifestyle target — shares are not a treaty quota',
    kg: PARIS_2030_TOTAL_KG,
    sourceIds: ['budgets', 'paris'],
    slices: PARIS_2030_SLICES,
  }
}
```

In `src/lib/meat.ts`, change:

```ts
export const FOOD_BUDGET_TONNES_PER_YEAR = 0.725
```

In `src/lib/site.ts`:

```ts
/** Default chart scale on the hub: 2030 Paris-aligned personal year (kg CO2e). */
export const HUB_DEFAULT_SCALE_KG = 2500
```

If `ComparisonSubject` import would cycle, keep `ParisYearSubject` local until Task 5 unifies types in `comparison-scale.ts` or a tiny `src/lib/comparison-subject.ts`. Prefer exporting `SubjectSlice` / subject interface from `src/lib/comparison-subject.ts` if needed to avoid cycles.

- [ ] **Step 4: Run tests to verify they pass**

Run: `bun run test src/lib/paris-budget.test.ts src/lib/meat.test.ts`

Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/lib/paris-budget.ts src/lib/paris-budget.test.ts src/lib/meat.ts src/lib/site.ts src/lib/meat.test.ts
git commit -m "Add Paris 2030 year subject and align food budget to 0.725 t."
```

---

### Task 2: Domain colors (CSS + export)

**Files:**
- Modify: `src/lib/comparison-scale.ts`
- Modify: `src/index.css`
- Modify: `src/lib/comparison-scale.test.ts`

- [ ] **Step 1: Write failing test**

Add to `src/lib/comparison-scale.test.ts`:

```ts
import { DOMAIN_COLORS, pickDomainRows } from './comparison-scale'

test('each domain has a distinct color token', () => {
  expect(DOMAIN_COLORS.transport).toMatch(/^#|var\(/)
  expect(DOMAIN_COLORS.food).not.toBe(DOMAIN_COLORS.transport)
  expect(DOMAIN_COLORS.home).not.toBe(DOMAIN_COLORS.food)
  expect(DOMAIN_COLORS.habits).not.toBe(DOMAIN_COLORS.home)
})
```

- [ ] **Step 2: Run test to verify it fails**

Run: `bun run test src/lib/comparison-scale.test.ts -t "distinct color"`

Expected: FAIL — `DOMAIN_COLORS` not exported.

- [ ] **Step 3: Implement colors**

In `src/lib/comparison-scale.ts`:

```ts
/** Stable domain fills — keep in sync with --domain-* in index.css and paris slices. */
export const DOMAIN_COLORS: Record<string, string> = {
  transport: 'var(--domain-transport)',
  food: 'var(--domain-food)',
  home: 'var(--domain-home)',
  habits: 'var(--domain-habits)',
}
```

In `src/index.css` `:root`, add (CVD-friendly, reuse old chart hues):

```css
  --domain-transport: #2a78d6;
  --domain-food: #5a7a4a;
  --domain-home: #b07900;
  --domain-habits: #a63d2f;
```

Update `PARIS_2030_SLICES` colors in `paris-budget.ts` to match: travel→transport blue, food→food green, housing→home gold, goods/services/leisure→habits brick or close variants of `--domain-habits`.

- [ ] **Step 4: Run tests**

Run: `bun run test src/lib/comparison-scale.test.ts -t "distinct color"`

Expected: PASS (if testing `var(--domain-…)` strings, adjust assertion to `toContain('domain')`).

- [ ] **Step 5: Commit**

```bash
git add src/lib/comparison-scale.ts src/lib/comparison-scale.test.ts src/index.css src/lib/paris-budget.ts
git commit -m "Add domain color tokens for comparison rows and Paris slices."
```

---

### Task 3: Vivid absolute unit catalog (TDD)

**Files:**
- Modify: `src/lib/comparison-scale.ts`
- Modify: `src/lib/comparison-scale.test.ts`

- [ ] **Step 1: Write failing tests**

Add to `src/lib/comparison-scale.test.ts`:

```ts
test('paris-year transport prefers tanks or coast drives over absurd mile counts', () => {
  const rows = pickDomainRows(2500)
  const transport = rows.find((r) => r.domain === 'transport')!
  expect(transport.id).toMatch(/gas-tanks|coast-drives|gas-miles/)
  expect(transport.label.toLowerCase()).not.toMatch(/average gas driving/)
  // Prefer not millions of miles: count should be friendly
  expect(transport.count).toBeLessThan(200)
})

test('flight-scale transport still readable', () => {
  const transport = pickDomainRows(2500).find((r) => r.domain === 'transport')!
  expect(transport.barFillKg / 2500).toBeGreaterThan(0.2)
  expect(transport.barFillKg / 2500).toBeLessThan(4)
})

test('absolute mode never uses average-period ladders', () => {
  const rows = pickDomainRows(2500)
  const ids = rows.map((r) => r.id)
  expect(ids.join(' ')).not.toMatch(/gas-weeks|gas-months|gas-year|vegan-weeks|avg-months|avg-year|soda-year|ac-summer/)
})
```

Keep existing burger-scale / rate-mode tests green.

- [ ] **Step 2: Run tests to verify new ones fail or need catalog**

Run: `bun run test src/lib/comparison-scale.test.ts`

Expected: FAIL on paris-year transport count/id until vivid units exist (or pass weakly if only gas-miles — tighten so `gas-miles` with count ≥ 200 fails).

- [ ] **Step 3: Expand unit catalogs**

In `transportUnits()` append after `gas-miles` (order = preference for smaller scales first):

```ts
{
  id: 'gas-tanks',
  kgPerUnit: 12 * 8.9, // ~106.8 kg — EPA ≈8.9 kg CO2/gal × 12 gal
  unitLabel: '12-gallon tanks of gasoline',
  labelFor: (n) => `Burning ${approxUnits(n, 'tank of gas', 'tanks of gas')}`,
  labelForRate: (n) => `Burning ${approxRate(n, 'tank of gas', 'tanks of gas')}`,
  sourceIds: gas.sourceIds,
  detail: 'EPA: ≈8.9 kg CO₂ per gallon; 12-gallon tank',
},
{
  id: 'coast-drives',
  kgPerUnit: 2790 * 0.4,
  unitLabel: 'New York → L.A. drives in a gas car',
  labelFor: (n) => `Driving NYC → LA ${approxUnits(n, 'time')}`,
  labelForRate: (n) => `Driving NYC → LA ${approxRate(n, 'time')}`,
  sourceIds: gas.sourceIds,
  detail: '≈2,790 mi × EPA ≈400 g CO₂/mi',
},
```

In `homeUnits()` append after `ac-hours`:

```ts
{
  id: 'hot-showers',
  kgPerUnit: 1.7, // from existing reference-data analogy
  unitLabel: 'hot showers',
  labelFor: (n) => `${approxUnits(n, 'hot shower')}`,
  labelForRate: (n) => `${approxRate(n, 'hot shower')}`,
  sourceIds: ac.sourceIds, // or grid — match reference-data showers source if distinct
  detail: '≈1.7 kg CO₂e per shower (existing site factor)',
},
{
  id: 'ac-summer-hours',
  kgPerUnit: 800 * 1.1, // one hot summer of hours as a countable block
  unitLabel: 'hot summers of central A/C (≈800 h)',
  labelFor: (n) =>
    n === 1 ? '≈800 hours of central A/C (a hot summer)' : `${approxUnits(n, 'hot summer')} of central A/C`,
  labelForRate: (n) => `${approxRate(n * 800, 'hour')} of central A/C`, // awkward — prefer absolute-only:
},
```

For units that are nonsense as rates, either omit `labelForRate` by making rate mode skip them (filter `unit.rateOk !== false`) **or** give a sensible per-day form. Spec: large one-shot units may be absolute-only.

Minimal approach — add optional flag:

```ts
/** When false, skip this unit in rate mode. Default true. */
rateOk?: boolean
```

Set `rateOk: false` on `coast-drives`, `gas-tanks` (optional — tanks/day can work), `ac-summer-hours`.

Filter in `pickDomainRows` rate branch: `units.filter(u => u.rateOk !== false)`.

Do **not** reintroduce `gas-weeks`, `gas-months`, `avg-year`, etc.

- [ ] **Step 4: Run tests**

Run: `bun run test src/lib/comparison-scale.test.ts`

Expected: PASS (update flight-scale test if it still requires `gas-miles` id — allow tanks/coast).

- [ ] **Step 5: Commit**

```bash
git add src/lib/comparison-scale.ts src/lib/comparison-scale.test.ts
git commit -m "Expand comparison units with concrete vivid ladders."
```

---

### Task 4: Make-up chip defs + `pickMakeupRow` (TDD)

**Files:**
- Modify: `src/lib/comparison-scale.ts`
- Modify: `src/lib/comparison-scale.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
import { listMakeupChips, pickMakeupRow } from './comparison-scale'

test('Drive less abstain covers subject with gas miles', () => {
  const chip = listMakeupChips().find((c) => c.id === 'drive-less')!
  const row = pickMakeupRow(40, chip) // 40 kg ≈ 100 gas miles
  expect(row.domain).toBe('transport')
  expect(row.label.toLowerCase()).toMatch(/skip|give up|drive less|fewer/)
  expect(row.count).toBeGreaterThan(50)
  expect(row.barFillKg).toBeGreaterThan(20)
})

test('Go EV switch uses gas−EV delta', () => {
  const chip = listMakeupChips().find((c) => c.id === 'go-ev')!
  const row = pickMakeupRow(30, chip) // 30 / 0.3 = 100 miles switched
  expect(row.count).toBeCloseTo(100, -1) // friendly round
  expect(row.label.toLowerCase()).toMatch(/ev/)
})

test('switch chips with non-positive delta are omitted from list', () => {
  expect(listMakeupChips().every((c) => c.kind === 'abstain' || c.dirtyKgPerUnit > (c.cleanKgPerUnit ?? 0))).toBe(
    true,
  )
})

test('rate mode makeup labels are per day; bar scales with periodDays', () => {
  const chip = listMakeupChips().find((c) => c.id === 'drive-less')!
  const week = pickMakeupRow(70, chip, { mode: 'rate', periodDays: 7 })
  const day = pickMakeupRow(10, chip, { mode: 'rate', periodDays: 1 })
  expect(week.label).toBe(day.label)
  expect(week.barFillKg / day.barFillKg).toBeCloseTo(7, 5)
})
```

- [ ] **Step 2: Run tests — expect FAIL**

Run: `bun run test src/lib/comparison-scale.test.ts -t "Drive less|Go EV|makeup"`

- [ ] **Step 3: Implement makeup**

Add to `src/lib/comparison-scale.ts`:

```ts
export type MakeupKind = 'abstain' | 'switch'

export interface MakeupChipDef {
  id: string
  domain: 'transport' | 'food' | 'home' | 'habits'
  label: string // chip button text
  kind: MakeupKind
  dirtyKgPerUnit: number
  cleanKgPerUnit?: number
  unitLabel: string
  labelFor: (count: number) => string
  labelForRate: (countPerDay: number) => string
  detail: string
  sourceIds: string[]
}

export function listMakeupChips(): MakeupChipDef[] {
  const gas = ACTIVITIES.find((a) => a.id === 'gas-car')!
  const ev = ACTIVITIES.find((a) => a.id === 'ev')!
  const avg = ACTIVITIES.find((a) => a.id === 'diet-average')!
  const vegan = ACTIVITIES.find((a) => a.id === 'diet-vegan')!
  const ac = ACTIVITIES.find((a) => a.id === 'ac')!
  const soda = ACTIVITIES.find((a) => a.id === 'soda')!

  const chips: MakeupChipDef[] = [
    {
      id: 'drive-less',
      domain: 'transport',
      label: 'Drive less',
      kind: 'abstain',
      dirtyKgPerUnit: gas.kgPerUnit,
      unitLabel: 'gas-car miles skipped',
      labelFor: (n) => `Skip driving ${approxUnits(n, 'gas-car mile')}`,
      labelForRate: (n) => `Skip driving ${approxRate(n, 'mile')}`,
      detail: gas.basis,
      sourceIds: gas.sourceIds,
    },
    {
      id: 'go-ev',
      domain: 'transport',
      label: 'Go EV',
      kind: 'switch',
      dirtyKgPerUnit: gas.kgPerUnit,
      cleanKgPerUnit: ev.kgPerUnit,
      unitLabel: 'miles switched to an EV',
      labelFor: (n) => `Switch ${approxUnits(n, 'mile')} to an EV`,
      labelForRate: (n) => `Switch ${approxRate(n, 'mile')} to an EV`,
      detail: `${gas.basis}; EV ${ev.basis}`,
      sourceIds: [...gas.sourceIds, ...ev.sourceIds],
    },
    {
      id: 'eat-plants',
      domain: 'food',
      label: 'Eat plants',
      kind: 'switch',
      dirtyKgPerUnit: avg.kgPerUnit,
      cleanKgPerUnit: vegan.kgPerUnit,
      unitLabel: 'meals swapped to vegan',
      labelFor: (n) => `Swap ${approxUnits(n, 'meal')} to vegan`,
      labelForRate: (n) => `Swap ${approxRate(n, 'meal')} to vegan`,
      detail: 'average-diet meal → vegan meal (Scarborough)',
      sourceIds: avg.sourceIds,
    },
    {
      id: 'sweat-it-out',
      domain: 'home',
      label: 'Sweat it out',
      kind: 'abstain',
      dirtyKgPerUnit: ac.kgPerUnit,
      unitLabel: 'A/C hours skipped',
      labelFor: (n) => `Skip ${approxUnits(n, 'hour')} of central A/C`,
      labelForRate: (n) => `Skip ${formatRateCount(n, 'hour')} of central A/C a day`,
      detail: ac.basis,
      sourceIds: ac.sourceIds,
    },
    {
      id: 'skip-soda',
      domain: 'habits',
      label: 'Skip the soda',
      kind: 'abstain',
      dirtyKgPerUnit: soda.kgPerUnit,
      unitLabel: 'Diet Cokes skipped',
      labelFor: (n) => `Skip ${approxUnits(n, 'can of Diet Coke', 'cans of Diet Coke')}`,
      labelForRate: (n) => `Skip ${approxRate(n, 'can of Diet Coke', 'cans of Diet Coke')}`,
      detail: soda.basis,
      sourceIds: soda.sourceIds,
    },
  ]

  return chips.filter(
    (c) => c.kind === 'abstain' || (c.cleanKgPerUnit != null && c.dirtyKgPerUnit > c.cleanKgPerUnit),
  )
}

export function pickMakeupRow(
  scaleKg: number,
  chip: MakeupChipDef,
  options: { mode?: ComparisonMode; periodDays?: number } = {},
): DomainRow {
  const mode = options.mode ?? 'absolute'
  const delta =
    chip.kind === 'switch' ? chip.dirtyKgPerUnit - (chip.cleanKgPerUnit ?? 0) : chip.dirtyKgPerUnit
  if (!(delta > 0) || !(scaleKg > 0)) {
    return {
      id: `${chip.domain}:makeup:${chip.id}`,
      domain: chip.domain,
      label: chip.labelFor(0),
      detail: chip.detail,
      barFillKg: 0,
      count: 0,
      unitLabel: chip.unitLabel,
      sourceIds: chip.sourceIds,
    }
  }

  if (mode === 'rate') {
    const rawPeriodDays = options.periodDays ?? 1
    const periodDays = rawPeriodDays > 0 ? rawPeriodDays : 1
    const dailyKg = scaleKg / periodDays
    const raw = dailyKg / delta
    const countPerDay = roundRateCount(raw)
    const dailyFill = countPerDay * delta
    return {
      id: `${chip.domain}:makeup:${chip.id}`,
      domain: chip.domain,
      label: chip.labelForRate(countPerDay),
      detail: chip.detail,
      barFillKg: dailyFill * periodDays,
      count: countPerDay,
      unitLabel: chip.unitLabel,
      sourceIds: chip.sourceIds,
    }
  }

  const raw = scaleKg / delta
  const count = Math.max(1, roundCount(raw))
  const fillKg = count * delta
  return {
    id: `${chip.domain}:makeup:${chip.id}`,
    domain: chip.domain,
    label: chip.labelFor(count),
    detail: chip.detail,
    barFillKg: fillKg,
    count,
    unitLabel: chip.unitLabel,
    sourceIds: chip.sourceIds,
  }
}
```

Tune test expectations to whatever rounding `roundCount` / `roundRateCount` produce.

- [ ] **Step 4: Run tests — PASS**

Run: `bun run test src/lib/comparison-scale.test.ts`

- [ ] **Step 5: Commit**

```bash
git add src/lib/comparison-scale.ts src/lib/comparison-scale.test.ts
git commit -m "Add make-up chip definitions and pickMakeupRow."
```

---

### Task 5: ComparisonScale — stacked subject + domain-colored bars

**Files:**
- Modify: `src/components/ComparisonScale.tsx`
- Create: `src/components/ComparisonScale.test.tsx` (if none)
- Modify: `src/index.css`

- [ ] **Step 1: Extend subject type + failing UI test**

Update `ComparisonSubject` in `ComparisonScale.tsx` (or shared `comparison-subject.ts`):

```ts
import type { SubjectSlice } from '../lib/paris-budget'
// or define SubjectSlice locally / shared

export interface ComparisonSubject {
  label: string
  detail: string
  kg: number
  sourceIds?: string[]
  slices?: SubjectSlice[]
}
```

Test (render with slices):

```tsx
import { render, screen } from '@testing-library/react'
import { ComparisonScale } from './ComparisonScale'
import { parisYearSubject } from '../lib/paris-budget'
import { SourcesProvider } from './SourcesProvider' // if Cite needs it

test('renders stacked subject slices for Paris year', () => {
  const subject = parisYearSubject()
  render(
    <SourcesProvider>
      <ComparisonScale scaleKg={subject.kg} subject={subject} title="Paris year" />
    </SourcesProvider>,
  )
  expect(screen.getByText(/2030 climate year|Paris|2\.5/i)).toBeTruthy()
  // slices present as segments
  expect(document.querySelectorAll('.bar-seg.subject-slice').length).toBe(6)
})
```

Wrap with whatever provider existing tests use for `Cite`.

- [ ] **Step 2: Run — FAIL**

Run: `bun run test src/components/ComparisonScale.test.tsx`

- [ ] **Step 3: Implement stacked subject + domain fills**

Subject bar when `subject.slices?.length`:

```tsx
<div className="bar-h-track">
  {subject.slices.map((slice) => (
    <div
      key={slice.id}
      className="bar-seg subject-slice"
      style={{
        width: `${(slice.kg / subject.kg) * 100}%`,
        background: slice.color,
      }}
      onMouseEnter={(e) =>
        show(e, `${slice.label}: ${formatBarValue(slice.kg)} — indicative share of a 2030 1.5 °C year`)
      }
      onMouseLeave={hide}
    />
  ))}
</div>
```

Else keep solid `var(--cost)`.

Comparison rows:

```tsx
style={{ width: `${pct}%`, background: DOMAIN_COLORS[row.domain] ?? 'var(--ink)' }}
```

CSS: ensure `.bar-h-track` flex/row layout already stacks segments horizontally (it does for multi-seg). Confirm `.subject-slice` doesn't force square ends badly.

- [ ] **Step 4: Tests PASS**

- [ ] **Step 5: Commit**

```bash
git add src/components/ComparisonScale.tsx src/components/ComparisonScale.test.tsx src/index.css
git commit -m "Render stacked Paris subject and domain-colored comparison bars."
```

---

### Task 6: ComparisonScale — make-up chip strip

**Files:**
- Modify: `src/components/ComparisonScale.tsx`
- Modify: `src/components/ComparisonScale.test.tsx`
- Modify: `src/index.css`

- [ ] **Step 1: Failing interaction test**

```tsx
import userEvent from '@testing-library/user-event' // or fireEvent

test('Drive less chip rewrites transport row; toggle restores', async () => {
  const user = userEvent.setup()
  render(
    <SourcesProvider>
      <ComparisonScale
        scaleKg={40}
        subject={{ label: 'Test', detail: '', kg: 40 }}
        title="Test"
      />
    </SourcesProvider>,
  )
  const chip = screen.getByRole('button', { name: /drive less/i })
  const before = document.body.textContent
  await user.click(chip)
  expect(document.body.textContent).toMatch(/skip driving/i)
  expect(chip).toHaveAttribute('aria-pressed', 'true')
  await user.click(chip)
  expect(chip).toHaveAttribute('aria-pressed', 'false')
  // transport analogy back (miles / tanks / etc.)
  expect(document.body.textContent).toMatch(/driving|tank|nyc/i)
  void before
})
```

If `@testing-library/user-event` is not installed, use `fireEvent.click`.

- [ ] **Step 2: Run — FAIL**

- [ ] **Step 3: Implement chip UI + row merge**

State: `Record<string, string | null>` mapping `domain → active chip id`.

```tsx
const [makeupByDomain, setMakeupByDomain] = useState<Record<string, string | null>>({})
const chips = listMakeupChips()

const rows = pickDomainRows(...).map((row) => {
  const chipId = makeupByDomain[row.domain]
  if (!chipId) return row
  const chip = chips.find((c) => c.id === chipId)
  if (!chip) return row
  return pickMakeupRow(scale, chip, { mode, periodDays: period ? PERIOD_DAYS[period] : undefined })
})
```

Header strip (always show on this chart — hub/planes/meat):

```tsx
<div className="makeup-chip" role="group" aria-label="Make up for it">
  {chips.map((c) => {
    const pressed = makeupByDomain[c.domain] === c.id
    return (
      <button
        key={c.id}
        type="button"
        className={pressed ? 'makeup-chip-btn is-active' : 'makeup-chip-btn'}
        aria-pressed={pressed}
        onClick={() =>
          setMakeupByDomain((prev) => ({
            ...prev,
            [c.domain]: pressed ? null : c.id, // one chip per domain
          }))
        }
      >
        {c.label}
      </button>
    )
  })}
</div>
```

Place in `chart-card-head` under note / beside period chip. CSS mirror `.period-chip` with a second row if needed — **do not add a new page section**. Allow wrap; keep compact padding.

Default note when makeup present: mention chips briefly, e.g. absolute note + “tap a chip to see what would make up for it.”

- [ ] **Step 4: Tests PASS** + full `bun run test`

- [ ] **Step 5: Commit**

```bash
git add src/components/ComparisonScale.tsx src/components/ComparisonScale.test.tsx src/index.css
git commit -m "Add make-up chips that rewrite comparison domain rows."
```

---

### Task 7: Wire HubApp to Paris subject

**Files:**
- Modify: `src/HubApp.tsx`
- Create: `src/HubApp.test.tsx`

- [ ] **Step 1: Failing hub test**

```tsx
import { render, screen } from '@testing-library/react'
import { HubApp } from './HubApp'
import { SourcesProvider } from './components/SourcesProvider'

test('hub uses Paris year scale not hamburger', () => {
  render(
    <SourcesProvider>
      <HubApp />
    </SourcesProvider>,
  )
  expect(screen.queryByText(/scale of one hamburger/i)).toBeNull()
  expect(screen.getByText(/2030|climate year|1\.5/i)).toBeTruthy()
  expect(document.querySelectorAll('.bar-seg.subject-slice').length).toBe(6)
  expect(screen.getByRole('button', { name: /drive less/i })).toBeTruthy()
})
```

- [ ] **Step 2: Run — FAIL**

- [ ] **Step 3: Wire HubApp**

```tsx
import { parisYearSubject } from './lib/paris-budget'
import { HUB_DEFAULT_SCALE_KG, MEAT_PATH, PLANES_PATH } from './lib/site'

export function HubApp() {
  const subject = parisYearSubject()
  return (
    <div className="wrap">
      <header className="hub-head">
        <SiteHeadline />
        <p className="lede">
          One person’s 2030 1.5 °C year on one bar — then ordinary life, and what you’d give up to
          match it.
        </p>
        <nav className="hub-nav" aria-label="Leaf tools">
          <a href={PLANES_PATH}>How bad is a flight?</a>
          <a href={MEAT_PATH}>How bad is a burger?</a>
        </nav>
      </header>

      <ComparisonScale
        scaleKg={HUB_DEFAULT_SCALE_KG}
        subject={subject}
        title="A Paris-aligned year"
        note="stacked slices are indicative domain shares of ≈2.5 t/yr; rows compare the whole year; chips rewrite a row into a make-up story"
      />
      …
    </div>
  )
}
```

Planes/meat already render `ComparisonScale` — chips appear automatically from Task 6. No prop required unless you add `showMakeupChips` defaulting true.

- [ ] **Step 4: PASS**

Run: `bun run test src/HubApp.test.tsx`

- [ ] **Step 5: Commit**

```bash
git add src/HubApp.tsx src/HubApp.test.tsx
git commit -m "Point the hub chart at a Paris 2030 year subject."
```

---

### Task 8: Copy polish + regression

**Files:**
- Modify: `src/components/SourcesProvider.tsx`
- Modify: `src/App.test.tsx` / `src/MeatApp.test.tsx` if copy or vivid labels break assertions
- Modify: `src/lib/site.test.ts` only if it asserted 3.7

- [ ] **Step 1: Update methodology blurb**

In SourcesProvider comparison bullet, describe: Paris stacked hub subject; vivid concrete units; domain colors; make-up chips (abstain/switch); absolute vs rate unchanged; food allowance 0.725 t.

- [ ] **Step 2: Full test suite**

Run: `bun run test`

Fix any failures (App.test may still look for hamburger-scale language only on meat/planes — hub is separate entry).

- [ ] **Step 3: Manual scroll check**

Run: `bun run digichem` or `bun run dev` from worktree — confirm hub/planes/meat chart-card height did not gain a new section; chips wrap inside header.

- [ ] **Step 4: Commit**

```bash
git add src/components/SourcesProvider.tsx src/App.test.tsx src/MeatApp.test.tsx
git commit -m "Polish methodology copy after delight and make-up chips."
```

---

## Spec coverage checklist

| Spec requirement | Task |
|---|---|
| Paris hub subject 2.5 t + stacked slices | 1, 5, 7 |
| Food budget 0.725 | 1 |
| Vivid absolute units, no average ladders | 3 |
| Domain colors | 2, 5 |
| Make-up chips rewrite rows, no progress meter | 4, 6 |
| Absolute/rate + period preserved | 4 rate tests, 6 wiring |
| Hub + planes + meat same chart | 6 default chips, 7 hub |
| No scroll growth | 6 CSS in header, 8 manual check |
| Methodology copy | 8 |
| Receipt coupon unchanged | (no task — leave alone) |

## Type consistency

- `SubjectSlice` / subject `slices` from Task 1 used in Task 5–7
- `MakeupChipDef`, `listMakeupChips`, `pickMakeupRow` from Task 4 used in Task 6
- `DOMAIN_COLORS` from Task 2 used in Task 5
- `HUB_DEFAULT_SCALE_KG = 2500` from Task 1 used in Task 7
- `FOOD_BUDGET_TONNES_PER_YEAR = 0.725` aligned with food slice kg 725
