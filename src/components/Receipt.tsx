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
  fine,
}: {
  label: string
  value: string
  footnote: string
  hero?: boolean
  fine?: boolean
}) {
  const className = hero ? 'receipt-row hero' : fine ? 'receipt-row fine' : 'receipt-row'
  return (
    <div className={className}>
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
          label="Carbon fee, were one charged"
          value={`+${formatUsd(impact.damagesUsd)}`}
          footnote="damages"
          fine
        />
      </div>
      <div className="receipt-total">
        <div className="receipt-row">
          <span className="r-label">
            Travel allowance used <a className="fn" href="#src-budgets">†</a>
          </span>
          <span className="r-dots" aria-hidden="true" />
          <span className="r-value">{formatYears(impact.travelBudgetYears)}</span>
        </div>
        <span className="note">of the ≈0.4 t/yr a Paris-aligned life budgets for all travel</span>
      </div>
      <div className="receipt-foot">*** EXTERNALITIES BILLED SEPARATELY ***</div>
    </section>
  )
}
