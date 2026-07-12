import { useState } from 'react'
import {
  ACTIVITIES,
  HABIT_BARS,
  SACRIFICE_BARS,
  cuttableKg,
  pickAnalogy,
  totalKg,
  type FlightAnalogy,
  type SacrificeBar,
} from '../lib/reference-data'
import {
  formatCount,
  formatTonnes,
  formatTonnesSmart,
  formatWhole,
  formatYearsSpan,
} from '../lib/format'
import { Cite } from './Cite'
import { TooltipLayer, useTooltip } from './Tooltip'

interface FlightScaleProps {
  flightTonnes: number
  roundTrip: boolean
  toCity: string
  /** Skip section/h2 when a parent tab shell owns the chrome. */
  embedded?: boolean
}

const ALL_BARS = [...SACRIFICE_BARS, ...HABIT_BARS]

/** One pick per cut ladder: a bar with independent groups can hold several. */
function pickKey(barId: string, group?: string): string {
  return `${barId}/${group ?? 'main'}`
}

/** What a cut erases: the summed weight of the slices it names. */
function optionKg(bar: SacrificeBar, optionId: string): number {
  const option = bar.options.find((o) => o.id === optionId)!
  return bar.slices
    .filter((slice) => slice.cut && option.sliceIds.includes(slice.id))
    .reduce((sum, slice) => sum + slice.kg, 0)
}

/** Kilograms for the zoom panel, tonnes once they'd stop rounding to zero. */
function formatKg(kg: number): string {
  if (kg >= 100) return formatTonnesSmart(kg / 1000)
  return `${kg < 10 ? kg.toFixed(1) : Math.round(kg)} kg`
}

export function FlightScale({ flightTonnes, roundTrip, toCity, embedded }: FlightScaleProps) {
  const { tip, show, hide } = useTooltip()
  // The chosen cut per ladder (you can't be vegetarian AND vegan, but you can
  // compost while vegetarian — those are separate groups of the same bar).
  const [picks, setPicks] = useState<Record<string, string | null>>({})
  const [zoomOpen, setZoomOpen] = useState(false)
  const flightKg = flightTonnes * 1000
  // The full monk year: every bar's deepest cut, summed.
  const monkTonnes = ALL_BARS.reduce((sum, bar) => sum + cuttableKg(bar), 0) / 1000
  const pickedOptions = (bar: SacrificeBar) =>
    bar.options.filter((option) => picks[pickKey(bar.id, option.group)] === option.id)
  const pickedTonnes =
    ALL_BARS.reduce(
      (sum, bar) =>
        sum + pickedOptions(bar).reduce((kg, option) => kg + optionKg(bar, option.id), 0),
      0,
    ) / 1000
  const scaleMax = Math.max(flightTonnes, monkTonnes)
  const flightPct = (flightTonnes / scaleMax) * 100
  const eating = SACRIFICE_BARS.find((b) => b.id === 'eating')!
  const veganYears = flightKg / optionKg(eating, 'vegan')
  const soda = ACTIVITIES.find((a) => a.id === 'soda')!
  const colaYears = flightKg / soda.kgPerUnit / 365
  const tripNoun = roundTrip ? 'round trip' : 'flight'
  const seed = Math.round(flightKg)

  const habitsKg = HABIT_BARS.reduce((sum, bar) => sum + totalKg(bar), 0)
  const habitPool = HABIT_BARS.flatMap((bar) => bar.analogies)
  // The zoom panel's scale: the track is exactly one flight wide.
  const zoomKg = flightKg > 0 ? flightKg : Math.max(...HABIT_BARS.map(totalKg))

  const togglePick = (barId: string, option: { id: string; group?: string }) =>
    setPicks((prev) => {
      const key = pickKey(barId, option.group)
      return { ...prev, [key]: prev[key] === option.id ? null : option.id }
    })

  // The deepest cut of every ladder: options run mild→deep, so the last per group wins.
  const pickEverything = () =>
    setPicks(() => {
      const next: Record<string, string | null> = {}
      for (const bar of ALL_BARS)
        for (const option of bar.options) next[pickKey(bar.id, option.group)] = option.id
      return next
    })

  const bareTick = flightTonnes > 0 && (
    <span className="flight-tick" style={{ left: `${flightPct}%` }} aria-hidden="true" />
  )

  /** The dashed flight line, priced in one of the given currencies. */
  const labeledTick = (pool: FlightAnalogy[], seedOffset: number, pct = flightPct) => {
    if (!(flightTonnes > 0)) return null
    const { analogy, count } = pickAnalogy(pool, flightKg, seed + seedOffset)
    return (
      <span className="flight-tick" style={{ left: `${pct}%` }}>
        <span
          className={`tick-label${pct > 55 ? ' flip' : ''}`}
          onMouseEnter={(e) =>
            show(
              e,
              `This ${tripNoun} ≈ ${formatWhole(count)} ${analogy.unitLabel} (${analogy.basis})`,
            )
          }
          onMouseLeave={hide}
        >
          {analogy.tick.replace('{n}', formatCount(count))}
        </span>
      </span>
    )
  }

  /** Every slice id erased by the bar's active picks, across all its ladders. */
  const erasedSliceIds = (bar: SacrificeBar) => {
    const ids = new Set<string>()
    for (const option of pickedOptions(bar)) for (const id of option.sliceIds) ids.add(id)
    return ids
  }

  const cutChips = (bar: SacrificeBar) => (
    <div className="cut-chips" role="group" aria-label={`Cuts for ${bar.noun}`}>
      {bar.options.map((option) => (
        <button
          type="button"
          className="cut-chip"
          key={option.id}
          aria-pressed={picks[pickKey(bar.id, option.group)] === option.id}
          onClick={() => togglePick(bar.id, option)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )

  const pickedLabels = ALL_BARS.flatMap((bar) =>
    pickedOptions(bar).map((option) => option.label.replace(/ −.*$/, '')),
  )

  const card = (
      <div className="chart-card">
        <p className="toggle-note">
          the dashed line quotes the flight in each row’s own units, rounded to friendly numbers
          — hover a label for the exact count
        </p>

        <div className="effort-rows">
          <div className="effort-row">
            <span className="row-head">
              <strong>This flight</strong>
              <span className="row-detail">
                one {tripNoun} to {toCity}, one seat{'\u00A0'}
                <Cite id="myclimate" />
                <Cite id="lee2021" />
              </span>
            </span>
            <div className="bar-cell">
              <div className="bar-h-track">
                <div
                  className="bar-seg"
                  style={{ width: `${flightPct}%`, background: 'var(--cost)' }}
                  onMouseEnter={(e) =>
                    show(e, `One ${tripNoun} to ${toCity}: ${formatTonnes(flightTonnes)} CO₂e`)
                  }
                  onMouseLeave={hide}
                />
              </div>
            </div>
            <span className="row-equals">
              <strong>{formatTonnes(flightTonnes)}</strong>
            </span>
          </div>
          <hr className="flight-row-divider" />
          {SACRIFICE_BARS.map((bar, barIndex) => {
            const erased = erasedSliceIds(bar)
            return (
              <div className="effort-row" key={bar.id}>
                <span className="row-head">
                  {bar.noun}
                  <span className="row-detail">
                    {bar.detail}{' '}
                    {bar.sourceIds.map((id) => (
                      <Cite key={id} id={id} />
                    ))}
                  </span>
                </span>
                <div className={flightTonnes > 0 ? 'bar-cell labeled' : 'bar-cell'}>
                  <div className="bar-h-track">
                    {bar.slices.map((slice) => (
                      <div
                        className={erased.has(slice.id) ? 'bar-seg erased' : 'bar-seg'}
                        key={slice.id}
                        style={{
                          width: `${(slice.kg / 1000 / scaleMax) * 100}%`,
                          background: slice.color,
                        }}
                        onMouseEnter={(e) =>
                          show(e, `${formatTonnesSmart(slice.kg / 1000)} — ${slice.label}`)
                        }
                        onMouseLeave={hide}
                      />
                    ))}
                    {labeledTick(bar.analogies, barIndex)}
                  </div>
                  {cutChips(bar)}
                </div>
                <span className="row-equals">
                  <strong>{formatTonnesSmart(totalKg(bar) / 1000)}</strong>
                </span>
              </div>
            )
          })}
          <div className="effort-row">
            <span className="row-head">
              …but what about?
              <span className="row-detail">
                lattes, new phones, soda, bottled water, streaming, ChatGPT, straws{' '}
                <Cite id="items" /> <Cite id="soda" /> <Cite id="phone" />{' '}
                <Cite id="streaming" /> <Cite id="ai-openai" />
              </span>
            </span>
            <div className={flightTonnes > 0 ? 'bar-cell labeled' : 'bar-cell'}>
              <div className="bar-h-track">
                {HABIT_BARS.flatMap((bar) => {
                  const erased = erasedSliceIds(bar)
                  return bar.slices.map((slice) => (
                    <div
                      className={erased.has(slice.id) ? 'bar-seg erased' : 'bar-seg'}
                      key={`${bar.id}-${slice.id}`}
                      style={{
                        width: `${(slice.kg / 1000 / scaleMax) * 100}%`,
                        background: slice.color,
                      }}
                      onMouseEnter={(e) => show(e, `${formatKg(slice.kg)} — ${slice.label}`)}
                      onMouseLeave={hide}
                    />
                  ))
                })}
                {labeledTick(habitPool, SACRIFICE_BARS.length)}
              </div>
              <p className="row-cuts">
                all seven together, a few pixels at this scale —{' '}
                {zoomOpen ? (
                  <>held up against the flight below ↓</>
                ) : (
                  <button
                    type="button"
                    className="link-btn"
                    aria-expanded={zoomOpen}
                    onClick={() => setZoomOpen(true)}
                  >
                    hold them up against the flight
                  </button>
                )}
              </p>
            </div>
            <span className="row-equals">
              <strong>{formatTonnesSmart(habitsKg / 1000)}</strong>
            </span>
          </div>
          {zoomOpen && (
            <div className="zoom-panel">
              <div className="zoom-head">
                <p className="zoom-note">
                  the track is now exactly one {tripNoun} wide — the dashed line is this flight
                </p>
                <button
                  type="button"
                  className="link-btn zoom-close"
                  onClick={() => setZoomOpen(false)}
                >
                  put them back ↑
                </button>
              </div>
              {HABIT_BARS.map((bar, habitIndex) => (
                <div className="effort-row" key={bar.id}>
                  <span className="row-head">
                    {bar.noun}
                    <span className="row-detail">
                      {bar.detail}{' '}
                      {bar.sourceIds.map((id) => (
                        <Cite key={id} id={id} />
                      ))}
                    </span>
                  </span>
                  <div className={flightTonnes > 0 ? 'bar-cell labeled' : 'bar-cell'}>
                    <div className="bar-h-track">
                      {bar.slices.map((slice) => (
                        <div
                          className={
                            erasedSliceIds(bar).has(slice.id) ? 'bar-seg erased' : 'bar-seg'
                          }
                          key={slice.id}
                          style={{
                            width: `${(slice.kg / zoomKg) * 100}%`,
                            background: slice.color,
                          }}
                          onMouseEnter={(e) => show(e, `${formatKg(slice.kg)} — ${slice.label}`)}
                          onMouseLeave={hide}
                        />
                      ))}
                      {labeledTick(bar.analogies, SACRIFICE_BARS.length + 1 + habitIndex, 100)}
                    </div>
                    {cutChips(bar)}
                  </div>
                  <span className="row-equals">
                    <strong>{formatKg(totalKg(bar))}</strong>
                  </span>
                </div>
              ))}
            </div>
          )}
          <hr className="flight-row-divider" />
          <div className="effort-row">
            <span className="row-head">
              Your swaps, combined
              <span className="row-detail">
                tap the cuts above to fill this bar — or{' '}
                <button type="button" className="link-btn" onClick={pickEverything}>
                  take the whole monk year
                </button>
              </span>
            </span>
            <div className="bar-cell">
              <div className="bar-h-track">
                {ALL_BARS.flatMap((bar) =>
                  pickedOptions(bar).map((option) => {
                    const pickedKg = optionKg(bar, option.id)
                    const color = bar.slices.find((s) => s.id === option.sliceIds[0])!.color
                    return (
                      <div
                        className="bar-seg"
                        key={`${bar.id}-${option.id}`}
                        style={{
                          width: `${(pickedKg / 1000 / scaleMax) * 100}%`,
                          background: color,
                        }}
                        onMouseEnter={(e) =>
                          show(e, `${bar.noun} — ${option.label.replace(/ −.*$/, '')}: −${formatKg(pickedKg)}`)
                        }
                        onMouseLeave={hide}
                      />
                    )
                  }),
                )}
                {bareTick}
              </div>
              <p className="row-cuts">
                {pickedLabels.length > 0
                  ? pickedLabels.join(' + ')
                  : 'empty until you tap a cut — see how much it takes to cross the dashed line'}
              </p>
            </div>
            <span className="row-equals">
              <strong>{pickedTonnes > 0 ? formatTonnesSmart(pickedTonnes) : '0.0 t'}</strong>
              <span className="row-sub">of {formatTonnes(monkTonnes)} possible</span>
            </span>
          </div>
        </div>

        <p className="chart-note">
          Here’s the quiet point of this whole page:{' '}
          {(() => {
            const beaten = SACRIFICE_BARS.filter((bar) => flightKg > totalKg(bar)).length
            if (beaten >= 3) return 'the dashed line beats almost every whole bar, floors included.'
            if (beaten >= 1)
              return `the dashed line beats ${beaten === 1 ? 'one' : 'two'} of these whole-year bars, floors included — and dwarfs everything in the “…but what about?” row.`
            return 'on a short hop the whole-year bars still win — but a single long-haul trip would lay its dashed line past almost every one of them, floors included.'
          })()}
          {flightTonnes > 0 && (
            <>
              {' '}
              Go vegan and hold it for twelve months — about a tonne back; this {tripNoun}{' '}
              spends ≈{formatYearsSpan(veganYears)} of those years at once. Even the full monk
              year — car sold, vegan, heat pump in, closet thrifted, sweating through summer,
              wasting nothing, every little habit quit — claws back ≈{formatTonnes(monkTonnes)},
              about{' '}
              {formatYearsSpan(monkTonnes / flightTonnes)} of these trips.
            </>
          )}{' '}
          The habits still count — but if you’re budgeting willpower, spend it where the tonnes
          are: the flights, then the car, then the plate. The straws will round themselves.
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
                <th>The year</th>
                <th>The slice</th>
                <th>Erased by</th>
                <th>tCO₂e</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>This flight (one seat)</td>
                <td>—</td>
                <td>staying grounded</td>
                <td>{flightTonnes.toFixed(2)}</td>
              </tr>
              {ALL_BARS.flatMap((bar) =>
                bar.slices.map((slice, i) => (
                  <tr key={`${bar.id}-${slice.id}`}>
                    <td>{i === 0 ? bar.noun : ''}</td>
                    <td>{slice.id.replace(/-/g, ' ')}</td>
                    <td>{slice.cut ?? 'nothing — this floor stays'}</td>
                    <td>{(slice.kg / 1000).toFixed(3)}</td>
                  </tr>
                )),
              )}
              <tr>
                <td>The full monk year</td>
                <td>every cuttable slice</td>
                <td>all of it, at once</td>
                <td>{monkTonnes.toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
          <p className="toggle-note table-note">
            …and every currency the dashed line could have quoted, exact:
          </p>
          <table>
            <thead>
              <tr>
                <th>The year</th>
                <th>This {tripNoun} ≈</th>
                <th>Basis</th>
              </tr>
            </thead>
            <tbody>
              {ALL_BARS.flatMap((bar) =>
                bar.analogies.map((a, i) => (
                  <tr key={`${bar.id}-${a.id}`}>
                    <td>{i === 0 ? bar.noun : ''}</td>
                    <td>
                      {formatWhole(flightKg / a.kgPerUnit)} {a.unitLabel}
                    </td>
                    <td>
                      {a.basis}{' '}
                      {a.sourceIds.map((id) => (
                        <Cite key={id} id={id} />
                      ))}
                    </td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </details>
        <TooltipLayer tip={tip} />
      </div>
  )

  const quote =
    flightTonnes > 0 ? (
      <p className="pull-quote">
        You could drink a Diet Coke <em>every day</em> for{' '}
        <span className="mark">≈{formatCount(colaYears)} years</span> before it added up to this
        one flight.
      </p>
    ) : null

  if (embedded) {
    return (
      <>
        {card}
        {quote}
      </>
    )
  }

  return (
    <section className="section">
      <h2>The flight vs. everything else</h2>
      {card}
      {quote}
    </section>
  )
}
