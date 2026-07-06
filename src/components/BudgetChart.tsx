import { BUDGET_TARGETS } from '../lib/reference-data'
import { formatTonnes } from '../lib/format'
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
        Keeping warming near 1.5 °C works out to a shrinking personal footprint — the{' '}
        <span className="swatch" style={{ background: 'var(--save)' }} />
        slice is what the target leaves for <em>all</em> car and air travel, about{' '}
        {formatTonnes(0.425)}/yr today.
      </p>
      <div className="chart-card">
        <p className="hero-stat">
          <span className="hero-number">
            {budgetYears >= 100 ? '100+' : budgetYears.toFixed(1)} years
          </span>
          <br />
          <span className="hero-caption">
            of your entire travel allowance, spent on this one trip.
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
                    `${target.year} target: ${formatTonnes(target.total)}/yr per person, of which everything except travel: ${formatTonnes(target.total - target.travel)}`,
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
                    `${target.year}: ${formatTonnes(target.travel)}/yr for all car + air travel`,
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
        <p className="chart-note">
          <span className="swatch" style={{ background: 'var(--cost)' }} />
          this flight&ensp;
          <span className="swatch" style={{ background: 'var(--save)' }} />
          travel allowance&ensp;
          <span className="swatch" style={{ background: 'var(--save-soft)' }} />
          food, housing, goods, everything else
        </p>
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
