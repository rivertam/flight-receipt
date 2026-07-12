# Planes FlightScale restore + chart tabs — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Restore interactive FlightScale as the default planes chart, with a URL-driven Compare tab for ComparisonScale, keeping ice sidebar and separate receipts.

**Architecture:** Restore `FlightScale.tsx`. Add `embedded` chrome flags so a planes tab shell owns the section heading, tabs, and shared ice layout. Sync `view` via existing `replaceState` route sync (`omit` = Cuts, `compare` = Compare). Hub/meat untouched.

**Tech Stack:** React 19, Vite MPA, Vitest + Testing Library, existing CSS.

## Global Constraints

- Default tab is FlightScale; omit `view` from the URL when on Cuts.
- Receipt CTA/query must not include `view`.
- Light smoke tests only — do not over-invest.
- Do not merge the two chart components; do not add tabs on meat/hub.

---

### Task 1: Restore FlightScale with embedded mode

**Files:**
- Create: `src/components/FlightScale.tsx` (from `f8bc3a5^1`, plus `embedded?: boolean`)
- Modify: `src/components/ComparisonScale.tsx` (add `embedded?: boolean`)

**Interfaces:**
- Produces: `FlightScale({ flightTonnes, roundTrip, toCity, embedded? })`
- Produces: `ComparisonScale` gains `embedded?: boolean` — when true, render only the inner `.chart-card` (no `<section>`, no `<h2>`, no ice layout)

- [ ] **Step 1:** Restore FlightScale from `git show f8bc3a5^1:src/components/FlightScale.tsx`.
- [ ] **Step 2:** Add `embedded?: boolean`. When `embedded`, return the chart-card (and tooltip/pull-quote as before) without wrapping `<section className="section">` / `<h2>`.
- [ ] **Step 3:** Add the same `embedded` behavior to ComparisonScale (skip section, h2, and ice wrapper; parent supplies them).
- [ ] **Step 4:** Commit.

```bash
git add src/components/FlightScale.tsx src/components/ComparisonScale.tsx
git commit -m "Restore FlightScale and add embedded chart chrome."
```

---

### Task 2: Wire planes tabs + `view` URL param

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/index.css` (minimal tab styles if needed)

**Interfaces:**
- Consumes: `FlightScale`, `ComparisonScale` with `embedded`
- `parseView(params)` → `'cuts' | 'compare'` (unknown → cuts)
- `routeSearchParams(route, view)` writes `view=compare` only when compare

- [ ] **Step 1:** Read initial `view` from URL; state `chartView: 'cuts' | 'compare'`.
- [ ] **Step 2:** Include view in `replaceState` sync; receiptHref uses route params **without** view.
- [ ] **Step 3:** Replace lone ComparisonScale with section shell:
  - h2: “The flight vs. everything else”
  - tablist Cuts / Compare (`aria-selected`, update state on click)
  - `scale-layout` + IceCallout when ice threshold clears
  - active embedded chart
- [ ] **Step 4:** Commit.

```bash
git add src/App.tsx src/index.css
git commit -m "Add URL-driven Cuts/Compare tabs on planes leaf."
```

---

### Task 3: Light smoke tests

**Files:**
- Modify: `src/App.test.tsx`

- [ ] **Step 1:** Default URL reveal asserts cut chips (FlightScale), not makeup copy.
- [ ] **Step 2:** Move domain-row / makeup assertions under `?view=compare`.
- [ ] **Step 3:** Assert tab switch writes `view=compare`; receipt href omits `view`.
- [ ] **Step 4:** Adjust staycation test for FlightScale’s always-visible “This flight” row (or assert Cuts chrome instead of subject absence).
- [ ] **Step 5:** `bun test` — fix only failures caused by this work.
- [ ] **Step 6:** Commit.

```bash
git add src/App.test.tsx
git commit -m "Smoke-test planes chart tabs and default FlightScale."
```

---

## Spec coverage

| Spec item | Task |
| --- | --- |
| Restore FlightScale | 1 |
| Cuts/Compare tabs + shared ice | 2 |
| `view` URL omit-default / compare | 2 |
| Receipt drops `view` | 2–3 |
| Hub/meat unchanged | (no task) |
| Light smoke tests | 3 |
