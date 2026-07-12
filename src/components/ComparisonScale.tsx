import { useState } from 'react'
import {
  DOMAIN_COLORS,
  listMakeupChips,
  pickDomainRows,
  pickMakeupRow,
} from '../lib/comparison-scale'
import type { ComparisonMode } from '../lib/comparison-scale'
import { formatBarValue } from '../lib/format'
import type { ChartPeriod } from '../lib/meat'
import { PERIOD_DAYS } from '../lib/meat'
import type { SubjectSlice } from '../lib/paris-budget'
import { Cite } from './Cite'
import { IceCallout } from './IceCallout'
import { TooltipLayer, useTooltip } from './Tooltip'

export interface ComparisonSubject {
  label: string
  detail: string
  kg: number
  sourceIds?: string[]
  slices?: SubjectSlice[]
}

interface ComparisonScaleProps {
  scaleKg: number
  subject?: ComparisonSubject
  title?: string
  note?: string
  /** Hide comparison units that restate the subject (e.g. burgers on the meat leaf). */
  excludeUnitIds?: readonly string[]
  iceM2?: number
  showIce?: boolean
  mode?: ComparisonMode
  period?: ChartPeriod
  onPeriodChange?: (period: ChartPeriod) => void
  showPeriodChip?: boolean
  /** Make-up / swap chips in the chart header. Off on meat — Cuts-style swaps live on FlightScale. */
  showMakeupChips?: boolean
  /** Skip section/h2/ice when a parent tab shell owns the chrome. */
  embedded?: boolean
}

const PERIOD_LABELS: Record<ChartPeriod, string> = {
  day: 'Day',
  week: 'Week',
  month: 'Month',
}

export function ComparisonScale({
  scaleKg,
  subject,
  title = 'Compared to everything else',
  note,
  excludeUnitIds,
  iceM2,
  showIce,
  mode = 'absolute',
  period,
  onPeriodChange,
  showPeriodChip,
  showMakeupChips = true,
  embedded,
}: ComparisonScaleProps) {
  const { tip, show, hide } = useTooltip()
  const [makeupByDomain, setMakeupByDomain] = useState<Record<string, string | null>>({})
  const scale = scaleKg > 0 ? scaleKg : 1
  const periodDays = period ? PERIOD_DAYS[period] : undefined
  const chips = showMakeupChips ? listMakeupChips() : []
  const rows = pickDomainRows(scale, {
    excludeUnitIds,
    mode,
    periodDays,
  }).map((row) => {
    if (!showMakeupChips) return row
    const chipId = makeupByDomain[row.domain]
    if (!chipId) return row
    const chip = chips.find((c) => c.id === chipId)
    if (!chip) return row
    return pickMakeupRow(scale, chip, { mode, periodDays })
  })
  const subjectKg = subject?.kg ?? 0
  const stacked = Boolean(subject?.slices && subject.slices.length > 0)
  const resolvedNote =
    note ??
    (mode === 'rate'
      ? showMakeupChips
        ? 'each row is a per-day rate; the chip sets how many days of tonnage the bars show — tap a chip to see what would make up for it'
        : 'each row is a per-day rate; the chip sets how many days of tonnage the bars show'
      : showMakeupChips
        ? 'each row picks units that fit this scale — tap a chip to see what would make up for it'
        : 'each row picks units that fit this scale')

  const card = (
        <div className="chart-card">
          <div className="chart-card-head">
            <p className="toggle-note">{resolvedNote}</p>
            {(showPeriodChip || showMakeupChips) && (
            <div className="chart-card-controls">
              {showPeriodChip && period && onPeriodChange && (
                <div className="period-chip" role="group" aria-label="Comparison period">
                  {(['day', 'week', 'month'] as const).map((p) => (
                    <button
                      key={p}
                      type="button"
                      className={period === p ? 'period-chip-btn is-active' : 'period-chip-btn'}
                      aria-pressed={period === p}
                      onClick={() => onPeriodChange(p)}
                    >
                      {PERIOD_LABELS[p]}
                    </button>
                  ))}
                </div>
              )}
              {showMakeupChips && (
              <div className="makeup-chip" role="group" aria-label="Make up for it">
                {chips.map((c) => {
                  const pressed = makeupByDomain[c.domain] === c.id
                  return (
                    <button
                      key={c.id}
                      type="button"
                      className={pressed ? 'makeup-chip-btn is-active' : 'makeup-chip-btn'}
                      aria-pressed={pressed}
                      onClick={() =>
                        setMakeupByDomain((prev) => ({
                          ...prev,
                          [c.domain]: pressed ? null : c.id,
                        }))
                      }
                    >
                      {c.label}
                    </button>
                  )
                })}
              </div>
              )}
            </div>
            )}
          </div>

          <div className="effort-rows">
            {subject && subjectKg > 0 && (
              <>
                <div className="effort-row">
                  <span className="row-head">
                    <strong>{subject.label}</strong>
                    <span className="row-detail">
                      {subject.detail}
                      {subject.sourceIds?.map((id) => (
                        <Cite key={id} id={id} />
                      ))}
                    </span>
                  </span>
                  <div className="bar-cell">
                    <div className="bar-h-track">
                      {stacked
                        ? subject.slices!.map((slice) => (
                            <div
                              key={slice.id}
                              className="bar-seg subject-slice"
                              style={{
                                width: `${(slice.kg / subjectKg) * 100}%`,
                                background: slice.color,
                              }}
                              onMouseEnter={(e) =>
                                show(
                                  e,
                                  `${slice.label}: ${formatBarValue(slice.kg)} — indicative share of a 2030 1.5 °C year`,
                                )
                              }
                              onMouseLeave={hide}
                            />
                          ))
                        : (
                            <div
                              className="bar-seg"
                              style={{ width: '100%', background: 'var(--cost)' }}
                              onMouseEnter={(e) => show(e, `${formatBarValue(subjectKg)} CO2e`)}
                              onMouseLeave={hide}
                            />
                          )}
                    </div>
                  </div>
                  <span className="row-equals">
                    <strong>{formatBarValue(subjectKg)}</strong>
                  </span>
                </div>
                <hr className="flight-row-divider" />
              </>
            )}

            {rows.map((row) => {
              const pct = Math.min(100, (row.barFillKg / scale) * 100)
              return (
                <div className="effort-row" key={row.id}>
                  <span className="row-head">
                    {row.label}
                    <span className="row-detail">
                      {row.detail}{' '}
                      {row.sourceIds.map((id) => (
                        <Cite key={id} id={id} />
                      ))}
                    </span>
                  </span>
                  <div className="bar-cell">
                    <div className="bar-h-track">
                      <div
                        className="bar-seg"
                        style={{
                          width: `${pct}%`,
                          background: DOMAIN_COLORS[row.domain] ?? 'var(--ink)',
                        }}
                        onMouseEnter={(e) =>
                          show(
                            e,
                            mode === 'rate'
                              ? `${formatBarValue(row.barFillKg)} — ${row.count} ${row.unitLabel} a day`
                              : `${formatBarValue(row.barFillKg)} — ${row.count} ${row.unitLabel}`,
                          )
                        }
                        onMouseLeave={hide}
                      />
                    </div>
                  </div>
                  <span className="row-equals">
                    <strong>{formatBarValue(row.barFillKg)}</strong>
                  </span>
                </div>
              )
            })}
          </div>
        </div>
  )

  if (embedded) {
    return (
      <>
        {card}
        <TooltipLayer tip={tip} />
      </>
    )
  }

  return (
    <section className="section">
      <h2>{title}</h2>
      <div className={showIce ? 'scale-layout scale-layout--ice' : 'scale-layout'}>
        {card}
        <IceCallout iceM2={iceM2 ?? 0} show={Boolean(showIce)} />
      </div>
      <TooltipLayer tip={tip} />
    </section>
  )
}
