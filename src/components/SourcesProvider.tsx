import { useEffect, useRef, useState, type ReactNode } from 'react'
import { SOURCES } from '../lib/sources'
import { Cite } from './Cite'
import { SourcesContext } from './sources-context'

function anchorFromHash(hash: string): string | null {
  return hash.startsWith('#src-') ? hash.slice(5) : null
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'

export function SourcesProvider({ children }: { children: ReactNode }) {
  const initialAnchor = typeof window === 'undefined' ? null : anchorFromHash(window.location.hash)
  const [open, setOpen] = useState(() => initialAnchor !== null)
  const [focusAnchor, setFocusAnchor] = useState<string | null>(() => initialAnchor)
  const lastFocused = useRef<HTMLElement | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)
  const drawerRef = useRef<HTMLDivElement | null>(null)

  function openSources(anchor?: string) {
    lastFocused.current = document.activeElement as HTMLElement | null
    if (anchor) setFocusAnchor(anchor)
    setOpen(true)
  }

  function closeSources() {
    setOpen(false)
    lastFocused.current?.focus()
  }

  useEffect(() => {
    function syncFromHash() {
      const anchor = anchorFromHash(window.location.hash)
      if (anchor) {
        setFocusAnchor(anchor)
        setOpen(true)
      }
    }
    window.addEventListener('hashchange', syncFromHash)
    return () => window.removeEventListener('hashchange', syncFromHash)
  }, [])

  useEffect(() => {
    if (!open) return
    closeButtonRef.current?.focus()
    if (focusAnchor) {
      document.getElementById(`src-${focusAnchor}`)?.scrollIntoView({ block: 'nearest' })
    }
  }, [open, focusAnchor])

  useEffect(() => {
    if (!open) return
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previousOverflow
    }
  }, [open])

  useEffect(() => {
    if (!open) return

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        closeSources()
        return
      }
      if (e.key !== 'Tab' || !drawerRef.current) return

      const focusable = Array.from(
        drawerRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      )
      if (focusable.length === 0) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      const active = document.activeElement as HTMLElement | null

      if (e.shiftKey) {
        if (active === first || !drawerRef.current.contains(active)) {
          e.preventDefault()
          last.focus()
        }
      } else if (active === last || !drawerRef.current.contains(active)) {
        e.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  return (
    <SourcesContext.Provider value={{ openSources, closeSources }}>
      {children}
      {open && (
        <>
          <div className="sources-backdrop" onClick={closeSources} />
          <div
            className="sources-drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Sources"
            ref={drawerRef}
          >
            <div className="sources-drawer-head">
              <h2>Check the math</h2>
              <button
                type="button"
                className="sources-close"
                onClick={closeSources}
                aria-label="Close sources"
                ref={closeButtonRef}
              >
                ×
              </button>
            </div>
            <div className="sources-drawer-body">
              <p className="section-sub">
                Every small blue number on this page lands on one of the numbered cards below;
                click one and the matching card lights up. Each card links out to the primary
                source.
              </p>
              <p className="about-copy">
                Flight Receipt is an independent revival of{' '}
                <a href="https://web.archive.org/web/2020/https://shameplane.com/">Shame Plane</a>{' '}
                (2019–2024), the small site that made this calculation famous. Reporting at the
                time — the Thomson Reuters Foundation <Cite id="credit-trf" /> and Fast Company{' '}
                <Cite id="credit-fastco" /> — credits Stockholm web and typeface designer{' '}
                <strong>Victor Muller</strong>, who built it as a personal project about his own
                flying; the site signed off with a link to his studio page,{' '}
                <a href="https://web.archive.org/web/20210127130235/https://grafikprogram.com/">
                  Grafik + Program
                </a>
                . This version keeps his data and sources, fixes three calculation bugs (an
                operator typo that silently dropped the distance-squared term, a hard model cutoff
                where the documentation interpolates, and cabin-class weights swapped between the
                short- and long-haul models), and retires the shame: it’s a bill, not a verdict.
                No affiliation, no funding, nothing for sale.
              </p>
              <div className="sources-grid">
                {SOURCES.map((s, i) => (
                  <a
                    className={`source-card${s.anchor === focusAnchor ? ' focused' : ''}`}
                    key={s.anchor}
                    id={`src-${s.anchor}`}
                    href={s.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span className="src-top">
                      <span className="src-kicker">{s.kicker}</span>
                      <span className="src-num">{i + 1}</span>
                    </span>
                    <span className="src-title">{s.title}</span>
                  </a>
                ))}
              </div>
              <details className="methodology">
                <summary>How the numbers are computed</summary>
                <ul>
                  <li>
                    Per-passenger <em>fuel</em> follows the myclimate flight formula{' '}
                    <code>F = (a·x² + b·x + c) / (S·PLF) · (1−CF) · CW</code>, where{' '}
                    <code>x</code> is great-circle distance plus a detour constant (50 km
                    short-haul / 125 km long-haul). Flights under 1,500 km use the short-haul
                    curve, over 2,500 km the long-haul curve, linearly interpolated between.
                    Burning a kg of jet fuel emits 3.15 kg of CO₂; making and delivering that kg
                    adds 0.51 kg CO₂e (“making the fuel”). <Cite id="myclimate" /> The 2018
                    parameters are kept from the original site; fleets have grown somewhat more
                    efficient since, so per-seat numbers likely run slightly high.
                  </li>
                  <li>
                    The altitude lines price aviation’s non-CO₂ warming on the 100-year clock
                    (GWP100): contrail cirrus at 0.63× the combustion CO₂, and net NOx + aerosols +
                    water vapour at 0.11×, both from Lee et al. (2021), Table 5{' '}
                    <Cite id="lee2021" /> — the same table the UK’s official 2025 conversion
                    factors round to their ×1.7 aviation uplift, likewise applied to combustion
                    CO₂ only. <Cite id="defra2025" /> GWP100 keeps flights in the same currency as
                    every other number on this page; a 20-year clock would run the altitude lines
                    ≈4× larger.
                  </li>
                  <li>
                    The contrail line is then re-priced by where the route flies. Teoh et al.
                    (2024) publish contrail climate forcing per km flown in eleven regions;
                    divided by the global mean these become the receipt’s “sky factor” — North
                    Atlantic ≈2.4×, Europe ≈1.4×, China ≈0.28×, unlisted airspace 1.0 — averaged
                    along the great circle. <Cite id="teoh2024" /> Contrails are weather: ≈2.7% of
                    flights cause 80% of the forcing, so the line is this route’s expected value,
                    not a measurement of your flight — and its central estimate is genuinely
                    uncertain (Lee’s 5–95% band spans ≈⅓×–1.7×; Teoh’s newer simulation lands near
                    the bottom of it). Premium cabins scale every line alike — a floor-space
                    allocation of the whole aircraft, the same convention as the UK seating-class
                    factors; the plane, not the seat, makes the contrail.
                  </li>
                  <li>
                    Three corrections to the original Shame Plane implementation: its{' '}
                    <code>a·x²</code> term was silently dropped by a JavaScript operator bug (
                    <code>^</code> is XOR, not power), understating long-haul flights by roughly
                    10–15%; it used a hard 2,000 km cutoff instead of the documented
                    interpolation; and it swapped the cabin-class weights between the haul models
                    — the myclimate table gives short-haul economy 0.96 / business 1.26 and
                    long-haul economy 0.80 / business 1.54 (lie-flat business claims more of a
                    wide-body’s floor), so the original overbilled long-haul economy by ≈20% and
                    underbilled long-haul business by ≈18%.
                  </li>
                  <li>
                    Arctic sea ice: 3 m² of September sea-ice loss per tonne of CO₂ (Notz &amp;
                    Stroeve, Science, 2016). The coefficient is defined per tonne of CO₂ — not
                    CO₂e — so the receipt bills it on the jet-fuel CO₂ line only; contrails don’t
                    melt receipt ice. <Cite id="seaice" />
                  </li>
                  <li>
                    Travel allowance: the 1.5-Degree Lifestyles report’s 2030 milestone leaves
                    0.425 tCO₂e per person per year for all mobility — 17% of the 2.5 t/yr
                    footprint target (Annex D, Table D.1); that’s the ≈0.43 t/yr on the receipt,
                    and “travel allowance used” divides this flight by it. The report calls the
                    per-domain split indicative — a person who spends less of their total on
                    housing or diet can spend more of it on travel. <Cite id="budgets" />
                  </li>
                  <li>
                    The comparison chart sets one CO2e scale as full bar width: a flight, an order,
                    or — on the hub — one person’s 2030 1.5 °C year (≈2.5 t), drawn as a stacked
                    bar of indicative domain shares (food ≈0.725 t, housing, travel ≈0.425 t, goods,
                    services, leisure). <Cite id="budgets" /> Each domain row — transport, food,
                    home, habits — picks a concrete unit and count so the bar stays readable (miles,
                    tanks of gas, NYC→LA drives, meals, A/C hours) instead of “average American”
                    period ladders. Header chips rewrite a row into a make-up story (skip driving,
                    switch those miles to an EV, swap meals to vegan, sweat out the A/C, skip the
                    soda). When a habit has a frequency (e.g. burgers per week), rows switch to
                    per-day rates and a Day/Week/Month chip sets how much of that rate the bar
                    shows; the hub and one-off orders stay absolute counts. Factors: gas car ≈0.40
                    kg/mi <Cite id="cars" />; EV ≈0.10 kg/mi <Cite id="ev" />; Scarborough meals{' '}
                    <Cite id="diets" />; hamburger ≈3.6 kg US-typical <Cite id="meat" />{' '}
                    <Cite id="heller" />; A/C, bottles, soda, ChatGPT as cited below.
                    Order-of-magnitude by design.
                  </li>
                  <li>
                    AI queries: OpenAI puts the average ChatGPT query at ≈0.34 Wh — ≈0.13 g CO₂e
                    at the US grid average, the figure used here. <Cite id="ai-openai" /> Google’s
                    measured median for a Gemini text prompt is lower still (0.24 Wh, 0.03 g CO₂e
                    market-based). <Cite id="ai-google" /> Both numbers are company-reported and
                    exclude model training; the chart deliberately uses the higher of the two.
                    Either way, a year of heavy chatbot use is invisible next to a flight. The
                    “vibe coding this site” line prices this site’s own build — ≈15 hours of Claude
                    (Fable 5) at max effort. Per-token energy follows Couch’s coding-agent
                    estimate, which hangs Anthropic’s billing rates on Epoch AI’s measured ≈0.3 Wh
                    GPT-4o query <Cite id="ai-agent" /> <Cite id="ai-epoch" />; at Fable’s price
                    tier, ≈1.5M generated tokens (≈2.9 kWh) plus ≈80M re-read, nearly all
                    prompt-cache hits (≈3.1 kWh), come to ≈6 kWh — an H100 loafing along at ≈40%
                    for the full 15 hours — ≈2.2 kg CO₂e at the U.S. grid average{' '}
                    <Cite id="grid" />. Call it a year and a half of the thirty-queries-a-day habit
                    per build, and still a rounding error on the flight.
                  </li>
                  <li>
                    “Externalities billed separately” is the literal situation, not just a joke: a
                    web of postwar aviation treaties keeps jet fuel on international flights
                    effectively untaxed, and most international fares still reach the gate without
                    a carbon price — flights within Europe, covered by the EU and UK emissions
                    trading schemes, are the main exception.
                  </li>
                </ul>
              </details>
            </div>
          </div>
        </>
      )}
    </SourcesContext.Provider>
  )
}
