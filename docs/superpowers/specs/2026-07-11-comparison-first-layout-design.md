# Comparison-first layout + receipt leaves

Date: 2026-07-11
Status: approved for planning

## Goal

Tighten how pages feel without thinning the substance:

- Less scroll by removing the on-page receipt and the bottom sources grid — not by cutting comparison content.
- Comparison scale is the on-site hero after the form reveal.
- Receipt becomes a secondary artifact: dedicated tab + download/share image.
- Modest wider content band (~900px) with empty side gutters reserved for future illustrations.
- Sources move into a collapsible drawer opened from cite superscripts.

Out of scope: shipping side illustrations; new metrics beyond CO2e/ice; aggressive multi-column densification of budget/sources; extra URL aliases for receipt paths.

## Approach

**Comparison-first shell** on hub and leaf pages, plus new receipt-only MPA entries.

```
dist/
  index.html                    hub
  are/planes/index.html         flight leaf (form + scale)
  are/planes/receipt/index.html flight receipt tape
  is/meat/index.html            meat leaf
  is/meat/receipt/index.html    meat receipt tape
```

## Page roles

### Leaf (`/are/planes/`, `/is/meat/`)

1. Form first.
2. Primary action reveals the comparison scale **in place** (not auto-on-valid). Copy shifts away from “Print receipt” toward comparison (exact string in implementation).
3. **No on-page receipt.**
4. Under the scale: short budget-years pull-quote (not a second hero), then **Open receipt** (`target=_blank` → receipt path + current query) and **Download / share image** (PNG of the receipt tape).
5. Planes leaf keeps `BudgetChart` below; sources no longer render as a page-bottom grid (see Sources).
6. Content density: keep the **full** comparison row set (today’s richness). Mockups in brainstorming were stubs; expect roughly the same amount of content as now, plus ice when threshold clears — not a 2-row teaser.

### Receipt (`/are/planes/receipt/`, `/is/meat/receipt/`)

- Same query params as the parent leaf.
- Invalid/missing params: short message + link back to the leaf — do not invent a receipt.
- Tape order:
  1. Existing head + impact breakdown (including Arctic ice line + graphic when the existing omit threshold clears).
  2. Total / foot / QR (QR points at the **leaf** share URL).
  3. Download · Share (existing `receipt-image` pipeline on the tape DOM).
  4. **Comparisons “coupon” block** after the buttons — receipt-formatted dotted-leader rows, same visual language as the rest of the tape. Full richness (~same as on-page scale domain rows), not a 2-line teaser. Optional link back to the leaf with the same query for the interactive scale.
- No interactive cut chips on the receipt coupon block.

### Hub (`/`)

- Stays comparison-first (no subject).
- Adopt the same shell width + gutters for consistency.
- No receipt route. Sources use the same drawer pattern.

## Layout shell

- Main content max-width ≈ **900px**, centered.
- **Side gutters reserved** for future illustrations (empty padding/column space in CSS — no art components and no required visible placeholders in this work).
- Do not stretch bars edge-to-edge; gutters stay visible on wide viewports.
- Tighten vertical rhythm (section gaps, wrap padding) as a secondary win after removing receipt + sources grid.

## Comparison scale (on-page)

- Existing domain strategies and subject row stay (kg CO2e bars).
- Add an **Arctic sea ice** callout in the comparison section when impact clears the existing thresholds — not as a fake kg CO2e bar (units differ):
  - Show area (`formatIce`) + existing `IceGraphic` when shown.
  - Flights: `iceM2` from combustion CO₂ only (current emissions rules).
  - Meat: existing `ICE_OMIT_BELOW_M2` / CO₂-fraction rules.
- Below threshold: omit ice entirely (no empty slot).
- Side-gutter illustrations remain future work; the ice graphic lives in the content column with the scale.

## Image download from the leaf

- “Download image” produces the **receipt tape** PNG (full tape including coupon block), not a screenshot of the interactive chart.
- Implementation may reuse the receipt component off-DOM or navigate with a download intent; UX is one-click from the leaf without requiring the user to study the receipt first.

## Sources drawer

- Remove the bottom `sources-grid` section from hub/leaf (and do not recreate it on receipt).
- Cite superscripts open a **drawer**: right-side panel on desktop; bottom sheet on narrow viewports.
- Drawer contents: full source list, about/credit blurb, methodology in nested `<details>` (same substance as today’s Sources section).
- Opening a cite scrolls/highlights the matching source card; each card still links to the primary URL.
- Dismiss: close control, Escape, backdrop click.
- Deep link `#src-{anchor}` opens the drawer to that source.
- Receipt page may use the same cite → drawer behavior for any cites on the tape.

## URLs

| Role            | Canonical                    |
|-----------------|------------------------------|
| Hub             | `/`                          |
| Flights leaf    | `/are/planes/`               |
| Flights receipt | `/are/planes/receipt/`       |
| Meat leaf       | `/is/meat/`                  |
| Meat receipt    | `/is/meat/receipt/`          |

Query keys unchanged from the hub/leaves design (flight: `from`, `to`, `cabin`, `oneway`; meat: `type`, `n`, `per`, `size`, `patty`, `cheese`, `bacon`, …).

Share / QR for the *interactive experience* use the leaf URL on howbad.org. Receipt URLs are for the tape itself.

No new Cloudflare aliases for `/receipt/` in this work unless leaf alias rules already imply a natural carry (prefer explicit canonical receipt paths only).

## Error handling

- Receipt page with incomplete query: friendly empty state + link to leaf.
- Image download failure: keep existing failure signaling; do not silently no-op.
- Drawer: focus trap / restore focus to the cite that opened it (accessibility baseline).

## Testing

- Leaf reveal shows scale, not receipt; Open receipt hits the new path with query preserved.
- Ice appears on scale and receipt only above threshold; omitted below.
- Receipt coupon block renders after share buttons; PNG includes it.
- Cite opens drawer to the correct source; `#src-*` deep link works.
- Build includes four leaf/receipt HTML entries (plus hub).
- Existing emissions/meat/alias tests remain green; add coverage for receipt URL helpers and ice-on-scale gating.

## Relationship to prior spec

Supersedes the leaf layout assumption in `2026-07-10-howbad-org-hub-and-leaves-design.md` that the receipt is the primary on-page artifact after print. Hub chart model, domain strategies, and canonical leaf paths remain.
