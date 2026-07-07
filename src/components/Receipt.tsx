import { useState } from 'react'
import type { Airport } from '../lib/airports'
import type { Cabin, FlightImpact } from '../lib/emissions'
import { formatCount, formatIce, formatKm, formatTonnes, formatUsd, formatYears } from '../lib/format'
import { ACTIVITIES } from '../lib/reference-data'
import { CITY_RENT_PER_M2_YEAR_USD } from '../lib/city-prices'
import { Cite } from './Cite'
import { IceGraphic } from './IceGraphic'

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
        {label}
        {' '}
        <Cite id={footnote} />
      </span>
      <span className="r-dots" aria-hidden="true" />
      <span className="r-value">{value}</span>
    </div>
  )
}

function barcodeWidths(seed: string): number[] {
  const widths: number[] = []
  for (let i = 0; i < 28; i++) {
    widths.push(((seed.charCodeAt(i % seed.length) * 31 + i * 7) % 3) + 1)
  }
  return widths
}

export function Receipt({ from, to, cabin, roundTrip, impact }: ReceiptProps) {
  const [copied, setCopied] = useState(false)
  const staycation = impact.distanceKm === 0
  const legsKm = impact.distanceKm * (roundTrip ? 2 : 1)
  const seed = `${from.iata}${to.iata}${cabin}${roundTrip ? 'R' : 'O'}`
  const floorCity = CITY_RENT_PER_M2_YEAR_USD[to.city]
    ? to.city
    : CITY_RENT_PER_M2_YEAR_USD[from.city]
      ? from.city
      : null

  async function copyForFriend() {
    const soda = ACTIVITIES.find((a) => a.id === 'soda')!
    const cans = formatCount((impact.tonnesCO2e * 1000) / soda.kgPerUnit)
    const message = `My ${from.city}–${to.city} ${roundTrip ? 'round trip' : 'flight'} comes to ${formatTonnes(impact.tonnesCO2e)} of CO₂e — about ${cans} Diet Cokes, or ${formatIce(impact.iceM2)} of Arctic sea ice. I owe the straw people an apology. ${window.location.href}`
    await navigator.clipboard.writeText(message)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <section className="printer" aria-label="Flight climate receipt">
      <div className="printer-slot">
        <span className="printer-led" aria-hidden="true" />
      </div>
      <div className="print-window">
        <div className="print-paper">
          <div className="print-feed">
          <div className="receipt">
            <div className="receipt-head">
              <div className="receipt-title">Flight Receipt</div>
              <div className="receipt-tag">what the atmosphere pays</div>
            </div>
            <div className="receipt-route">
              <div className="route-line">
                {from.city} ({from.iata}) {roundTrip ? '⇄' : '→'} {to.city} ({to.iata})
              </div>
              <div className="route-meta">
                {staycation
                  ? 'you’re already there — 0 km flown'
                  : `${cabin} · ${roundTrip ? 'round trip' : 'one way'} · ${formatKm(legsKm)} flown`}
              </div>
            </div>
            <div className="receipt-items">
              <Row
                label="CO₂ equivalent"
                value={formatTonnes(impact.tonnesCO2e)}
                footnote="myclimate"
                hero
              />
              {!staycation && (
                <div className="co2-note">incl. high-altitude effects — ≈2× the CO₂ alone</div>
              )}
              <Row label="Arctic sea ice melted" value={formatIce(impact.iceM2)} footnote="seaice" />
              <IceGraphic iceM2={impact.iceM2} />
              {!staycation && floorCity && (
                <Row
                  label={`If that ice were ${floorCity} floor space`}
                  value={`≈$${formatCount(impact.iceM2 * CITY_RENT_PER_M2_YEAR_USD[floorCity])}/yr rent`}
                  footnote="floor"
                  fine
                />
              )}
              <div className="fee-line">
                <Row
                  label="Carbon fee"
                  value={`+${formatUsd(impact.damagesUsd)}`}
                  footnote="damages"
                  fine
                />
                {!staycation && (
                  <span className="stamp" aria-hidden="true">
                    never charged
                  </span>
                )}
              </div>
            </div>
            <div className="receipt-total">
              <div className="receipt-row">
                <span className="r-label">
                  Travel allowance used <Cite id="budgets" />
                </span>
                <span className="r-dots" aria-hidden="true" />
                <span className="r-value">{formatYears(impact.travelBudgetYears)}</span>
              </div>
              <span className="note">
                years of the ≈0.43 t/yr one person can spend on <em>all</em> travel on a 1.5 °C
                path — <a href="#allowance">explained below ↓</a>
              </span>
            </div>
            <div className="receipt-code" aria-hidden="true">
              <div className="bars">
                {barcodeWidths(seed).map((w, i) => (
                  <i key={i} style={{ width: w }} />
                ))}
              </div>
              <div className="code-text">
                {from.iata} {roundTrip ? '⇄' : '→'} {to.iata} · {cabin.toUpperCase()}
              </div>
            </div>
            {!staycation && (
              <div className="receipt-share">
                <button type="button" onClick={copyForFriend}>
                  {copied ? 'copied — paste it anywhere' : 'customer copy — send to a friend'}
                </button>
              </div>
            )}
            <div className="receipt-foot">
              {staycation
                ? '*** NO CHARGE — ENJOY THE STAYCATION ***'
                : '*** EXTERNALITIES BILLED SEPARATELY ***'}
            </div>
          </div>
          </div>
        </div>
      </div>
    </section>
  )
}
