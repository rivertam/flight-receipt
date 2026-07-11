import { pickDomainRows } from '../lib/comparison-scale'
import type { ComparisonMode } from '../lib/comparison-scale'
import { formatBarValue } from '../lib/format'

interface ReceiptComparisonsProps {
  scaleKg: number
  leafHref: string
  excludeUnitIds?: readonly string[]
  mode?: ComparisonMode
  periodDays?: number
}

const DOT_LEADER = '.'.repeat(80)

/**
 * CVS-coupon zone printed after the receipt's share buttons: the same
 * full-richness comparison rows as `ComparisonScale`, so a printed/downloaded
 * receipt still carries the "compared to everything else" payoff.
 */
export function ReceiptComparisons({
  scaleKg,
  leafHref,
  excludeUnitIds,
  mode,
  periodDays,
}: ReceiptComparisonsProps) {
  const scale = scaleKg > 0 ? scaleKg : 1
  const rows = pickDomainRows(scale, { excludeUnitIds, mode, periodDays })

  return (
    <div className="receipt-coupon">
      <div className="receipt-coupon-head">★ SAVE THESE COMPARISONS ★</div>
      <div className="receipt-items">
        {rows.map((row) => (
          <div className="receipt-row fine" key={row.id}>
            <span className="r-label">{row.label}</span>
            <span className="r-dots" aria-hidden="true">
              {DOT_LEADER}
            </span>
            <span className="r-value">{formatBarValue(row.barFillKg)}</span>
          </div>
        ))}
      </div>
      <p className="receipt-coupon-foot">
        <a href={leafHref}>see interactive scale →</a>
      </p>
    </div>
  )
}
