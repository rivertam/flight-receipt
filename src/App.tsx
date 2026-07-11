import { useEffect, useMemo, useRef, useState } from 'react'
import { findAirport, type Airport } from './lib/airports'
import { flightImpact, type Cabin } from './lib/emissions'
import { formatTonnes, formatYearsSpan } from './lib/format'
import { FlightForm } from './components/FlightForm'
import { Receipt } from './components/Receipt'
import { ComparisonScale } from './components/ComparisonScale'
import { BudgetChart } from './components/BudgetChart'
import { copyElementAsImage } from './lib/receipt-image'
import { PLANES_RECEIPT_PATH } from './lib/site'

const CABINS: Cabin[] = ['economy', 'business', 'first']

interface FlightState {
  from: Airport | null
  to: Airport | null
  cabin: Cabin
  roundTrip: boolean
}

interface FlightRoute {
  from: Airport
  to: Airport
  cabin: Cabin
  roundTrip: boolean
}

function initialState(): FlightState {
  const params = new URLSearchParams(window.location.search)
  const cabinParam = params.get('cabin') as Cabin | null
  return {
    from: findAirport(params.get('from') ?? '') ?? null,
    to: findAirport(params.get('to') ?? '') ?? null,
    cabin: cabinParam && CABINS.includes(cabinParam) ? cabinParam : 'economy',
    roundTrip: params.get('oneway') === null,
  }
}

/** Route query shared by the URL bar, the QR code, and the receipt-page CTA. */
function routeSearchParams(route: FlightRoute): URLSearchParams {
  const params = new URLSearchParams()
  params.set('from', route.from.iata)
  params.set('to', route.to.iata)
  if (route.cabin !== 'economy') params.set('cabin', route.cabin)
  if (!route.roundTrip) params.set('oneway', '1')
  return params
}

export default function App() {
  const [state, setState] = useState<FlightState>(initialState)
  const [revealed, setRevealed] = useState(() => state.from !== null && state.to !== null)
  const receiptRef = useRef<HTMLDivElement>(null)
  const [imageState, setImageState] = useState<'idle' | 'busy' | 'copied' | 'downloaded' | 'failed'>(
    'idle',
  )

  const { from, to } = state
  const route = from && to ? { ...state, from, to } : null

  const impact = useMemo(() => (route ? flightImpact(route) : null), [state])
  const cabinYears = useMemo(
    () =>
      route
        ? (Object.fromEntries(
            CABINS.map((cabin) => [cabin, flightImpact({ ...route, cabin }).travelBudgetYears]),
          ) as Record<Cabin, number>)
        : null,
    [state],
  )

  useEffect(() => {
    if (!revealed || !route || !impact) return
    const params = routeSearchParams(route)
    window.history.replaceState(null, '', `?${params.toString()}${window.location.hash}`)
    document.title = `${route.from.iata} ${route.roundTrip ? '⇄' : '→'} ${route.to.iata} · ${formatTonnes(impact.tonnesCO2e)} CO₂e — Flight Receipt`
  }, [revealed, state, impact])

  const receiptHref = route
    ? `${PLANES_RECEIPT_PATH}?${routeSearchParams(route).toString()}`
    : PLANES_RECEIPT_PATH

  async function downloadImage() {
    const el = receiptRef.current
    if (!el || !route || imageState === 'busy') return
    setImageState('busy')
    try {
      const outcome = await copyElementAsImage(el, `flight-receipt-${route.from.iata}-${route.to.iata}.png`, {
        omit: ['.receipt-share'],
      })
      setImageState(outcome)
    } catch {
      setImageState('failed')
    }
    setTimeout(() => setImageState('idle'), 2500)
  }

  const downloadLabel = {
    idle: 'Download image',
    busy: 'Preparing image…',
    copied: 'Image copied',
    downloaded: 'Image downloaded',
    failed: 'Couldn’t download — sorry',
  }[imageState]

  return (
    <div className="wrap">
      <FlightForm
        from={state.from}
        to={state.to}
        cabin={state.cabin}
        roundTrip={state.roundTrip}
        onFrom={(from) => setState((s) => ({ ...s, from }))}
        onTo={(to) => setState((s) => ({ ...s, to }))}
        onCabin={(cabin) => setState((s) => ({ ...s, cabin }))}
        onRoundTrip={(roundTrip) => setState((s) => ({ ...s, roundTrip }))}
        showReveal={!revealed}
        canReveal={route !== null}
        onReveal={() => setRevealed(true)}
      />

      {revealed && route && impact && cabinYears && (
        <>
          {impact.tonnesCO2e > 0 && (
            <p className="pull-quote">
              That last line means this one {route.roundTrip ? 'trip' : 'flight'} spends{' '}
              <span className="mark">≈{formatYearsSpan(impact.travelBudgetYears)} years</span>{' '}
              of your travel allowance — the ≈0.43 t a year the 2030 target leaves for{' '}
              <em>all</em> getting around. <a href="#allowance">the math ↓</a>
            </p>
          )}

          <ComparisonScale
            scaleKg={impact.tonnesCO2e * 1000}
            title="The flight vs. everything else"
            subject={{
              label: 'This flight',
              detail: `one ${route.roundTrip ? 'round trip' : 'flight'} to ${route.to.city}, one seat`,
              kg: impact.tonnesCO2e * 1000,
              sourceIds: ['myclimate', 'lee2021'],
            }}
            iceM2={impact.iceM2}
            showIce={impact.iceM2 >= 0.05}
          />

          <div className="reveal-cta">
            <a className="reveal-cta-link" href={receiptHref} target="_blank" rel="noreferrer">
              Open receipt
            </a>
            <button type="button" className="reveal-cta-btn" onClick={downloadImage}>
              {downloadLabel}
            </button>
          </div>

          <BudgetChart flightTonnes={impact.tonnesCO2e} cabinYears={cabinYears} />

          <div className="visually-hidden" aria-hidden="true" inert>
            <Receipt
              key={`${route.from.iata}-${route.to.iata}-${route.cabin}-${route.roundTrip}`}
              from={route.from}
              to={route.to}
              cabin={route.cabin}
              roundTrip={route.roundTrip}
              impact={impact}
              animate={false}
              receiptRef={receiptRef}
            />
          </div>
        </>
      )}

      <footer className="site-foot">
        <p>
          Every number here is an estimate, and every estimate has a source — click the small
          blue numbers to check the math. To hand someone this exact flight, copy the URL; the
          route rides along in the address. More comparisons at <a href="/">howbad.org</a>.
        </p>
      </footer>
    </div>
  )
}
