# Flight Receipt

**The part of the fare you don't pay.** Enter a flight, get the itemized bill the
atmosphere picks up: CO₂e, Arctic sea ice loss, your Paris-aligned carbon budget,
and unpriced climate damages in dollars.

A revival of [Shame Plane](https://web.archive.org/web/2020/https://shameplane.com/)
(2019–2024) by Victor Müller / Grafik + Program — same data modules and sources,
reframed from shame to disclosure: a bill, not a verdict.

## Develop

```bash
bun install
bun run dev        # dev server
bun run test       # emissions-math tests (vitest)
bun run typecheck  # tsc
bun run build      # production build → dist/
```

No backend. Everything (airport data, math) runs client-side, so `dist/` deploys
to any static host: Netlify, Vercel, Cloudflare Pages, GitHub Pages.

## Methodology

Per-passenger emissions use the myclimate flight calculator formula (2018
parameter set, as used by the original site):

```
E_kg = ((a·x² + b·x + c) / (S · PLF)) · (1 − CF) · CW · (EF · M + P)
```

where `x` = great-circle distance + detour constant (50 km short-haul, 125 km
long-haul), `S` = average seats, `PLF` = 0.77 load factor, `CW` = cabin-class
weight, `EF·M + P` = 3.15 kg CO₂/kg fuel × 2 (non-CO₂ altitude effects) + 0.51
(fuel pre-production). Flights ≤1,500 km use the short-haul curve, ≥2,500 km the
long-haul curve, linear interpolation between.

Derived externalities:

- **Arctic sea ice**: 3 m² September sea-ice loss per tonne CO₂ (Notz & Stroeve,
  *Science*, 2016)
- **Travel allowance**: 0.425 tCO₂e/person/year for all car + air travel
  (1.5-Degree Lifestyles, Aalto/IGES)
- **Climate damages**: $190/tCO₂ (US EPA 2023 central social cost of carbon, 2%
  discount rate)
- **Lifestyle comparisons**: Wynes & Nicholas (2017), BBC, EEA — as compiled by
  the original site

### Deliberate deviations from the original site

1. **Fixed the x² bug.** The original computed `a*x^2` in JavaScript, where `^`
   is bitwise XOR — the quadratic term was silently dropped, understating
   long-haul flights ~10–15%. (Its published example, NY⇄Paris economy = 2.3 t,
   reproduces exactly with the bug; corrected it's ≈2.6 t.)
2. **Documented interpolation** between 1,500–2,500 km instead of the original's
   hard 2,000 km cutoff (removes the discontinuity).
3. **Added the damages line** — the EPA social cost of carbon applied to full
   CO₂e including non-CO₂ effects; treat as an order-of-magnitude estimate.

## Data

`src/data/airports.json` is generated from the public-domain
[OurAirports](https://ourairports.com/data/) dataset (scheduled-service airports
with IATA codes, ~4,000 entries). Refresh with:

```bash
bun run build-airports
```

## Renaming

The identity lives in three places if you want a different name: `index.html`
(title/meta), the masthead + receipt header in `src/App.tsx` /
`src/components/Receipt.tsx`, and this README.
