# Planes FlightScale restore + chart tabs

Date: 2026-07-12  
Status: approved for planning

## Goal

Recover the pre-`f8bc3a5` FlightScale chart on the planes leaf (interaction + visual grammar) while keeping the later comparison-first layout and dedicated receipt pages. Stop forcing hub/meat/planes to share one chart UX.

## Context

`f8bc3a5` replaced interactive `FlightScale` (sliced year-bars, dashed subject ticks with analogies, cut chips, habit zoom, combined-swaps bar) with adaptive `ComparisonScale` for all surfaces. Later work we keep: comparison-first leaf shell, receipt-only routes, ice sidebar, sources drawer, domain-row receipt coupon.

Homogenous charts across hub/meat/planes was premature. Planes should lead with the old interactive year-cut chart; ComparisonScale remains available as a second tab and as the sole chart on hub/meat.

## Approach

**A — Restore FlightScale + thin URL-driven tabs on planes only.**

- Bring back `FlightScale` largely as it worked before the merge.
- Wrap FlightScale and ComparisonScale in a small tab shell on `/are/planes/`.
- Ice sidebar stays shared across tabs.
- Meat and hub stay ComparisonScale-only (no tabs).
- Receipt stays on `/are/planes/receipt/`; leaf CTAs unchanged.

## URL contract (planes)

Query key: `view`

| Value | Chart | In URL |
| --- | --- | --- |
| omitted or unknown | FlightScale (default) | omit |
| `compare` | ComparisonScale | write `view=compare` |

Rules:

- Tab changes sync through the same `history.replaceState` path that already writes `from` / `to` / `cabin` / `oneway`.
- Leaf share / QR URLs include `view=compare` when that tab is active so shares reopen the same tab.
- Receipt links drop `view` — receipt is not tabbed.
- Future metrics (water, plastic, …) may reuse `view=<id>`; not implemented now.

## Planes leaf UI

After reveal:

1. Tab list — two tabs for now, labels **Cuts** and **Compare**:
   - Cuts → FlightScale (default)
   - Compare → ComparisonScale
2. One section heading owned by the tab shell (reuse “The flight vs. everything else”); avoid a duplicate h2 inside each chart when mounted under tabs.
3. Shared ice sidebar via existing `scale-layout--ice` + `IceCallout` when the flight clears the ice threshold; visible for both tabs.
4. Only the active tab’s chart is shown.
5. Below: existing CTAs (Open receipt, Download image), then `BudgetChart`. Hidden on-page receipt for image download unchanged.

Meat leaf and hub: no tabs; ComparisonScale only.

## Components & data flow

- Restore `src/components/FlightScale.tsx` (pre-merge behavior). `reference-data.ts` and cut-chip / tick / zoom CSS still exist.
- Thin planes-only tab shell (inline in `App.tsx` or small `PlanesChartTabs` wrapper): read/write `view`, render FlightScale or ComparisonScale, keep ice outside the per-tab card so both share it.
- `ComparisonScale` API unchanged — hub, meat, and planes `compare` tab.
- Receipt, coupon (domain rows), and download pipeline unchanged.

## Testing

Light smoke only — do not over-invest:

- Default reveal (no `view`) shows FlightScale affordances (e.g. cut chips).
- `?view=compare` shows ComparisonScale; switching tabs updates the URL.
- Receipt CTA omits `view`.
- Existing meat/hub tests remain green.

## Success criteria

- Planes default chart feels like the old interactive FlightScale again, with ice + separate receipt kept.
- Compare tab is one click and one shareable URL away.
- Hub and meat remain single ComparisonScale.

## Non-goals

- Water / plastic tabs (URL shape only).
- Merging FlightScale and ComparisonScale into one component.
- Tabs on meat or hub.
- FlightScale-style interaction on the receipt coupon.
- Redesigning BudgetChart or the sources drawer.
