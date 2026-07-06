import { LIFESTYLE_ACTIONS } from '../lib/reference-data'
import { formatTonnes } from '../lib/format'
import { TooltipLayer, useTooltip } from './Tooltip'

interface LifestyleChartProps {
  flightTonnes: number
  roundTrip: boolean
  toCity: string
  checked: ReadonlySet<string>
  onToggle: (id: string) => void
}

export function LifestyleChart({
  flightTonnes,
  roundTrip,
  toCity,
  checked,
  onToggle,
}: LifestyleChartProps) {
  const { tip, show, hide } = useTooltip()
  const scaleMax = Math.max(flightTonnes, ...LIFESTYLE_ACTIONS.map((a) => a.tonnesPerYear))
  const savedPerYear = LIFESTYLE_ACTIONS.filter((a) => checked.has(a.id)).reduce(
    (sum, a) => sum + a.tonnesPerYear,
    0,
  )
  const yearsToWorkOff = savedPerYear > 0 ? flightTonnes / savedPerYear : null

  return (
    <section className="section">
      <h2>The flight vs. a year of trying</h2>
      <p className="section-sub">
        The {roundTrip ? 'round trip' : 'one-way flight'} to {toCity}, next to what a full year of
        each lifestyle change saves. Tick the ones you actually do.
      </p>
      <div className="chart-card">
        <div className="lifestyle-rows">
          <div className="lifestyle-row">
            <span className="row-head">
              <span className="swatch" style={{ background: 'var(--cost)' }} />
              This flight
            </span>
            <div className="bar-with-value">
              <div className="bar-h-track" style={{ flex: 1 }}>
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
              <span className="bar-value">+{formatTonnes(flightTonnes)}</span>
            </div>
          </div>
          <hr className="flight-row-divider" />
          {LIFESTYLE_ACTIONS.map((action) => {
            const isOn = checked.has(action.id)
            return (
              <div className="lifestyle-row" key={action.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={isOn}
                    onChange={() => onToggle(action.id)}
                  />
                  {action.label}
                </label>
                <div className="bar-with-value">
                  <div className="bar-h-track" style={{ flex: 1 }}>
                    <div
                      className="bar-h"
                      style={{
                        width: `${(action.tonnesPerYear / scaleMax) * 100}%`,
                        background: isOn ? 'var(--save)' : 'var(--inactive)',
                      }}
                      onMouseEnter={(e) =>
                        show(e, `${action.label}: −${action.tonnesPerYear} t CO₂e per year`)
                      }
                      onMouseLeave={hide}
                    />
                  </div>
                  <span className="bar-value">−{action.tonnesPerYear} t/yr</span>
                </div>
              </div>
            )
          })}
        </div>
        <p className="chart-note">
          {yearsToWorkOff === null ? (
            <>Tick a change to see how long it takes to work off this flight.</>
          ) : (
            <>
              Your selection saves <strong>{formatTonnes(savedPerYear)}/yr</strong> — keeping all
              of it up for{' '}
              <strong>
                {yearsToWorkOff >= 100 ? '100+' : yearsToWorkOff.toFixed(1)}{' '}
                {yearsToWorkOff.toFixed(1) === '1.0' ? 'year' : 'years'}
              </strong>{' '}
              equals this one flight.
            </>
          )}
        </p>
        <details className="data-table">
          <summary>Data table</summary>
          <table>
            <thead>
              <tr>
                <th>Item</th>
                <th>tCO₂e</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>This flight (one-off)</td>
                <td>+{flightTonnes.toFixed(2)}</td>
              </tr>
              {LIFESTYLE_ACTIONS.map((a) => (
                <tr key={a.id}>
                  <td>{a.label} (per year)</td>
                  <td>−{a.tonnesPerYear}</td>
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
