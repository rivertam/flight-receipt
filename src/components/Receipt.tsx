import { useRef, useState } from 'react'
import type { Airport } from '../lib/airports'
import type { Cabin, FlightImpact } from '../lib/emissions'
import { copyElementAsImage } from '../lib/receipt-image'
import {
  formatCount,
  formatIce,
  formatKm,
  formatTonnes,
  formatTonnesSmart,
  formatWhole,
  formatYears,
} from '../lib/format'
import { ACTIVITIES } from '../lib/reference-data'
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
  footnotes,
  hero,
  fine,
}: {
  label: string
  value: string
  footnotes: string[]
  hero?: boolean
  fine?: boolean
}) {
  const className = hero ? 'receipt-row hero' : fine ? 'receipt-row fine' : 'receipt-row'
  return (
    <div className={className}>
      <span className="r-label">
        {label}
        {' '}
        {footnotes.map((id) => (
          <Cite key={id} id={id} />
        ))}
      </span>
      <span className="r-dots" aria-hidden="true" />
      <span className="r-value">{value}</span>
    </div>
  )
}

function skyNote(factor: number): string {
  const f = `×${factor.toFixed(1)}`
  const skies =
    factor >= 1.25
      ? `heat-trapping cloud trails, priced to contrail-prone skies (${f} the global average, per km flown)`
      : factor <= 0.75
        ? `heat-trapping cloud trails, priced to contrail-lean skies (${f} the global average, per km flown)`
        : `heat-trapping cloud trails, priced to about-average skies (${f})`
  return `${skies}. Weather decides the day — ≈2.7% of flights cause 80% of contrail warming; science’s range on this line runs ⅓× to 1.7×`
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
  const [imageState, setImageState] = useState<'idle' | 'busy' | 'copied' | 'downloaded' | 'failed'>(
    'idle',
  )
  const receiptRef = useRef<HTMLDivElement>(null)
  const staycation = impact.distanceKm === 0
  const legsKm = impact.distanceKm * (roundTrip ? 2 : 1)
  const seatFraction = staycation ? 1 : Math.round(1 / impact.seatShareOfAircraft)
  const seed = `${from.iata}${to.iata}${cabin}${roundTrip ? 'R' : 'O'}`

  async function copyForFriend() {
    const soda = ACTIVITIES.find((a) => a.id === 'soda')!
    const cans = formatCount((impact.tonnesCO2e * 1000) / soda.kgPerUnit)
    const message = `My ${from.city}–${to.city} ${roundTrip ? 'round trip' : 'flight'} comes to ${formatTonnes(impact.tonnesCO2e)} of CO₂e — about ${cans} Diet Cokes, or ${formatIce(impact.iceM2)} of Arctic sea ice. I owe the straw people an apology. ${window.location.href}`
    await navigator.clipboard.writeText(message)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  async function copyAsImage() {
    const el = receiptRef.current
    if (!el || imageState === 'busy') return
    setImageState('busy')
    try {
      const outcome = await copyElementAsImage(el, `flight-receipt-${from.iata}-${to.iata}.png`, {
        omit: ['.receipt-share'],
      })
      setImageState(outcome)
    } catch {
      setImageState('failed')
    }
    setTimeout(() => setImageState('idle'), 2500)
  }

  const imageLabel = {
    idle: 'copy as image',
    busy: 'printing…',
    copied: 'image copied',
    downloaded: 'image downloaded',
    failed: 'couldn’t copy — sorry',
  }[imageState]

  return (
    <section className="printer" aria-label="Flight climate receipt">
      <div className="printer-slot">
        <span className="printer-led" aria-hidden="true" />
      </div>
      <div className="print-window">
        <div className="print-paper">
          <div className="print-feed">
          <div className="receipt" ref={receiptRef}>
            <div className="receipt-head">
              <div className="receipt-title">Flight Receipt</div>
              <div className="receipt-tag">per ticket · one seat&apos;s share of the flight</div>
            </div>
            <div className="receipt-route">
              <div className="route-line">
                {from.city} ({from.iata}) {roundTrip ? '⇄' : '→'} {to.city} ({to.iata})
              </div>
              <div className="route-meta">
                {staycation
                  ? 'you’re already there — 0 km flown'
                  : `1 ticket · ${cabin} · ${roundTrip ? 'round trip' : 'one way'} · ${formatKm(legsKm)} flown`}
              </div>
            </div>
            <div className="receipt-items">
              {!staycation && (
                <>
                  <Row
                    fine
                    label="Whole flight (aircraft)"
                    value={formatTonnes(impact.aircraftTonnesCO2e)}
                    footnotes={['myclimate', 'lee2021']}
                  />
                  <div className="receipt-allocation">
                    Your {cabin} ticket ≈ 1/{formatWhole(seatFraction)} of the aircraft — the
                    plane&apos;s full impact, split by seat{'\u00A0'}
                    <Cite id="myclimate" />
                  </div>
                </>
              )}
              <Row
                label={staycation ? 'CO₂ equivalent' : 'CO₂ equivalent · your ticket'}
                value={formatTonnes(impact.tonnesCO2e)}
                footnotes={['myclimate', 'lee2021']}
                hero
              />
              {!staycation && (
                <>
                  <div className="co2-note">
                    itemized below — CO₂ plus the flight&apos;s other warming effects, each
                    converted to the CO₂ that would warm the planet the same over 100 years
                    (that&apos;s the &ldquo;e&rdquo;; a 20-year clock would run the altitude
                    lines ≈4× higher) <Cite id="defra2025" />
                  </div>
                  <Row
                    fine
                    label="Jet fuel burned (CO₂)"
                    value={formatTonnesSmart(impact.co2Tonnes)}
                    footnotes={['myclimate']}
                  />
                  <Row
                    fine
                    label="Contrail cirrus, expected"
                    value={formatTonnesSmart(impact.contrailTonnes)}
                    footnotes={['lee2021', 'teoh2024']}
                  />
                  <div className="co2-note">{skyNote(impact.skyFactor)}</div>
                  <Row
                    fine
                    label="NOx & other altitude effects"
                    value={formatTonnesSmart(impact.noxOtherTonnes)}
                    footnotes={['lee2021']}
                  />
                  <Row
                    fine
                    label="Making the fuel"
                    value={formatTonnesSmart(impact.wttTonnes)}
                    footnotes={['myclimate']}
                  />
                </>
              )}
              <Row
                label="Arctic sea ice melted"
                value={formatIce(impact.iceM2)}
                footnotes={['seaice']}
              />
              {!staycation && (
                <div className="co2-note">
                  3 m² per tonne of CO₂, the jet-fuel line only — decades of satellite ice maps
                  plotted against humanity&apos;s cumulative CO₂ fall on a straight line
                </div>
              )}
              <IceGraphic iceM2={impact.iceM2} />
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
                years of the ≈0.43 t/yr the 2030 target leaves one person for <em>all</em> travel
                on a 1.5 °C path — <a href="#allowance">explained below ↓</a>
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
                <button type="button" onClick={copyAsImage}>
                  {imageLabel}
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
