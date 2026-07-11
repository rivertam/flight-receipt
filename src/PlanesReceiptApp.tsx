import { useEffect, useMemo } from 'react'
import { findAirport, type Airport } from './lib/airports'
import { flightImpact, type Cabin } from './lib/emissions'
import { formatTonnes } from './lib/format'
import { Receipt } from './components/Receipt'
import { PLANES_PATH } from './lib/site'

const CABINS: Cabin[] = ['economy', 'business', 'first']

interface FlightRoute {
  from: Airport
  to: Airport
  cabin: Cabin
  roundTrip: boolean
}

function parseRoute(): FlightRoute | null {
  const params = new URLSearchParams(window.location.search)
  const from = findAirport(params.get('from') ?? '')
  const to = findAirport(params.get('to') ?? '')
  if (!from || !to) return null
  const cabinParam = params.get('cabin') as Cabin | null
  const cabin = cabinParam && CABINS.includes(cabinParam) ? cabinParam : 'economy'
  const roundTrip = params.get('oneway') === null
  return { from, to, cabin, roundTrip }
}

export default function PlanesReceiptApp() {
  const route = useMemo(parseRoute, [])
  const impact = useMemo(() => (route ? flightImpact(route) : null), [route])

  useEffect(() => {
    if (!route || !impact) return
    document.title = `${route.from.iata} ${route.roundTrip ? '⇄' : '→'} ${route.to.iata} · ${formatTonnes(impact.tonnesCO2e)} CO₂e — Flight Receipt`
  }, [route, impact])

  if (!route || !impact) {
    return (
      <div className="wrap">
        <header className="hub-head">
          <h1 className="site-headline">Missing flight details</h1>
          <p className="lede">
            This receipt link is missing a route. Pick a flight to get an itemized bill.
          </p>
          <nav className="hub-nav" aria-label="Leaf tools">
            <a href={PLANES_PATH}>How bad is a flight?</a>
          </nav>
        </header>
      </div>
    )
  }

  return (
    <div className="wrap">
      <Receipt
        from={route.from}
        to={route.to}
        cabin={route.cabin}
        roundTrip={route.roundTrip}
        impact={impact}
        animate={false}
      />

      <footer className="site-foot">
        <p>
          Every number here is an estimate, and every estimate has a source — click the small
          blue numbers to check the math. More comparisons at <a href="/">howbad.org</a>.
        </p>
      </footer>
    </div>
  )
}
