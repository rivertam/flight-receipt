# Flight Receipt

**The part of the fare you don't pay.** Enter a flight, get the itemized bill the
atmosphere picks up: CO₂e, Arctic sea ice loss, and how much of a Paris-aligned
personal travel budget one itinerary consumes — plus what the same tonnes look
like as cheeseburgers, plastic straws, or years of composting.

A revival of [Shame Plane](https://web.archive.org/web/2020/https://shameplane.com/)
(2019–2024). Contemporary reporting — the
[Thomson Reuters Foundation](https://www.euronews.com/2019/08/08/flight-shame-website-spells-out-emissions-toll-on-global-climate)
and [Fast Company](https://www.fastcompany.com/90378092/this-site-will-show-you-exactly-how-ashamed-you-should-be-of-flying)
— credits Stockholm web and typeface designer **Victor Muller**, who built it as a
personal project; the site itself signed off with a link to his studio page,
[Grafik + Program](https://web.archive.org/web/20210127130235/https://grafikprogram.com/).
This version keeps his data and sources, fixes two calculation bugs, and retires
the shame: it's a bill, not a verdict.

## Develop

```bash
bun install
bun run dev        # dev server
bun run test       # emissions math + render smoke tests (vitest)
bun run typecheck  # tsc
bun run build      # production build → dist/
```

No backend. Everything (airport data, math) runs client-side, so `dist/` deploys
to any static host: Netlify, Vercel, Cloudflare Pages, GitHub Pages.

## What's on the page

1. **The receipt** — prints from a little thermal-printer slot: CO₂e (myclimate
   model), Arctic sea ice melted (Notz & Stroeve 2016) drawn to scale beside a
   yoga mat, queen bed, and parking spot, and the total: years of 1.5 °C travel
   allowance consumed. Plus a per-route barcode and a copy-to-share button.
2. **The flight vs. everything else** — absolute activity footprints, never
   savings-vs-a-baseline: a year of gas-car driving at the US average (EPA), a
   year of EV driving, a year of average/vegetarian/vegan meals (Scarborough et
   al. 2014), a year's food waste, a summer of A/C, a bottle-a-day habit, a
   straw-a-day habit, and 30 ChatGPT queries a day (OpenAI's ≈0.34 Wh/query).
   A toggle animates the same bars into flight-equivalents, re-pricing the
   trip in each activity's own units ("6,500 gas miles", "2,700 vegan meals",
   "20,000,000 ChatGPT queries"). The thesis: get the big decisions right and
   the small ones stop carrying the guilt.
3. **The flight vs. your carbon budget** — per-person Paris-aligned footprint
   targets (1.5-Degree Lifestyles, Aalto/IGES: 3.0 → 2.5 → 1.4 → 0.7 t/yr), each
   with the slice available for all mobility, plus a legend explaining every
   benchmark.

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

### Deliberate deviations from the original site

1. **Fixed the x² bug.** The original computed `a*x^2` in JavaScript, where `^`
   is bitwise XOR — the quadratic term was silently dropped, understating
   long-haul flights ~10–15%. (Its published example, NY⇄Paris economy = 2.3 t,
   reproduces exactly with the bug; corrected it's ≈2.6 t.)
2. **Documented interpolation** between 1,500–2,500 km instead of the original's
   hard 2,000 km cutoff.
3. **Comparisons rethought.** The original's tick-what-you-do checkboxes
   ("going vegetarian saves 0.9 t/yr") assumed a baseline lifestyle. They're
   replaced with absolute amounts — a year of an activity is a year of that
   activity, whatever you already do — convertible into flight-equivalents.
4. **Carbon-fee line added** — EPA's $190/t social cost of carbon applied to
   full CO₂e, framed as the fee no ticket charges, kept out of the headline.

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
