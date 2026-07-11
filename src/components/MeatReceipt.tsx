import { useEffect, useState, type ReactNode, type Ref } from 'react'
import type { MeatImpact, MeatParams } from '../lib/meat'
import { FOOD_ITEMS, MEAT_SIZES, PERIOD_DAYS, habitPeriodKg } from '../lib/meat'
import { formatIce, formatTonnesSmart, formatYearsSpan } from '../lib/format'
import { meatShareUrl, MEAT_PATH } from '../lib/site'
import { meatParamsToSearch } from '../lib/meat'
import { Cite } from './Cite'
import { IceGraphic } from './IceGraphic'
import { ReceiptComparisons } from './ReceiptComparisons'

interface MeatReceiptProps {
  params: MeatParams
  impact: MeatImpact
  /** Exposes the `.receipt` node, e.g. for a leaf's hidden download-image copy. */
  receiptRef?: Ref<HTMLDivElement>
}

const DOT_LEADER = '.'.repeat(80)

function Row({
  label,
  value,
  footnotes,
  hero,
  fine,
}: {
  label: string
  value: ReactNode
  footnotes?: string[]
  hero?: boolean
  fine?: boolean
}) {
  const className = hero ? 'receipt-row hero' : fine ? 'receipt-row fine' : 'receipt-row'
  return (
    <div className={className}>
      <span className="r-label">
        {label}
        {'\u00A0'}
        {(footnotes ?? []).map((id) => (
          <Cite key={id} id={id} />
        ))}
      </span>
      <span className="r-dots" aria-hidden="true">
        {DOT_LEADER}
      </span>
      <span className="r-value">{value}</span>
    </div>
  )
}

function formatKg(kg: number): string {
  if (kg >= 100) return formatTonnesSmart(kg / 1000)
  if (kg < 1) return `${kg.toFixed(2)} kg`
  if (kg < 10) return `${kg.toFixed(1)} kg`
  return `${Math.round(kg)} kg`
}

export function MeatReceipt({ params, impact, receiptRef }: MeatReceiptProps) {
  const [copied, setCopied] = useState(false)
  const size = MEAT_SIZES[params.size]
  const food = FOOD_ITEMS[params.food]
  const habitLabel =
    params.per === 'day'
      ? 'every day'
      : params.per === 'week'
        ? 'every week'
        : params.per === 'month'
          ? 'every month'
          : null
  const annualised = habitLabel !== null

  useEffect(() => {
    const scope = annualised ? ' / yr' : ''
    const noun = params.n === 1 ? food.labelOne : food.label
    document.title = `${params.n}× ${noun} · ${formatKg(impact.kgCO2e)}${scope} CO2e — How bad is meat?`
  }, [params, impact, annualised, food])

  const copyUrl = async () => {
    const url = meatShareUrl(meatParamsToSearch(params))
    await navigator.clipboard.writeText(url)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1500)
  }

  const leafHref = `${MEAT_PATH}?${meatParamsToSearch(params).toString()}`
  const excludeUnitIds = params.patty === 'beef' ? ['burgers', 'avg-meals'] : undefined
  const couponKg = params.per ? habitPeriodKg(impact.occasionKg, params.per, params.per) : impact.kgCO2e
  const periodDays = params.per ? PERIOD_DAYS[params.per] : undefined

  return (
    <section className="section">
      <div className="receipt" role="article" ref={receiptRef}>
        <div className="receipt-head">
          <div className="receipt-title">Meat Receipt</div>
          <div className="receipt-route">
            <div className="route-line">
              {params.n}× {params.n === 1 ? food.labelOne : food.label}
            </div>
            <div className="route-meta">
              {size.label}
              {params.cheese ? ' · cheese' : ''}
              {params.bacon ? ' · bacon' : ''}
              {params.bun ? ' · bun' : ''}
              {habitLabel
                ? ` · ${habitLabel} · totals below are for one year`
                : ' · one order'}
            </div>
          </div>
        </div>

        {impact.lines.map((line) => (
          <Row
            key={line.id}
            label={annualised ? `${line.label} / yr` : line.label}
            value={formatKg(line.kg)}
            footnotes={
              line.id === 'methane' || line.id === 'feed' || line.id === 'pack' || line.id === 'plant'
                ? ['meat', 'heller']
                : line.id === 'cheese' || line.id === 'bacon' || line.id === 'bun'
                  ? ['meat']
                  : undefined
            }
          />
        ))}

        <Row
          label={annualised ? 'Total CO2e per year (GWP100)' : 'Total CO2e (GWP100)'}
          value={formatKg(impact.kgCO2e)}
          hero
          footnotes={['meat']}
        />

        {impact.showIce && (
          <>
            <Row
              label={
                annualised
                  ? 'Arctic sea ice per year (CO2 fraction only)'
                  : 'Arctic sea ice (CO2 fraction only)'
              }
              value={formatIce(impact.iceM2)}
              footnotes={['seaice']}
              fine
            />
            <IceGraphic iceM2={impact.iceM2} />
          </>
        )}

        <Row
          label={
            annualised
              ? 'Years of 2030 food allowance this habit uses each year'
              : 'Days of 2030 food allowance'
          }
          value={
            annualised
              ? `${formatYearsSpan(impact.foodBudgetYears)} yr`
              : `≈${Math.max(1, Math.round(impact.foodBudgetDays))} d`
          }
          footnotes={['budgets']}
        />

        <p className="receipt-fine">
          US-typical beef intensity (~33 kg/kg). Farm line is mostly enteric methane; manure and
          other farm N2O are lumped in the same Heller cattle stage. Sea ice uses ~50% CO2 fraction
          of beef CO2e and hides below 0.5 m2. Global dedicated beef-herd mean would read ~3× higher.
        </p>

        <div className="receipt-actions">
          <button type="button" onClick={copyUrl}>
            {copied ? 'Copied link' : 'Copy link'}
          </button>
        </div>

        <ReceiptComparisons
          scaleKg={couponKg}
          leafHref={leafHref}
          excludeUnitIds={excludeUnitIds}
          mode={params.per ? 'rate' : undefined}
          periodDays={periodDays}
        />
      </div>
    </section>
  )
}
