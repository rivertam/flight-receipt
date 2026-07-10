# howbad.org hub + leaves Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship howbad.org as a multi-page static site: hub chart at `/`, flight leaf at `/are/planes/`, meat leaf at `/is/meat/`, with Cloudflare 301 aliases documented.

**Architecture:** Vite MPA (three HTML entries, shared React libs). Comparison chart driven by `scaleKg` + domain row pickers. Cloudflare handles host/path redirects only.

**Tech Stack:** Vite 8, React 19, TypeScript, Vitest, Cloudflare Pages (config as docs, not wrangler unless already present).

**Spec:** `docs/superpowers/specs/2026-07-10-howbad-org-hub-and-leaves-design.md`

---

## File map

| Path | Role |
|------|------|
| `vite.config.ts` | MPA inputs, `base: '/'`, `outDir: 'dist'` |
| `index.html` | Hub shell |
| `are/planes/index.html` | Flight shell |
| `is/meat/index.html` | Meat shell |
| `src/hub-main.tsx` | Hub entry |
| `src/planes-main.tsx` | Flight entry (replace root `main.tsx` usage) |
| `src/meat-main.tsx` | Meat entry |
| `src/HubApp.tsx` | Hub page |
| `src/App.tsx` | Flight page (path/canonical updates) |
| `src/MeatApp.tsx` | Meat page |
| `src/lib/site.ts` | Canonical origin, path helpers, share URL builders |
| `src/lib/comparison-scale.ts` | Domain strategies: `pickDomainRows(scaleKg)` |
| `src/lib/meat.ts` | Burger impact math + URL parse |
| `src/lib/meat.test.ts` | Meat math tests |
| `src/lib/comparison-scale.test.ts` | Domain picker tests |
| `src/components/ComparisonScale.tsx` | Shared chart UI (evolves from FlightScale) |
| `src/components/MeatForm.tsx` | Meat form |
| `src/components/MeatReceipt.tsx` | Meat receipt |
| `src/components/FlightScale.tsx` | Delete after ComparisonScale replaces it |
| `hub/index.html` | Delete after React hub lands |
| `package.json` | Drop `cp hub/index.html`; build is plain vite |
| `README.md` | New URLs + Cloudflare checklist |
| `docs/cloudflare-redirects.md` | Dashboard click-path for redirects |

---

### Task 1: Site constants + meat math (TDD)

**Files:**
- Create: `src/lib/site.ts`, `src/lib/meat.ts`, `src/lib/meat.test.ts`
- Modify: `src/lib/sources.ts` (add Heller/burger sources if missing)

- [ ] **Step 1: Failing meat tests**

```ts
// src/lib/meat.test.ts
import { describe, expect, test } from 'vitest'
import { burgerImpact, parseMeatParams, ICE_OMIT_BELOW_M2 } from './meat'

test('default quarter-pound beef patty is ~3.7 kg', () => {
  const i = burgerImpact({ n: 1, sizeG: 113, patty: 'beef', cheese: false, bacon: false })
  expect(i.kgCO2e).toBeCloseTo(3.7, 1)
  expect(i.lines.find((l) => l.id === 'methane')!.kg).toBeGreaterThan(i.lines.find((l) => l.id === 'feed')!.kg)
})

test('sea ice omitted below threshold for single burger', () => {
  const i = burgerImpact({ n: 1, sizeG: 113, patty: 'beef', cheese: false, bacon: false })
  expect(i.iceM2).toBeLessThan(ICE_OMIT_BELOW_M2)
  expect(i.showIce).toBe(false)
})

test('parseMeatParams reads n and per', () => {
  const p = parseMeatParams(new URLSearchParams('type=hamburgers&n=2&per=week'))
  expect(p).toEqual(expect.objectContaining({ n: 2, per: 'week', type: 'hamburgers' }))
})
```

- [ ] **Step 2: Run tests — expect FAIL**

`bun run test src/lib/meat.test.ts`

- [ ] **Step 3: Implement `site.ts` and `meat.ts`**

`site.ts`: `CANONICAL_ORIGIN = 'https://howbad.org'`, `planesPath = '/are/planes/'`, `meatPath = '/is/meat/'`, `planesShareUrl(params)`, `meatShareUrl(params)`.

`meat.ts`:
- Intensities: beef 32.7 kg/kg, plant ~3.54 kg/kg (0.4/0.113), cheese 23.88, bacon 12.31, bun 1.57
- Farm split on beef patty: methane 0.81 * patty (label enteric methane; fine print notes manure/N2O lumped if needed), feed 0.16, pack 0.03
- `co2Fraction` ~0.5 for beef ice; `iceM2 = (kgCO2e/1000)*co2Fraction*3`; `showIce = iceM2 >= 0.5`
- `FOOD_BUDGET_T_PER_YR = 0.775`
- Annualise when `per` set

- [ ] **Step 4: Tests PASS**

- [ ] **Step 5: Commit** `Add meat impact math and site URL helpers.`

---

### Task 2: Domain scale picker (TDD)

**Files:**
- Create: `src/lib/comparison-scale.ts`, `src/lib/comparison-scale.test.ts`
- Read: `src/lib/reference-data.ts` (ACTIVITIES, SACRIFICE_BARS analogies / kg rates)

- [ ] **Step 1: Failing tests**

```ts
test('burger-scale food row uses meals not a year of eating', () => {
  const rows = pickDomainRows(3.7)
  const food = rows.find((r) => r.domain === 'food')!
  expect(food.barFillKg).toBeGreaterThan(3.7 * 0.25)
  expect(food.barFillKg).toBeLessThan(3.7 * 3.5)
  expect(food.label.toLowerCase()).not.toMatch(/year of eating/)
})

test('flight-scale transport row is not forced to a full year of driving when that dwarfs scale', () => {
  const rows = pickDomainRows(2500) // ~2.5 t
  const transport = rows.find((r) => r.domain === 'transport')!
  expect(transport.barFillKg / 2500).toBeGreaterThan(0.2)
  expect(transport.barFillKg / 2500).toBeLessThan(4)
})
```

- [ ] **Step 2: Implement `pickDomainRows(scaleKg)`**

For each domain, maintain a ladder of `{ kgPerUnit, unitLabel, nounTemplate }`. Pick smallest unit where `count = scaleKg / kgPerUnit` lands in ~0.5..8 (tune), else step up. Return rows with `id`, `domain`, `label`, `detail`, `barFillKg`, `sourceIds`.

Seed ladders from existing reference-data (gas miles, EV miles, meals, burgers, soda, ChatGPT queries, etc.).

- [ ] **Step 3: Tests PASS + commit** `Add scale-aware comparison domain picker.`

---

### Task 3: ComparisonScale component

**Files:**
- Create: `src/components/ComparisonScale.tsx`
- Modify: `src/App.tsx` (use it), `src/App.test.tsx` (update expectations)
- Delete later: `src/components/FlightScale.tsx`

- [ ] **Step 1: Build `ComparisonScale`**

Props:
```ts
{
  scaleKg: number
  subject?: { label: string; detail: string; kg: number; sourceIds?: string[] }
  title?: string
  showCuts?: boolean  // false on hub; optional on leaves v1 = false to ship faster
}
```

Render subject row at 100% if provided; then domain rows with width `min(100, barFillKg/scaleKg*100)`. Reuse existing chart CSS classes where possible.

- [ ] **Step 2: Swap into App.tsx**; update App.test.tsx for new copy/structure (no longer require "A year of eating" at flight scale if picker chooses otherwise — assert domain rows exist and subject tonnes show).

- [ ] **Step 3: `bun run test` PASS + commit** `Replace FlightScale with scale-aware ComparisonScale.`

---

### Task 4: Vite MPA + hub page

**Files:**
- Modify: `vite.config.ts`, `package.json`, `index.html`
- Create: `are/planes/index.html`, `is/meat/index.html` (meat stub ok), `src/hub-main.tsx`, `src/planes-main.tsx`, `src/HubApp.tsx`
- Delete: `hub/index.html`, `src/main.tsx` (after planes-main replaces it)

- [ ] **Step 1: vite.config.ts**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { resolve } from 'node:path'

export default defineConfig({
  base: '/',
  plugins: [react()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        hub: resolve(__dirname, 'index.html'),
        planes: resolve(__dirname, 'are/planes/index.html'),
        meat: resolve(__dirname, 'is/meat/index.html'),
      },
    },
  },
})
```

- [ ] **Step 2: HTML entries**

`index.html` -> hub title/canonical howbad.org/, script `/src/hub-main.tsx`  
`are/planes/index.html` -> flight meta, script `/src/planes-main.tsx`  
`is/meat/index.html` -> meat meta, script `/src/meat-main.tsx` (can mount placeholder until Task 5)

- [ ] **Step 3: HubApp** renders ComparisonScale with default scaleKg 3.7, lede, links to `/are/planes/` and `/is/meat/`.

- [ ] **Step 4: Move App mount to planes-main; update Receipt `flightUrl` to site helper; update canonical strings.**

- [ ] **Step 5: `bun run build` produces dist/index.html, dist/are/planes/..., dist/is/meat/...; `bun run test` PASS**

- [ ] **Step 6: Commit** `MPA build: hub at / and flights at /are/planes.`

---

### Task 5: Meat leaf UI

**Files:**
- Create: `src/meat-main.tsx`, `src/MeatApp.tsx`, `src/components/MeatForm.tsx`, `src/components/MeatReceipt.tsx`
- Modify: `src/lib/sources.ts`, maybe `src/index.css` if form needs tweaks
- Test: extend meat tests or add `src/MeatApp.test.tsx` smoke test

- [ ] **Step 1: MeatForm + MeatReceipt + MeatApp** mirroring flight flow (URL state, print/reveal, ComparisonScale, sources subset).

- [ ] **Step 2: Ice only if `showIce`; receipt lines use methane/feed/pack labels.**

- [ ] **Step 3: Smoke test URL `?n=1&type=hamburgers` renders ~3.7 kg.**

- [ ] **Step 4: Commit** `Add /is/meat hamburger receipt leaf.`

---

### Task 6: Docs + Cloudflare checklist

**Files:**
- Modify: `README.md`
- Create: `docs/cloudflare-redirects.md`

- [ ] **Step 1: README** — develop URLs, dist layout, domain story (howbad.org canonical, how-bad.com redirect).

- [ ] **Step 2: Cloudflare doc** with exact rules:

```
1. how-bad.com/* -> https://howbad.org/$1 (301, preserve query)
2. /flights /flights/* -> /are/planes /are/planes/$1
3. /are/flights /is/a-flight /is/a-plane -> /are/planes
4. /are/hamburgers -> /is/meat?type=hamburgers (merge query)
```

Include dashboard path: Rules > Redirect Rules > Create rule.

- [ ] **Step 3: Commit** `Document howbad.org deploy and Cloudflare redirects.`

---

### Task 7: Verification

- [ ] `bun run test`
- [ ] `bun run typecheck`
- [ ] `bun run build`
- [ ] `bun run preview` — spot-check `/`, `/are/planes/?from=JFK&to=CDG`, `/is/meat/?n=1`
- [ ] Confirm no remaining `howbadare.com` or `/flights/` base in src (grep)

---

## Spec coverage

| Spec item | Task |
|-----------|------|
| MPA + paths | 4 |
| Site canonical howbad.org | 1, 4 |
| Comparison scale model | 2, 3 |
| Flight leaf move | 4 |
| Meat leaf | 1, 5 |
| Sea ice omit < 0.5 m2 | 1, 5 |
| Cloudflare | 6 |
| Aliases not served in app | 6 (CF only) |
