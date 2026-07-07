import { BUDGET_TARGETS } from '../lib/reference-data'
import { formatTonnes, formatYearsSpan } from '../lib/format'
import { Cite } from './Cite'
import { TooltipLayer, useTooltip } from './Tooltip'

const PLOT_HEIGHT = 190

interface BudgetChartProps {
  flightTonnes: number
  budgetYears: number
  cabinYears: Record<'economy' | 'business' | 'first', number>
}

export function BudgetChart({ flightTonnes, budgetYears, cabinYears }: BudgetChartProps) {
  const { tip, show, hide } = useTooltip()
  const scaleMax = Math.max(flightTonnes, ...BUDGET_TARGETS.map((t) => t.total))
  const px = (t: number) => Math.max((t / scaleMax) * PLOT_HEIGHT, 2)

  return (
    <section className="section" id="allowance">
      <h2>The flight vs. your travel allowance</h2>
      <aside className="aside-card">
        <h3>The Paris Agreement, in sixty seconds</h3>
        <p>
          <strong>What it is.</strong> A 2015 treaty adopted by 196 parties — nearly every
          country on Earth — to hold warming “well below 2 °C” and pursue 1.5 °C.{' '}
          <Cite id="paris" />
        </p>
        <p>
          <strong>Is it too strict?</strong> The people who run the numbers argue the opposite.
          In a 2024 survey of senior IPCC scientists, only 6% expected the 1.5 °C limit to
          hold, and nearly 80% foresee at least 2.5 °C. <Cite id="parisview" /> Among climate
          scientists, Paris isn’t ambitious — it’s the floor.
        </p>
        <p>
          <strong>Why back it anyway?</strong> It’s the one plan everyone signed, it ratchets
          every five years, and the science beneath it — that burning carbon warms the planet —
          carries 97%+ agreement among publishing climate scientists. <Cite id="consensus" />{' '}
          Every fraction of a degree it saves is suffering avoided.
        </p>
      </aside>
      <p className="section-sub">
        The receipt ends with a line called “travel allowance used” — a number we didn’t invent.
        It falls out of the one climate deal nearly every country on Earth has signed.
      </p>
      <p className="section-sub">
        In December 2015, at a UN conference in Paris, 196 parties — essentially the whole world
        — adopted the Paris Agreement. <Cite id="paris" /> Its core promise is a ceiling: hold
        the rise in global average temperature to well below 2 °C above pre-industrial levels,
        and pursue efforts to stop near 1.5 °C, the range past which heat, harvests, and
        coastlines get much harder to live with. The treaty sets national pledges and five-year
        report cards, but it binds countries, not people — it never mentions your vacation.
      </p>
      <p className="section-sub">
        A temperature ceiling is secretly a carbon ceiling: past a certain total of CO₂e, the
        thermometer follows, no matter who emitted it. Researchers at Aalto University and
        Japan’s IGES turned that global total into a personal one — <em>if</em> you accept an
        equal per-person share (their arithmetic, not the treaty’s), a 1.5 °C-compatible life
        can spend roughly 2.5 t a year by 2030, falling to 0.7 t by 2050, for everything
        combined. <Cite id="budgets" /> The slice available for getting around — car, bus,
        train, ferry, and plane, all of it — is the travel allowance on your receipt: about
        0.43 t a year now, tightening each decade. Below, those allowances stand next to this
        one flight.
      </p>
      <div className="chart-card breakout">
        <p className="hero-stat">
          <span className="hero-number">{formatYearsSpan(budgetYears)} years</span>
          <br />
          <span className="hero-caption">
            of your travel allowance — the roughly 0.43 t a year that covers <em>all</em>{' '}
            getting around — spent on this one trip.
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
        <p className="chart-note">
          Whether or not you accept the budget, the levers are yours. This exact route runs{' '}
          ≈{formatYearsSpan(cabinYears.economy)} allowance-years in economy,{' '}
          ≈{formatYearsSpan(cabinYears.business)} in business, and{' '}
          ≈{formatYearsSpan(cabinYears.first)} in first — and the biggest lever of all is simply
          one trip fewer.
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
