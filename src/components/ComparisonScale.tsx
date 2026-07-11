import { pickDomainRows } from '../lib/comparison-scale'
import { formatBarValue } from '../lib/format'
import { Cite } from './Cite'
import { IceCallout } from './IceCallout'
import { TooltipLayer, useTooltip } from './Tooltip'

export interface ComparisonSubject {
  label: string
  detail: string
  kg: number
  sourceIds?: string[]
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
}

export function ComparisonScale({
  scaleKg,
  subject,
  title = 'Compared to everything else',
  note = 'each row picks units that fit this scale — not everything forced to a year',
  excludeUnitIds,
  iceM2,
  showIce,
}: ComparisonScaleProps) {
  const { tip, show, hide } = useTooltip()
  const scale = scaleKg > 0 ? scaleKg : 1
  const rows = pickDomainRows(scale, { excludeUnitIds })
  const subjectKg = subject?.kg ?? 0

  return (
    <section className="section">
      <h2>{title}</h2>
      <div className={showIce ? 'scale-layout scale-layout--ice' : 'scale-layout'}>
        <div className="chart-card">
          <p className="toggle-note">{note}</p>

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
                      <div
                        className="bar-seg"
                        style={{ width: '100%', background: 'var(--cost)' }}
                        onMouseEnter={(e) => show(e, `${formatBarValue(subjectKg)} CO2e`)}
                        onMouseLeave={hide}
                      />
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
                        style={{ width: `${pct}%`, background: 'var(--ink)' }}
                        onMouseEnter={(e) =>
                          show(
                            e,
                            `${formatBarValue(row.barFillKg)} — ${row.count} ${row.unitLabel}`,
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
        <IceCallout iceM2={iceM2 ?? 0} show={Boolean(showIce)} />
      </div>
      <TooltipLayer tip={tip} />
    </section>
  )
}
