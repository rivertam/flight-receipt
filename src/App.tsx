import { useEffect, useMemo, useState } from 'react'
import { findAirport, type Airport } from './lib/airports'
import { flightImpact, type Cabin } from './lib/emissions'
import { formatTonnes } from './lib/format'
import { FlightForm } from './components/FlightForm'
import { Receipt } from './components/Receipt'
import { FlightScale } from './components/FlightScale'
import { BudgetChart } from './components/BudgetChart'
import { Sources } from './components/Sources'

const DEFAULT_ROUTES: [string, string][] = [
  ['LHR', 'JFK'],
  ['LAX', 'CDG'],
  ['BER', 'CPT'],
  ['ARN', 'BKK'],
  ['CPH', 'DXB'],
  ['CDG', 'ORD'],
  ['SFO', 'NRT'],
]

const CABINS: Cabin[] = ['economy', 'business', 'first']

interface FlightState {
  from: Airport
  to: Airport
  cabin: Cabin
  roundTrip: boolean
}

function initialState(): FlightState {
  const params = new URLSearchParams(window.location.search)
  const from = findAirport(params.get('from') ?? '')
  const to = findAirport(params.get('to') ?? '')
  const cabinParam = params.get('cabin') as Cabin | null
  const cabin = cabinParam && CABINS.includes(cabinParam) ? cabinParam : 'economy'
  const roundTrip = params.get('oneway') === null

  if (from && to) return { from, to, cabin, roundTrip }

  const [f, t] = DEFAULT_ROUTES[Math.floor(Math.random() * DEFAULT_ROUTES.length)]
  return {
    from: findAirport(f) ?? findAirport('JFK')!,
    to: findAirport(t) ?? findAirport('CDG')!,
    cabin,
    roundTrip,
  }
}

export default function App() {
  const [state, setState] = useState<FlightState>(initialState)

  const impact = useMemo(() => flightImpact(state), [state])
  const cabinYears = useMemo(
    () =>
      Object.fromEntries(
        CABINS.map((cabin) => [cabin, flightImpact({ ...state, cabin }).travelBudgetYears]),
      ) as Record<Cabin, number>,
    [state],
  )

  useEffect(() => {
    const params = new URLSearchParams()
    params.set('from', state.from.iata)
    params.set('to', state.to.iata)
    if (state.cabin !== 'economy') params.set('cabin', state.cabin)
    if (!state.roundTrip) params.set('oneway', '1')
    window.history.replaceState(null, '', `?${params.toString()}`)
    document.title = `${state.from.iata} ${state.roundTrip ? '⇄' : '→'} ${state.to.iata} · ${formatTonnes(impact.tonnesCO2e)} CO₂e — Flight Receipt`
  }, [state, impact])

  return (
    <div className="wrap">
      <header className="masthead">
        <h1>Flight Receipt</h1>
        <p>
          Almost nobody gets shown these numbers when they buy a ticket. That’s all this is — no
          scolding, nothing for sale. Pick a flight and see what one trip adds to the sky, next
          to a whole year of the small stuff most of us quietly try at (the tote bag, the
          refilled bottle, the pang over a Diet Coke). It’s surprisingly hard to know which
          habits are teaspoons and which are bathtubs. Every little blue number links to its
          source.
        </p>
      </header>

      <FlightForm
        from={state.from}
        to={state.to}
        cabin={state.cabin}
        roundTrip={state.roundTrip}
        onFrom={(from) => setState((s) => ({ ...s, from }))}
        onTo={(to) => setState((s) => ({ ...s, to }))}
        onCabin={(cabin) => setState((s) => ({ ...s, cabin }))}
        onRoundTrip={(roundTrip) => setState((s) => ({ ...s, roundTrip }))}
      />

      <Receipt
        key={`${state.from.iata}-${state.to.iata}-${state.cabin}-${state.roundTrip}`}
        from={state.from}
        to={state.to}
        cabin={state.cabin}
        roundTrip={state.roundTrip}
        impact={impact}
      />

      <FlightScale
        flightTonnes={impact.tonnesCO2e}
        roundTrip={state.roundTrip}
        toCity={state.to.city}
      />

      <BudgetChart
        flightTonnes={impact.tonnesCO2e}
        budgetYears={impact.travelBudgetYears}
        cabinYears={cabinYears}
      />

      <Sources />

      <footer className="site-foot">
        <p>
          Every number here is an estimate, and every estimate has a source — click the small
          blue numbers to check the math. To hand someone this exact flight, copy the URL; the
          route rides along in the address.
        </p>
      </footer>
    </div>
  )
}
