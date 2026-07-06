import { useState } from 'react'
import { ACTIVITIES } from '../lib/reference-data'
import { formatCount, formatTonnes, formatTonnesSmart } from '../lib/format'
import { TooltipLayer, useTooltip } from './Tooltip'

type Mode = 'amounts' | 'equivalents'

interface FlightScaleProps {
  flightTonnes: number
  roundTrip: boolean
  toCity: string
}

export function FlightScale({ flightTonnes, roundTrip, toCity }: FlightScaleProps) {
  const { tip, show, hide } = useTooltip()
  const [mode, setMode] = useState<Mode>('amounts')
  const flightKg = flightTonnes * 1000
  const typicalTonnes = (a: (typeof ACTIVITIES)[number]) => (a.typicalAmount * a.kgPerUnit) / 1000
  const scaleMax = Math.max(flightTonnes, ...ACTIVITIES.map(typicalTonnes))

  return (
    <section className="section">
      <h2>The flight vs. everything else</h2>
      <p className="section-sub">
        Absolute amounts, not savings against somebody’s assumed lifestyle — a year of vegan
        eating is just what that food weighs, whether or not you already live it. Flip the toggle
        to re-price the {roundTrip ? 'round trip' : 'flight'} to {toCity} in each activity’s own
        units.
      </p>
      <div className="chart-card">
        <div className="seg-toggle" role="group" aria-label="Comparison view">
          <button
            type="button"
            aria-pressed={mode === 'amounts'}
            onClick={() => setMode('amounts')}
          >
            Typical amounts
          </button>
          <button
            type="button"
            aria-pressed={mode === 'equivalents'}
            onClick={() => setMode('equivalents')}
          >
            This flight, in other units
          </button>
        </div>

        {mode === 'amounts' ? (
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
                <strong>{formatTonnes(flightTonnes)}</strong>
              </span>
            </div>
            <hr className="flight-row-divider" />
            {ACTIVITIES.map((activity) => {
              const tonnes = typicalTonnes(activity)
              return (
                <div className="effort-row" key={activity.id}>
                  <span className="row-head">
                    {activity.noun}
                    <span className="row-detail">{activity.typicalLabel}</span>
                  </span>
                  <div className="bar-h-track">
                    <div
                      className="bar-h"
                      style={{
                        width: `${(tonnes / scaleMax) * 100}%`,
                        background: 'var(--save)',
                      }}
                      onMouseEnter={(e) => show(e, `${activity.noun}: ${activity.basis}`)}
                      onMouseLeave={hide}
                    />
                  </div>
                  <span className="row-equals">
                    <strong>{formatTonnesSmart(tonnes)}</strong>
                  </span>
                </div>
              )
            })}
          </div>
        ) : (
          <div className="tiles">
            {ACTIVITIES.map((activity) => (
              <div className="tile" key={activity.id}>
                <div className="tile-number">{formatCount(flightKg / activity.kgPerUnit)}</div>
                <div className="tile-label">{activity.unitLabel}</div>
                <div className="tile-basis">{activity.basis}</div>
              </div>
            ))}
          </div>
        )}

        <p className="chart-note">
          One itinerary outweighs almost every full-year line on this list. The habits still count
          — but if you’re rationing willpower, spend it where the tonnes are: the trips, the car,
          the plate. The straws will round themselves.
        </p>
        <details className="data-table">
          <summary>Data table</summary>
          <table>
            <thead>
              <tr>
                <th>Activity</th>
                <th>Typical amount</th>
                <th>tCO₂e</th>
                <th>This flight ≈</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>This flight (one seat)</td>
                <td>—</td>
                <td>{flightTonnes.toFixed(2)}</td>
                <td>—</td>
              </tr>
              {ACTIVITIES.map((a) => (
                <tr key={a.id}>
                  <td>{a.noun}</td>
                  <td>{a.typicalLabel}</td>
                  <td>{typicalTonnes(a).toFixed(3)}</td>
                  <td>
                    {formatCount(flightKg / a.kgPerUnit)} {a.unitLabel}
                  </td>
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
