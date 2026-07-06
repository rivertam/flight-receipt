import { useEffect, useMemo, useState } from 'react'
import { findAirport, type Airport } from './lib/airports'
import { flightImpact, type Cabin } from './lib/emissions'
import { formatTonnes } from './lib/format'
import { FlightForm } from './components/FlightForm'
import { Receipt } from './components/Receipt'
import { LifestyleChart } from './components/LifestyleChart'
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
  const [checked, setChecked] = useState<ReadonlySet<string>>(new Set())

  const impact = useMemo(() => flightImpact(state), [state])

  useEffect(() => {
    const params = new URLSearchParams()
    params.set('from', state.from.iata)
    params.set('to', state.to.iata)
    if (state.cabin !== 'economy') params.set('cabin', state.cabin)
    if (!state.roundTrip) params.set('oneway', '1')
    window.history.replaceState(null, '', `?${params.toString()}`)
    document.title = `${state.from.iata} ${state.roundTrip ? '⇄' : '→'} ${state.to.iata} · ${formatTonnes(impact.tonnesCO2e)} CO₂e — Flight Receipt`
  }, [state, impact])

  function toggleAction(id: string) {
    setChecked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="wrap">
      <header className="masthead">
        <h1>Flight Receipt</h1>
        <p>
          Every ticket has a price that isn’t printed on it. Enter a flight and see the itemized
          bill the atmosphere picks up.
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
        from={state.from}
        to={state.to}
        cabin={state.cabin}
        roundTrip={state.roundTrip}
        impact={impact}
      />

      <LifestyleChart
        flightTonnes={impact.tonnesCO2e}
        roundTrip={state.roundTrip}
        toCity={state.to.city}
        checked={checked}
        onToggle={toggleAction}
      />

      <BudgetChart flightTonnes={impact.tonnesCO2e} budgetYears={impact.travelBudgetYears} />

      <Sources />

      <footer className="site-foot">
        <p>
          Estimates, honestly sourced. Share this exact flight by copying the URL — it’s all in
          there.
        </p>
      </footer>
    </div>
  )
}
