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
This version keeps his data and sources, fixes three calculation bugs, and retires
the shame: it's a bill, not a verdict.

## Develop

```bash
bun install
bun run dev        # dev server → http://localhost:5173/flights/
bun run test       # emissions math + render smoke tests (vitest)
bun run typecheck  # tsc
bun run build      # production build → dist/
```

The app is served under **howbadare.com/flights**, so it builds with a
`/flights/` base into `dist/flights/`. The build also copies `hub/index.html`
(the "How bad are…?" landing) to `dist/index.html`, served at the domain root.
The old **howbadisittofly.com** domain redirects to `howbadare.com/flights`
(Cloudflare Redirect Rule).

```
dist/
├── index.html          # hub landing        → howbadare.com/
└── flights/            # the flight app     → howbadare.com/flights
    ├── index.html
    └── assets/
```

No backend. Everything (airport data, math) runs client-side, so `dist/` deploys
to any static host: Netlify, Vercel, Cloudflare Pages, GitHub Pages.

## What's on the page

1. **The receipt** — prints from a little thermal-printer slot: CO₂e, itemized
   — jet-fuel CO₂ (myclimate model), contrail cirrus priced to the route's
   skies (Lee et al. 2021; Teoh et al. 2024), NOx, and fuel production — then
   Arctic sea ice melted by the CO₂ line (Notz & Stroeve 2016) drawn to scale
   beside a yoga mat, queen bed, and parking spot, and the total: years of
   1.5 °C travel allowance consumed. Plus a per-route barcode, a
   copy-to-share button, and a copy-as-image button that puts a PNG of the
   receipt on the clipboard (all client-side: the receipt DOM is serialized
   into an SVG `foreignObject` and rasterized on a canvas).
2. **The flight vs. everything else** — absolute activity footprints, never
   savings-vs-a-baseline: a year of gas-car driving at the US average (EPA), a
   year of EV driving, a year of average/vegetarian/vegan meals (Scarborough et
   al. 2014), a year's food waste, a summer of A/C, a bottle-a-day habit, a
   straw-a-day habit, and 30 ChatGPT queries a day (OpenAI's ≈0.34 Wh/query).
   A dashed line marks the flight on every bar, quoted in that row's own
   units ("6,500 gas miles", "2,700 vegan meals", "vibe coding this site
   ≈1,100 times" — one vibe-coding being the ≈15 h of Claude (Fable 5, max
   effort) that built this site: ≈1.5M tokens generated plus ≈80M re-read,
   nearly all prompt-cache hits, ≈6 kWh ≈2.2 kg CO₂e); tappable cut chips
   (go vegan, swap to an EV, compost…) carve their slices out of each year
   and pile them into a "your swaps, combined" bar, and a zoom panel redraws
   the seven little habits at the flight's own scale.
   The thesis: get the big decisions right and
   the small ones stop carrying the guilt.
3. **The flight vs. your travel allowance** — per-person Paris-aligned footprint
   targets (1.5-Degree Lifestyles, IGES/Aalto 2019: 2.5 → 1.4 → 0.7 t/yr for
   2030/2040/2050), each with the slice available for all mobility (17% / 14% /
   9%, Annex D Table D.1), plus a legend explaining every benchmark.

## Methodology

Per-passenger **fuel** follows the myclimate flight calculator formula (2018
parameter set, as used by the original site):

```
F_kg = ((a·x² + b·x + c) / (S · PLF)) · (1 − CF) · CW
```

where `x` = great-circle distance + detour constant (50 km short-haul, 125 km
long-haul), `S` = average seats, `PLF` = 0.77 load factor, `CF` = 4.9% belly
cargo share, `CW` = cabin-class weight (short-haul economy 0.96 / business
1.26 / first 2.4; long-haul 0.80 / 1.54 / 2.4). Flights ≤1,500 km use the
short-haul curve, ≥2,500 km the long-haul curve, linear interpolation between
(the cutoffs are applied to great-circle distance, before the detour constant
— the doc defines them on `x`; the difference is negligible).

The bill then itemizes that fuel, all lines in CO₂e on the 100-year clock
(GWP100):

| line | rate | source |
| --- | --- | --- |
| Jet fuel burned (CO₂) | 3.15 kg CO₂ / kg fuel | myclimate |
| Contrail cirrus | 0.63 × CO₂ × **sky factor** | Lee et al. (2021), Table 5 |
| NOx & other altitude effects | 0.11 × CO₂ | Lee et al. (2021), Table 5 |
| Making the fuel (well-to-tank) | 0.51 kg CO₂e / kg fuel | myclimate |

The 0.63 and 0.11 are Lee et al.'s 2018 CO₂-equivalences at GWP100: contrail
cirrus 652 Tg vs CO₂ 1034 Tg → 0.63; net NOx 163 + soot 11 + sulfate −84 +
water vapour 23 = 113 Tg → 0.11. At sky factor 1.0 the altitude lines total
CO₂ × 1.74 — the same table the UK's 2025 official conversion factors round
to their ×1.7 aviation uplift (also GWP100, also applied to combustion CO₂
only, never to well-to-tank).

The **sky factor** re-prices the contrail line by where the route flies.
Teoh et al. (2024, Table 2) publish contrail energy forcing per km flown in
eleven regions (bounding boxes in their Table S5), attributed to where each
contrail formed; divided by the global mean (0.164 × 10⁸ J m⁻¹) they become
dimensionless intensities — North Atlantic ≈2.4×, Europe ≈1.4×, USA ≈0.8×,
China ≈0.28×. The app samples the great circle every ≤200 km and averages;
unlisted airspace bills at the global mean (1.0). Only the *pattern* comes
from Teoh; the absolute level stays calibrated to Lee, the anchor of the
official conventions.

Honesty notes (the receipt's fine print says the same):

- **Contrails are a weather lottery.** ≈2.7% of flights cause 80% of annual
  contrail forcing (Teoh et al. 2024); the receipt prints the route's
  climatological expectation, not a measurement of your flight.
- **The 100-year clock is a choice.** It keeps flights in the same currency
  as every other number on the page (meals, miles — all GWP100, methane
  included). On a 20-year clock the altitude total runs ≈4× larger; myclimate
  itself has since raised its flat multiplier from 2 to 3, citing Lee et al.
  (2021) and SCNAT (2021) — the paper's rate-based (GWP*) arithmetic under
  current traffic growth. We follow the UK factors' GWP100 basis instead.
- **The contrail line is genuinely uncertain.** Lee's 5–95% band spans
  ≈⅓×–1.7× the central estimate, and the newest global simulation (Teoh et
  al. 2024) lands near the bottom of it (their contrail GWP100 is 0.30 vs
  Lee's 0.63). We print Lee's central value because it is what official
  factors use.
- **Cabin class scales every line alike**, contrails included — an
  allocation of the whole aircraft's impact by floor space, the same
  convention as the UK factors' seating-class multipliers. The plane, not
  the seat, makes the contrail; premium seats just claim more of the plane.
- **Very short hops are billed the same per-km contrail rate** even though
  they spend more of the trip below contrail altitudes — the official
  uplifts share this approximation (the UK methodology notes the evidence
  "relates to aviation emissions in their entirety").

### Deliberate deviations from the original site

1. **Fixed the x² bug.** The original computed `a*x^2` in JavaScript, where `^`
   is bitwise XOR — the quadratic term was silently dropped, understating
   long-haul flights ~10–15% (up to ~20% on the longest routes). (The archived
   site's own output for NY⇄Paris economy, 2.3 t, reproduces exactly with the
   bug; corrected, under the original's flat ×2 multiplier and its own cabin
   weights, it's ≈2.6 t.)
2. **Documented interpolation** between 1,500–2,500 km instead of the original's
   hard 2,000 km cutoff.
3. **Un-swapped the cabin-class weights.** The myclimate parameter table gives
   short-haul economy 0.96 / business 1.26 and long-haul economy 0.80 /
   business 1.54 — lie-flat business claims more of a wide-body's floor. The
   original had the two pairs exchanged, overbilling long-haul economy ≈20%
   and underbilling long-haul business ≈18%.
4. **Comparisons rethought.** The original's tick-what-you-do checkboxes
   ("going vegetarian saves 0.9 t/yr") assumed a baseline lifestyle. They're
   replaced with absolute amounts — a year of an activity is a year of that
   activity, whatever you already do — convertible into flight-equivalents.
5. **The flat ×2 multiplier retired for an itemized bill.** The original (and
   myclimate 2018) folded every non-CO₂ effect into `EF × 2`. This version
   itemizes contrail cirrus and NOx separately at Lee et al. (2021) GWP100
   rates, with the contrail line priced to the route's skies (Teoh et al.
   2024). Average skies reproduce the UK 2025 convention's arithmetic (the
   Lee table sums to ×1.74 on CO₂; the UK rounds it to 1.7); contrail-prone
   corridors bill more (NY⇄Paris economy round trip ≈2.5 t vs ≈2.2 t under
   the flat ×2), subtropical routes less (Beijing⇄Shanghai ≈0.32 t vs
   ≈0.48 t).
6. **Sea ice answers to CO₂ only.** Notz & Stroeve's 3 m² per tonne is defined
   per tonne of *CO₂* — the linear relationship is with cumulative carbon, and
   short-lived contrail forcing doesn't accumulate that way. The original
   applied it to the ×2 CO₂e total, roughly doubling the ice; here the ice
   line bills the jet-fuel CO₂ line alone.

## Data

`src/data/airports.json` is generated from the public-domain
[OurAirports](https://ourairports.com/data/) dataset (scheduled-service airports
with IATA codes, ~4,000 entries). Refresh with:

```bash
bun run build-airports
```

`src/data/metros.ts` is hand-curated on top of it: multi-airport city groupings
(IATA metro codes like NYC/LON/TYO) and alternate city names (Bombay, Saigon,
München), so searches like "NYC" or "Tokyo" reach airports whose OurAirports
municipality is Newark or Narita.

## Renaming

The identity lives in three places if you want a different name: `index.html`
(title/meta), the masthead + receipt header in `src/App.tsx` /
`src/components/Receipt.tsx`, and this README.
