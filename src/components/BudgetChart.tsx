import { BUDGET_TARGETS } from '../lib/reference-data'
import { formatTonnes, formatYearsSpan } from '../lib/format'
import { TooltipLayer, useTooltip } from './Tooltip'

const PLOT_HEIGHT = 190

interface BudgetChartProps {
  flightTonnes: number
  budgetYears: number
}

export function BudgetChart({ flightTonnes, budgetYears }: BudgetChartProps) {
  const { tip, show, hide } = useTooltip()
  const scaleMax = Math.max(flightTonnes, ...BUDGET_TARGETS.map((t) => t.total))
  const px = (t: number) => Math.max((t / scaleMax) * PLOT_HEIGHT, 2)

  return (
    <section className="section">
      <h2>The flight vs. your carbon budget</h2>
      <p className="section-sub">
        These bars are the Paris Agreement, divided by everyone it covers. Nations sign it, argue
        over it, occasionally walk out of it — but a 1.5&nbsp;°C world eventually splits the bill
        per person, and this is one share. Being for the agreement is the easy part; the bars are
        what it actually asks of a single life.
      </p>
      <div className="chart-card breakout">
        <p className="hero-stat">
          <span className="hero-number">{formatYearsSpan(budgetYears)} years</span>
          <br />
          <span className="hero-caption">
            of your travel allowance — the slice of a Paris-aligned footprint that covers{' '}
            <em>all</em> getting around, roughly {formatTonnes(0.425)} per year — spent on this one
            trip.
          </span>
        </p>
        <div className="budget-plot" style={{ height: PLOT_HEIGHT }}>
          <div className="budget-col">
            <div className="col-value">{formatTonnes(flightTonnes)}</div>
            <div
              className="seg top"
              style={{ height: px(flightTonnes), background: 'var(--cost)' }}
              onMouseEnter={(e) => show(e, `This flight: ${formatTonnes(flightTonnes)} CO₂e`)}
              onMouseLeave={hide}
            />
          </div>
          {BUDGET_TARGETS.map((target) => (
            <div className="budget-col" key={target.year}>
              <div className="col-value">{formatTonnes(target.total)}</div>
              <div
                className="seg top"
                style={{
                  height: px(target.total - target.travel),
                  background: 'var(--save-soft)',
                }}
                onMouseEnter={(e) =>
                  show(
                    e,
                    `${target.year}: ${formatTonnes(target.total)}/yr per person in total — food, housing, goods, services`,
                  )
                }
                onMouseLeave={hide}
              />
              <div
                className="seg"
                style={{ height: px(target.travel), background: 'var(--save)' }}
                onMouseEnter={(e) =>
                  show(
                    e,
                    `${target.year}: ${formatTonnes(target.travel)}/yr for all travel — car, bus, train, and plane combined`,
                  )
                }
                onMouseLeave={hide}
              />
            </div>
          ))}
        </div>
        <div className="budget-labels">
          <div className="col-label">this flight</div>
          {BUDGET_TARGETS.map((t) => (
            <div className="col-label" key={t.year}>
              {t.year}
            </div>
          ))}
        </div>
        <dl className="benchmark-legend">
          <div>
            <dt>
              <span className="swatch" style={{ background: 'var(--cost)' }} />
              this flight
            </dt>
            <dd>one itinerary, one seat — for comparison against whole years</dd>
          </div>
          {BUDGET_TARGETS.map((t) => (
            <div key={t.year}>
              <dt>{t.year}</dt>
              <dd>
                {formatTonnes(t.total)} per person-year: {t.meaning}
              </dd>
            </div>
          ))}
          <div>
            <dt>
              <span className="swatch" style={{ background: 'var(--save)' }} />
              dark slice
            </dt>
            <dd>
              the travel allowance: a full year of <em>all</em> mobility — every car trip, bus,
              train, ferry, and flight
            </dd>
          </div>
          <div>
            <dt>
              <span className="swatch" style={{ background: 'var(--save-soft)' }} />
              light slice
            </dt>
            <dd>everything else a life emits: food, housing, goods, services</dd>
          </div>
        </dl>
        <details className="data-table">
          <summary>Data table</summary>
          <table>
            <thead>
              <tr>
                <th>Bar</th>
                <th>Total tCO₂e/yr</th>
                <th>Travel share</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>This flight (one-off)</td>
                <td>{flightTonnes.toFixed(2)}</td>
                <td>—</td>
              </tr>
              {BUDGET_TARGETS.map((t) => (
                <tr key={t.year}>
                  <td>{t.year} target</td>
                  <td>{t.total.toFixed(2)}</td>
                  <td>{t.travel.toFixed(2)}</td>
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
