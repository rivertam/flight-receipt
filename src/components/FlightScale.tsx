import { useState } from 'react'
import { ACTIVITIES } from '../lib/reference-data'
import { formatCount, formatTonnes, formatTonnesSmart, formatWhole, roundCount } from '../lib/format'
import { Cite } from './Cite'
import { TooltipLayer, useTooltip } from './Tooltip'

type Mode = 'amounts' | 'equivalents'

interface FlightScaleProps {
  flightTonnes: number
  roundTrip: boolean
  toCity: string
}

export function FlightScale({ flightTonnes, roundTrip, toCity }: FlightScaleProps) {
  const { tip, show, hide } = useTooltip()
  const [mode, setMode] = useState<Mode>(() =>
    new URLSearchParams(window.location.search).has('units') ? 'equivalents' : 'amounts',
  )
  const flightKg = flightTonnes * 1000
  const typicalTonnes = (a: (typeof ACTIVITIES)[number]) => (a.typicalAmount * a.kgPerUnit) / 1000
  const scaleMax = Math.max(flightTonnes, ...ACTIVITIES.map(typicalTonnes))
  const flightWidth = `${(flightTonnes / scaleMax) * 100}%`
  const soda = ACTIVITIES.find((a) => a.id === 'soda')!
  const colaYears = flightKg / soda.kgPerUnit / 365

  return (
    <section className="section">
      <h2>The flight vs. everything else</h2>
      <p className="section-sub">
        A number like {formatTonnes(flightTonnes)} is hard to feel. So here it is next to a whole
        year of everyday things — a year of driving, a year of dinners, a Diet Coke every single
        day. Every bar is an absolute amount: what the activity emits, full stop, never a
        “saving” against somebody’s assumed lifestyle. (A year of vegan meals weighs the same
        whether it’s your first or your twentieth.) Flip the toggle to weigh the{' '}
        {roundTrip ? 'round trip' : 'flight'} to {toCity} in miles, meals, and cans instead.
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
        {mode === 'equivalents' && (
          <p className="toggle-note">
            counts rounded to friendly numbers — the small ≈ line is the honest tonnage
          </p>
        )}

        <div className="effort-rows">
          <div className="effort-row">
            <span className="row-head">
              <span className="swatch" style={{ background: 'var(--cost)' }} />
              <strong>This flight</strong> <Cite id="myclimate" />
            </span>
            <div className="bar-h-track">
              <div
                className="bar-h"
                style={{ width: flightWidth, background: 'var(--cost)' }}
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
            const count = flightKg / activity.kgPerUnit
            const roundedTonnes = (roundCount(count) * activity.kgPerUnit) / 1000
            const habitYears = count / activity.typicalAmount
            const isAmounts = mode === 'amounts'
            return (
              <div className="effort-row" key={activity.id}>
                <span className="row-head">
                  {activity.noun}
                  <span className="row-detail">
                    {isAmounts ? activity.typicalLabel : activity.basis}{' '}
                    {activity.sourceIds.map((id) => (
                      <Cite key={id} id={id} />
                    ))}
                  </span>
                </span>
                <div className="bar-h-track">
                  <div
                    className="bar-h"
                    style={{
                      width: isAmounts
                        ? `${(tonnes / scaleMax) * 100}%`
                        : `${(roundedTonnes / scaleMax) * 100}%`,
                      background: 'var(--save)',
                    }}
                    onMouseEnter={(e) =>
                      show(
                        e,
                        isAmounts
                          ? `${activity.typicalLabel}: ${formatTonnesSmart(tonnes)} CO₂e (${activity.basis})`
                          : `${formatCount(count)} ${activity.unitLabel} ≈ ${formatTonnes(roundedTonnes)} CO₂e${habitYears >= 1.5 ? ` — the typical pace, kept up for ≈${formatCount(habitYears)} years` : ''} (exact match: ${formatWhole(count)})`,
                      )
                    }
                    onMouseLeave={hide}
                  />
                </div>
                <span className="row-equals">
                  <strong>
                    {isAmounts
                      ? formatTonnesSmart(tonnes)
                      : `${formatCount(count)} ${activity.unitShort}`}
                  </strong>
                  {!isAmounts && <span className="row-sub">≈{formatTonnes(roundedTonnes)}</span>}
                </span>
              </div>
            )
          })}
        </div>

        <p className="chart-note">
          Here’s the quiet point of this whole page: one trip outweighs almost every year-long
          line above it. The habits still count — but if you’re budgeting willpower, spend it
          where the tonnes are: the flights, then the car, then the plate. The straws will round
          themselves.
        </p>
        <p className="chart-note caveat">
          A caveat, so the small stuff gets its due: these bars measure greenhouse gases and
          nothing else. Land use, water use, and plastic in the ocean are real problems in their
          own right — a straw rounds to zero carbon and can still wash up on a beach. They
          deserve pages of their own someday. This page measures the one problem where flying
          towers over everything.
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
                    {formatWhole(flightKg / a.kgPerUnit)} {a.unitLabel}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
        <TooltipLayer tip={tip} />
      </div>
      {flightTonnes > 0 && (
        <p className="pull-quote">
          You could drink a Diet Coke <em>every day</em> for{' '}
          <span className="mark">≈{formatCount(colaYears)} years</span> before it added up to
          this one flight.
        </p>
      )}
    </section>
  )
}
