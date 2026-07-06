import { SMALL_STUFF } from '../lib/reference-data'
import { formatCount } from '../lib/format'

interface SmallStuffProps {
  flightTonnes: number
}

export function SmallStuff({ flightTonnes }: SmallStuffProps) {
  const kg = flightTonnes * 1000
  return (
    <section className="section">
      <h2>The small stuff, at flight scale</h2>
      <p className="section-sub">
        The everyday items climate guilt usually lands on, converted into this one trip. Each tile
        is the number it takes to add up to the flight.
      </p>
      <div className="tiles">
        {SMALL_STUFF.map((item) => (
          <div className="tile" key={item.id}>
            <div className="tile-number">{formatCount(kg / item.kgEach)}</div>
            <div className="tile-label">{item.label}</div>
            <div className="tile-basis">{item.basis}</div>
          </div>
        ))}
      </div>
      <p className="chart-note">
        None of this says straws don’t matter. It says they’re a rounding error next to an
        itinerary — get the big decisions right and the small ones stop carrying the guilt.
      </p>
    </section>
  )
}
