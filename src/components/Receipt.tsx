import type { Airport } from '../lib/airports'
import type { Cabin, FlightImpact } from '../lib/emissions'
import { formatIce, formatKm, formatTonnes, formatUsd, formatYears } from '../lib/format'

interface ReceiptProps {
  from: Airport
  to: Airport
  cabin: Cabin
  roundTrip: boolean
  impact: FlightImpact
}

function Row({
  label,
  value,
  footnote,
  hero,
}: {
  label: string
  value: string
  footnote: string
  hero?: boolean
}) {
  return (
    <div className={hero ? 'receipt-row hero' : 'receipt-row'}>
      <span className="r-label">
        {label} <a className="fn" href={`#src-${footnote}`}>†</a>
      </span>
      <span className="r-dots" aria-hidden="true" />
      <span className="r-value">{value}</span>
    </div>
  )
}

export function Receipt({ from, to, cabin, roundTrip, impact }: ReceiptProps) {
  const legsKm = impact.distanceKm * (roundTrip ? 2 : 1)
  return (
    <section className="receipt" aria-label="Flight climate receipt">
      <div className="receipt-head">
        <div className="receipt-title">Flight Receipt</div>
        <div className="receipt-tag">what the atmosphere pays</div>
      </div>
      <div className="receipt-route">
        <div className="route-line">
          {from.city} ({from.iata}) {roundTrip ? '⇄' : '→'} {to.city} ({to.iata})
        </div>
        <div className="route-meta">
          {cabin} · {roundTrip ? 'round trip' : 'one way'} · {formatKm(legsKm)} flown
        </div>
      </div>
      <div className="receipt-items">
        <Row label="CO₂ equivalent" value={formatTonnes(impact.tonnesCO2e)} footnote="myclimate" hero />
        <Row label="Arctic sea ice melted" value={formatIce(impact.iceM2)} footnote="seaice" />
        <Row
          label="Travel carbon allowance used"
          value={formatYears(impact.travelBudgetYears)}
          footnote="budgets"
        />
      </div>
      <div className="receipt-total">
        <div className="receipt-row">
          <span className="r-label">
            Climate damages <a className="fn" href="#src-damages">†</a>
          </span>
          <span className="r-dots" aria-hidden="true" />
          <span className="r-value">{formatUsd(impact.damagesUsd)}</span>
        </div>
        <span className="note">not included in your fare</span>
      </div>
      <div className="receipt-foot">*** EXTERNALITIES BILLED SEPARATELY ***</div>
    </section>
  )
}
