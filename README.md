# Flight Receipt / howbad.org

**The part of the fare you don't pay.** Enter a flight (or a hamburger), get the
itemized bill the atmosphere picks up — then see it on a shared CO2e comparison
scale.

A revival of [Shame Plane](https://web.archive.org/web/2020/https://shameplane.com/)
(2019–2024). This version keeps the flight math and sources, fixes calculation
bugs, and expands the site into **howbad.org**: a hub chart plus leaf tools.

## Develop

```bash
bun install
bun run dev        # http://localhost:5173/  (hub); also /are/planes/ and /is/meat/
bun run test
bun run typecheck
bun run build      # → dist/
```

## URLs

Canonical host: **howbad.org** (`how-bad.com` redirects there — see
`docs/cloudflare-redirects.md`).

```
dist/
├── index.html           hub chart          → /
├── are/planes/          flight leaf        → /are/planes/
└── is/meat/             hamburger leaf     → /is/meat/
```

Aliases (dev + `public/_redirects`): `/flights`, `/are/flights`, `/is/a-flight`,
`/is/a-plane` → `/are/planes/`; `/are/hamburgers` → `/is/meat/?type=hamburgers`.

## What's on the site

1. **Hub** — comparison bars with no subject; default scale ≈ one quarter-pound
   burger. Each domain picks units that fit the scale.
2. **Planes** (`/are/planes`) — flight form, receipt (CO2e, ice, travel budget),
   chart scaled to that flight, sources.
3. **Meat** (`/is/meat`) — hamburger form, receipt (methane / feed / packing /
   add-ons), chart scaled to the order; ice only if ≥ ~0.5 m2.

## Methodology

See the long-form notes in git history / page sources for the myclimate fuel
model, Lee et al. altitude lines, Teoh sky factor, and Notz & Stroeve ice.
Meat defaults: Heller & Keoleian US quarter-pound (~3.7 kg) with Poore &
Nemecek add-on factors.

## Data

`src/data/airports.json` from OurAirports. Refresh: `bun run build-airports`.
