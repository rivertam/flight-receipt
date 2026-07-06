import { YEAR_EFFORTS } from '../lib/reference-data'
import { formatTonnes, formatYearsSpan } from '../lib/format'
import { TooltipLayer, useTooltip } from './Tooltip'

interface YearOfTryingProps {
  flightTonnes: number
  roundTrip: boolean
  toCity: string
}

export function YearOfTrying({ flightTonnes, roundTrip, toCity }: YearOfTryingProps) {
  const { tip, show, hide } = useTooltip()
  const scaleMax = Math.max(flightTonnes, ...YEAR_EFFORTS.map((e) => e.tonnesPerYear))
  const carFreeYears = flightTonnes / YEAR_EFFORTS[0].tonnesPerYear

  return (
    <section className="section">
      <h2>The flight vs. a year of trying</h2>
      <p className="section-sub">
        The {roundTrip ? 'round trip' : 'one-way flight'} to {toCity}, next to a full year of
        sustained effort — 365 days of each habit, kept up without a single lapse. The right-hand
        column is how long you’d have to keep it up to equal this one itinerary.
      </p>
      <div className="chart-card">
        <div className="effort-rows">
          <div className="effort-row">
            <span className="row-head">
              <span className="swatch" style={{ background: 'var(--cost)' }} />
              <strong>This flight</strong>
            </span>
            <div className="bar-h-track">
              <div
                className="bar-h"
                style={{
                  width: `${(flightTonnes / scaleMax) * 100}%`,
                  background: 'var(--cost)',
                }}
                onMouseEnter={(e) =>
                  show(e, `One ${roundTrip ? 'round trip' : 'flight'}: ${formatTonnes(flightTonnes)} CO₂e`)
                }
                onMouseLeave={hide}
              />
            </div>
            <span className="row-equals">
              <strong>+{formatTonnes(flightTonnes)}</strong>
            </span>
          </div>
          <hr className="flight-row-divider" />
          {YEAR_EFFORTS.map((effort) => {
            const years = flightTonnes / effort.tonnesPerYear
            return (
              <div className="effort-row" key={effort.id}>
                <span className="row-head">{effort.label}</span>
                <div className="bar-h-track">
                  <div
                    className="bar-h"
                    style={{
                      width: `${(effort.tonnesPerYear / scaleMax) * 100}%`,
                      background: 'var(--save)',
                    }}
                    onMouseEnter={(e) =>
                      show(
                        e,
                        `${effort.label}: saves ≈${effort.tonnesPerYear} t CO₂e per year (${effort.basis})`,
                      )
                    }
                    onMouseLeave={hide}
                  />
                </div>
                <span className="row-equals">
                  <strong>≈ {formatYearsSpan(years)} yr</strong>
                  <span className="per-year">−{effort.tonnesPerYear} t/yr</span>
                </span>
              </div>
            )
          })}
        </div>
        <p className="chart-note">
          Skipping this one trip does as much as{' '}
          <strong>{formatYearsSpan(carFreeYears)} years without a car</strong>. The habits matter —
          but one line in a calendar can outweigh hundreds of days of discipline. If you’re
          rationing willpower, spend it where the tonnes are.
        </p>
        <details className="data-table">
          <summary>Data table</summary>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>tCO₂e/yr saved</th>
                <th>Years to equal flight</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>This flight (one-off)</td>
                <td>+{flightTonnes.toFixed(2)}</td>
                <td>—</td>
              </tr>
              {YEAR_EFFORTS.map((e) => (
                <tr key={e.id}>
                  <td>{e.label}</td>
                  <td>−{e.tonnesPerYear}</td>
                  <td>{formatYearsSpan(flightTonnes / e.tonnesPerYear)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <TooltipLayer tip={tip} />
      </div>
    </section>
  )
}
