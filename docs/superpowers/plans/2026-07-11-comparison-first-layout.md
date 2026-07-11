# Comparison-first layout + receipt leaves Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make comparison scale the on-page hero, move receipts to dedicated MPA tabs with a post-share “coupon” comparisons block, widen the shell with illustration gutters, and replace the bottom sources grid with a cite-opened drawer.

**Architecture:** Keep the Vite multi-page app. Add two receipt HTML entries. Leaf apps reveal `ComparisonScale` (plus ice callout + receipt CTAs) and mount a visually hidden receipt only for PNG download. Shared `SourcesProvider` + drawer replaces `Sources` page sections. CSS shell ≈900px content with empty side gutters.

**Tech Stack:** Vite 8, React 19, TypeScript, Vitest + Testing Library, existing `receipt-image` PNG pipeline.

**Spec:** `docs/superpowers/specs/2026-07-11-comparison-first-layout-design.md`

---

## File map

| Path | Role |
|------|------|
| `src/lib/site.ts` | Add `PLANES_RECEIPT_PATH`, `MEAT_RECEIPT_PATH`, `planesReceiptUrl`, `meatReceiptUrl` |
| `src/lib/site.test.ts` | URL helper tests |
| `vite.config.ts` | Register `planesReceipt` + `meatReceipt` inputs |
| `are/planes/receipt/index.html` | Flight receipt shell |
| `is/meat/receipt/index.html` | Meat receipt shell |
| `src/planes-receipt-main.tsx` | Flight receipt entry |
| `src/meat-receipt-main.tsx` | Meat receipt entry |
| `src/PlanesReceiptApp.tsx` | Flight receipt page (empty state + tape) |
| `src/MeatReceiptApp.tsx` | Meat receipt page |
| `src/components/SourcesProvider.tsx` | Context + drawer UI (list, about, methodology) |
| `src/components/Cite.tsx` | Open drawer on click; keep `#src-*` deep links |
| `src/components/Sources.tsx` | Delete after drawer owns its content (or thin re-export if needed briefly) |
| `src/components/ReceiptComparisons.tsx` | Coupon-zone rows from `pickDomainRows` |
| `src/components/ComparisonScale.tsx` | Optional ice callout slot / props |
| `src/components/IceCallout.tsx` | Area + `IceGraphic` when threshold clears |
| `src/components/Receipt.tsx` | Reorder: tape → share → coupon; accept leaf link; gate ice |
| `src/components/MeatReceipt.tsx` | Same reorder + coupon |
| `src/components/FlightForm.tsx` | Button label “See how it compares” |
| `src/components/MeatForm.tsx` | Same |
| `src/App.tsx` | No on-page receipt; scale + CTAs; hidden receipt for download |
| `src/MeatApp.tsx` | Same pattern |
| `src/HubApp.tsx` | Shell + SourcesProvider; drop `Sources` section |
| `src/hub-main.tsx` / `planes-main.tsx` / `meat-main.tsx` | Wrap with `SourcesProvider` |
| `src/index.css` | `.shell` / gutters, drawer, coupon, tighter rhythm |
| `src/App.test.tsx` / `src/MeatApp.test.tsx` | Update reveal + receipt expectations |
| `README.md` | Document receipt URLs |

---

### Task 1: Receipt URL helpers (TDD)

**Files:**
- Modify: `src/lib/site.ts`
- Create: `src/lib/site.test.ts`

- [ ] **Step 1: Write failing tests**

```ts
// src/lib/site.test.ts
import { describe, expect, test } from 'vitest'
import {
  PLANES_RECEIPT_PATH,
  MEAT_RECEIPT_PATH,
  planesReceiptUrl,
  meatReceiptUrl,
  planesShareUrl,
} from './site'

describe('receipt URLs', () => {
  test('planes receipt path is under the leaf', () => {
    expect(PLANES_RECEIPT_PATH).toBe('/are/planes/receipt/')
    expect(planesReceiptUrl('from=JFK&to=LHR')).toBe(
      'https://howbad.org/are/planes/receipt/?from=JFK&to=LHR',
    )
  })

  test('meat receipt path preserves query', () => {
    expect(MEAT_RECEIPT_PATH).toBe('/is/meat/receipt/')
    expect(meatReceiptUrl(new URLSearchParams('type=hamburgers&n=2'))).toBe(
      'https://howbad.org/is/meat/receipt/?type=hamburgers&n=2',
    )
  })

  test('leaf share URL is unchanged (not the receipt path)', () => {
    expect(planesShareUrl('from=JFK&to=LHR')).toBe(
      'https://howbad.org/are/planes/?from=JFK&to=LHR',
    )
  })
})
```

- [ ] **Step 2: Run test — expect FAIL**

Run: `bun run test src/lib/site.test.ts`  
Expected: FAIL (exports missing)

- [ ] **Step 3: Implement helpers in `site.ts`**

```ts
export const PLANES_RECEIPT_PATH = '/are/planes/receipt/'
export const MEAT_RECEIPT_PATH = '/is/meat/receipt/'

function withQuery(path: string, query: URLSearchParams | string): string {
  const qs = (typeof query === 'string' ? query : query.toString()).replace(/^\?/, '')
  return qs ? `${CANONICAL_ORIGIN}${path}?${qs}` : `${CANONICAL_ORIGIN}${path}`
}

export function planesReceiptUrl(query: URLSearchParams | string): string {
  return withQuery(PLANES_RECEIPT_PATH, query)
}

export function meatReceiptUrl(query: URLSearchParams | string): string {
  return withQuery(MEAT_RECEIPT_PATH, query)
}
```

Refactor existing `planesShareUrl` / `meatShareUrl` to use the same `withQuery` helper if it reduces duplication.

- [ ] **Step 4: Run tests — expect PASS**

- [ ] **Step 5: Commit**

```bash
git add src/lib/site.ts src/lib/site.test.ts
git commit -m "Add receipt path URL helpers."
```

---

### Task 2: Layout shell CSS

**Files:**
- Modify: `src/index.css` (`.wrap` and related)

- [ ] **Step 1: Replace narrow wrap with shell + gutters**

Change `.wrap` (currently `max-width: 680px; padding: 3rem 1.25rem 5rem`) to:

```css
.wrap {
  /* content ~900px; side space reserved for future illustrations */
  --content-max: 56.25rem; /* 900px */
  --gutter-min: 2.5rem;
  max-width: calc(var(--content-max) + 2 * var(--gutter-min));
  margin: 0 auto;
  padding: 2rem max(var(--gutter-min), 1.25rem) 3.5rem;
}

.wrap > * {
  max-width: var(--content-max);
  margin-inline: auto;
}

.section {
  margin-top: 2.5rem; /* was 4rem */
}
```

Remove or update `.chart-card.breakout` so it no longer assumes 680px (either drop breakout or base on `--content-max`).

- [ ] **Step 2: Spot-check in browser**

Run: `bun run dev` → open `/`, `/are/planes/`, `/is/meat/`  
Expected: wider column, visible side margins, less vertical air between sections.

- [ ] **Step 3: Commit**

```bash
git add src/index.css
git commit -m "Widen page shell and reserve illustration gutters."
```

---

### Task 3: Sources drawer + Cite (TDD)

**Files:**
- Create: `src/components/SourcesProvider.tsx`
- Create: `src/components/SourcesProvider.test.tsx`
- Modify: `src/components/Cite.tsx`
- Modify: `src/hub-main.tsx`, `src/planes-main.tsx`, `src/meat-main.tsx` (and later receipt mains)
- Modify: `src/HubApp.tsx`, `src/App.tsx`, `src/MeatApp.tsx` — remove `<Sources />`
- Delete or gut: `src/components/Sources.tsx` (move about + methodology markup into the drawer)

- [ ] **Step 1: Failing test — cite opens drawer**

```tsx
// src/components/SourcesProvider.test.tsx
/** @vitest-environment happy-dom */
import { afterEach, describe, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { SourcesProvider } from './SourcesProvider'
import { Cite } from './Cite'

afterEach(cleanup)

test('cite opens the sources drawer to the matching card', () => {
  render(
    <SourcesProvider>
      <p>
        Hello <Cite id="myclimate" />
      </p>
    </SourcesProvider>,
  )

  expect(screen.queryByRole('dialog', { name: /sources/i })).toBeNull()
  fireEvent.click(screen.getByRole('link', { name: /source/i }))
  expect(screen.getByRole('dialog', { name: /sources/i })).toBeDefined()
  expect(document.getElementById('src-myclimate')).toBeTruthy()
})
```

- [ ] **Step 2: Run — expect FAIL**

Run: `bun run test src/components/SourcesProvider.test.tsx`

- [ ] **Step 3: Implement provider + drawer**

`SourcesProvider`:
- State: `open: boolean`, `focusAnchor: string | null`
- Context: `{ openSources(anchor?: string), closeSources() }`
- On mount: if `location.hash` matches `#src-…`, open and focus that card
- Listen to `hashchange`
- Drawer: `role="dialog"`, `aria-modal="true"`, labelled “Sources” / “Check the math”
- Desktop: fixed right panel (~min(22rem, 100%)); mobile (`max-width: 700px`): bottom sheet
- Backdrop click + Escape + close button call `closeSources` and restore focus
- Body: port the about blurb, `SOURCES` cards (same markup as today’s grid, stacked), methodology `<details>` from `Sources.tsx`

`Cite.tsx`:
```tsx
export function Cite({ id }: { id: string }) {
  const n = sourceNumber(id)
  const title = `Source ${n}: ${SOURCES[n - 1].title}`
  const ctx = useSourcesOptional() // null-safe if outside provider
  return (
    <sup className="cite">
      <a
        href={`#src-${id}`}
        title={title}
        aria-label={title}
        onClick={(e) => {
          if (!ctx) return
          e.preventDefault()
          ctx.openSources(id)
          history.replaceState(null, '', `#src-${id}`)
        }}
      >
        {n}
      </a>
    </sup>
  )
}
```

- [ ] **Step 4: CSS for drawer** in `index.css` (`.sources-drawer`, `.sources-backdrop`, highlight `:target` / `.is-focused` on cards)

- [ ] **Step 5: Wrap entries with provider; remove page-bottom `<Sources />`**

- [ ] **Step 6: Tests PASS; fix `App.test.tsx` if it queried `#sources` grid**

- [ ] **Step 7: Commit**

```bash
git add src/components/SourcesProvider.tsx src/components/SourcesProvider.test.tsx src/components/Cite.tsx src/components/Sources.tsx src/HubApp.tsx src/App.tsx src/MeatApp.tsx src/hub-main.tsx src/planes-main.tsx src/meat-main.tsx src/index.css src/App.test.tsx
git commit -m "Replace sources grid with cite-opened drawer."
```

---

### Task 4: Ice callout on comparison scale

**Files:**
- Create: `src/components/IceCallout.tsx`
- Modify: `src/components/ComparisonScale.tsx`
- Modify: `src/App.tsx`, `src/MeatApp.tsx` (pass `iceM2` / `showIce`)
- Test: extend `src/MeatApp.test.tsx` or add `IceCallout` unit expectations via integration

- [ ] **Step 1: `IceCallout` component**

```tsx
import { formatIce } from '../lib/format'
import { IceGraphic } from './IceGraphic'
import { Cite } from './Cite'

export function IceCallout({ iceM2, show }: { iceM2: number; show: boolean }) {
  if (!show) return null
  return (
    <aside className="ice-callout" aria-label="Arctic sea ice">
      <p>
        Arctic sea ice melted: <strong>{formatIce(iceM2)}</strong> <Cite id="seaice" />
      </p>
      <IceGraphic iceM2={iceM2} />
    </aside>
  )
}
```

- [ ] **Step 2: Wire into scale section**

Add optional props to `ComparisonScale`:

```tsx
iceM2?: number
showIce?: boolean
```

Render `<IceCallout iceM2={iceM2 ?? 0} show={Boolean(showIce)} />` after the effort rows (still inside the section / card).

Planes: `showIce={impact.iceM2 >= 0.05}` (match `IceGraphic` floor) or export a shared constant.  
Meat: `showIce={impact.showIce}` (existing `ICE_OMIT_BELOW_M2`).

- [ ] **Step 3: Test — meat daily habit shows ice; single burger does not**

Extend `MeatApp.test.tsx`:

```ts
test('ice callout appears for a large habit, not a single burger', () => {
  window.history.replaceState(null, '', '/?type=hamburgers&n=1')
  const { unmount } = render(<MeatApp />)
  expect(screen.queryByLabelText(/arctic sea ice/i)).toBeNull()
  unmount()

  window.history.replaceState(null, '', '/?type=hamburgers&n=2&per=day')
  render(<MeatApp />)
  expect(screen.getByLabelText(/arctic sea ice/i)).toBeDefined()
})
```

(Adjust `n`/`per` if needed so `showIce` is true — mirror `meat.test.ts` “daily habit” case.)

- [ ] **Step 4: Commit**

```bash
git commit -am "Add arctic ice callout to the comparison scale."
```

---

### Task 5: Receipt coupon comparisons block

**Files:**
- Create: `src/components/ReceiptComparisons.tsx`
- Create: `src/components/ReceiptComparisons.test.tsx`
- Modify: `src/components/Receipt.tsx`, `src/components/MeatReceipt.tsx`

- [ ] **Step 1: Failing test**

```tsx
/** @vitest-environment happy-dom */
import { render, screen } from '@testing-library/react'
import { ReceiptComparisons } from './ReceiptComparisons'

test('renders domain comparison rows after a coupon heading', () => {
  render(
    <ReceiptComparisons
      scaleKg={3700}
      leafHref="/are/planes/?from=JFK&to=LHR"
      excludeUnitIds={[]}
    />,
  )
  expect(screen.getByText(/save these comparisons/i)).toBeDefined()
  const link = screen.getByRole('link', { name: /interactive scale/i })
  expect(link.getAttribute('href')).toBe('/are/planes/?from=JFK&to=LHR')
  // full richness: multiple rows
  expect(document.querySelectorAll('.receipt-row').length).toBeGreaterThanOrEqual(4)
})
```

- [ ] **Step 2: Implement**

```tsx
export function ReceiptComparisons({
  scaleKg,
  leafHref,
  excludeUnitIds,
}: {
  scaleKg: number
  leafHref: string
  excludeUnitIds?: readonly string[]
}) {
  const rows = pickDomainRows(scaleKg, { excludeUnitIds })
  return (
    <div className="receipt-coupon">
      <div className="receipt-coupon-head">★ SAVE THESE COMPARISONS ★</div>
      <div className="receipt-items">
        {rows.map((row) => (
          <div className="receipt-row fine" key={row.id}>
            <span className="r-label">{row.label}</span>
            <span className="r-dots" aria-hidden="true">{/* DOT_LEADER */}</span>
            <span className="r-value">{/* format barFillKg like ComparisonScale */}</span>
          </div>
        ))}
      </div>
      <p className="receipt-coupon-foot">
        <a href={leafHref}>see interactive scale →</a>
      </p>
    </div>
  )
}
```

Reuse the same kg formatting helper as `ComparisonScale` (extract `formatBarValue` to `src/lib/format.ts` or a tiny shared module if both need it).

- [ ] **Step 3: Reorder Receipt / MeatReceipt**

Inside `.receipt` (the ref target for PNG):

1. Existing head + items + ice (gate ice row with `showIce` where meat already does; flights: hide row when below graphic threshold)
2. Total + QR + foot
3. `.receipt-share` buttons (**still inside** `.receipt` DOM but already omitted from PNG via `omit: ['.receipt-share']` — keep that omit so buttons don’t appear in the image; **include** `.receipt-coupon` in the PNG)
4. `<ReceiptComparisons … />` **after** share buttons

Update `copyElementAsImage` omit list: keep omitting `.receipt-share` only (coupon stays).

Fix travel-allowance link on planes receipt: `#allowance` only exists on leaf — point to leaf URL with `#allowance` or drop the in-receipt deep link on the receipt page.

- [ ] **Step 4: Tests PASS + Commit**

```bash
git commit -am "Add receipt coupon comparisons after share actions."
```

---

### Task 6: Receipt MPA entries

**Files:**
- Create: `are/planes/receipt/index.html`, `is/meat/receipt/index.html`
- Create: `src/planes-receipt-main.tsx`, `src/meat-receipt-main.tsx`
- Create: `src/PlanesReceiptApp.tsx`, `src/MeatReceiptApp.tsx`
- Modify: `vite.config.ts` rollup inputs

- [ ] **Step 1: HTML shells** (mirror leaf `index.html`; titles like “Flight receipt”; canonical `https://howbad.org/are/planes/receipt`)

- [ ] **Step 2: Vite inputs**

```ts
planesReceipt: resolve(__dirname, 'are/planes/receipt/index.html'),
meatReceipt: resolve(__dirname, 'is/meat/receipt/index.html'),
```

- [ ] **Step 3: `PlanesReceiptApp`**

Parse the same query as `App` (`from`, `to`, `cabin`, `oneway`). If airports missing, render empty state linking to `PLANES_PATH`. Otherwise render `<Receipt … />` (coupon + share included). Wrap with `SourcesProvider`. Optional prop `animate={false}` to skip printer feed animation on direct load.

- [ ] **Step 4: `MeatReceiptApp`** — `parseMeatParams`; if no usable params, empty state linking to `MEAT_PATH`; else `<MeatReceipt />`.

- [ ] **Step 5: `bun run build`** — confirm `dist/are/planes/receipt/index.html` and `dist/is/meat/receipt/index.html` exist.

- [ ] **Step 6: Commit**

```bash
git commit -am "Add dedicated planes and meat receipt pages."
```

---

### Task 7: Leaf apps — comparison hero + receipt CTAs

**Files:**
- Modify: `src/App.tsx`, `src/MeatApp.tsx`
- Modify: `src/components/FlightForm.tsx`, `src/components/MeatForm.tsx`
- Modify: `src/App.test.tsx`, `src/MeatApp.test.tsx`

- [ ] **Step 1: Rename primary button**

Both forms: label **“See how it compares”** (rename props to `showReveal` / `onReveal` if the touch count stays small).

- [ ] **Step 2: Restructure leaf reveal UI**

After reveal, render **in order**:

1. Short pull-quote (existing, maybe tighter)
2. `ComparisonScale` + ice props
3. CTA row:
   - `<a href={relativeOrAbsoluteReceiptPath} target="_blank" rel="noreferrer">Open receipt</a>` (path + query; absolute howbad.org origin optional for share, relative fine for same-origin tab)
   - Button “Download image” that snapshots a **visually hidden** `<Receipt />` / `<MeatReceipt />` mounted off-screen, using `copyElementAsImage` on that receipt root
4. `BudgetChart` (planes only)
5. Footer (no `<Sources />`)

Do **not** show the interactive printer UI on the leaf.

- [ ] **Step 3: Update tests**

```ts
test('reveals comparison scale, not an on-page receipt', () => {
  fireEvent.click(screen.getByRole('button', { name: /see how it compares/i }))
  expect(screen.getByText(/vs\. everything else/i)).toBeDefined()
  expect(screen.queryByRole('link', { name: /open receipt/i })?.getAttribute('href')).toContain(
    '/are/planes/receipt/',
  )
})
```

Meat: no visible “Meat Receipt” heading on leaf; link contains `/is/meat/receipt/`.

Hidden download receipt: mark container `aria-hidden` / `hidden` so Testing Library queries don’t collide.

- [ ] **Step 4: Full test suite green**

Run: `bun run test`

- [ ] **Step 5: Commit**

```bash
git commit -am "Make leaf pages comparison-first with receipt CTAs."
```

---

### Task 8: Docs + final verification

**Files:**
- Modify: `README.md` (receipt URLs, layout note)
- Optional: one-line note in `docs/cloudflare-redirects.md` that `/flights/receipt/` already maps via `/flights/*` → `/are/planes/:splat`

- [ ] **Step 1: Update README** with canonical receipt paths and the comparison-first behavior.

- [ ] **Step 2: Verify checklist**

```bash
bun run test
bun run typecheck
bun run build
bun run preview
```

Manual:
- Leaf reveal → scale + Open receipt in new tab with query
- Download image from leaf produces tape including coupon (no share buttons)
- Cite opens drawer; `#src-myclimate` opens drawer on load
- Ice on scale only when threshold clears
- Gutters visible on a wide window

- [ ] **Step 3: Commit**

```bash
git commit -am "Document receipt URLs and comparison-first layout."
```

---

## Spec coverage check

| Spec requirement | Task |
|------------------|------|
| Comparison hero on leaf; no on-page receipt | 7 |
| Reveal in place; button copy | 7 |
| Open receipt new tab + download image | 7 |
| Dedicated `/receipt/` MPA routes | 6 |
| Receipt order: totals → share → coupon | 5 |
| Full comparison richness (not stub) | 5 (`pickDomainRows`) |
| Ice on scale when threshold clears | 4 |
| Ice on receipt when threshold clears | 5 |
| ~900px + illustration gutters | 2 |
| Sources drawer from cites | 3 |
| Hub shell + drawer | 2, 3 |
| Receipt URL helpers | 1 |
| PNG includes coupon, omits buttons | 5, 7 |
| Tests / build entries | 1, 3–8 |

## Placeholder / consistency notes

- Button string locked here as **“See how it compares”**.
- Flight ice gate: **`iceM2 >= 0.05`** aligned with `IceGraphic`; meat uses **`impact.showIce`**.
- `formatBarValue` must be shared between scale and coupon to avoid drift.
- Share buttons stay in DOM for UX but remain in `omit` for PNG; coupon is not omitted.
