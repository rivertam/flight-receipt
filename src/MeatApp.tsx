import { useEffect, useMemo, useRef, useState } from 'react'
import { ComparisonScale } from './components/ComparisonScale'
import { MeatForm } from './components/MeatForm'
import { MeatReceipt } from './components/MeatReceipt'
import {
  FOOD_ITEMS,
  MEAT_SIZES,
  burgerImpact,
  habitPeriodKg,
  meatParamsToSearch,
  parseMeatParams,
  type ChartPeriod,
  type MeatParams,
} from './lib/meat'
import { copyElementAsImage } from './lib/receipt-image'
import { MEAT_RECEIPT_PATH } from './lib/site'

function initialParams(): MeatParams {
  return parseMeatParams(new URLSearchParams(window.location.search))
}

export function MeatApp() {
  const [params, setParams] = useState<MeatParams>(initialParams)
  const [revealed, setRevealed] = useState(
    () => new URLSearchParams(window.location.search).has('n') || window.location.search.includes('type='),
  )
  const receiptRef = useRef<HTMLDivElement>(null)
  const [imageState, setImageState] = useState<'idle' | 'busy' | 'copied' | 'downloaded' | 'failed'>(
    'idle',
  )

  const impact = useMemo(
    () =>
      burgerImpact({
        n: params.n,
        sizeG: MEAT_SIZES[params.size].grams,
        patty: params.patty,
        cheese: params.cheese,
        bacon: params.bacon,
        bun: params.bun,
        per: params.per,
      }),
    [params],
  )

  const [chartPeriod, setChartPeriod] = useState<ChartPeriod>(params.per ?? 'week')

  useEffect(() => {
    if (params.per) setChartPeriod(params.per)
  }, [params.per])

  const frequency = Boolean(params.per)
  const chartKg =
    frequency && params.per != null
      ? habitPeriodKg(impact.occasionKg, params.per, chartPeriod)
      : impact.kgCO2e

  useEffect(() => {
    if (!revealed) return
    const qs = meatParamsToSearch(params).toString()
    const path = qs ? `?${qs}` : '?type=hamburgers'
    window.history.replaceState(null, '', `${path}${window.location.hash}`)
  }, [revealed, params])

  const receiptHref = `${MEAT_RECEIPT_PATH}?${meatParamsToSearch(params).toString()}`

  async function downloadImage() {
    const el = receiptRef.current
    if (!el || imageState === 'busy') return
    setImageState('busy')
    try {
      const outcome = await copyElementAsImage(el, `meat-receipt-${params.n}-${params.food}.png`, {
        omit: ['.receipt-actions'],
      })
      setImageState(outcome)
    } catch {
      setImageState('failed')
    }
    setTimeout(() => setImageState('idle'), 2500)
  }

  const downloadLabel = {
    idle: 'Download image',
    busy: 'Preparing image…',
    copied: 'Image copied',
    downloaded: 'Image downloaded',
    failed: 'Couldn’t download — sorry',
  }[imageState]

  return (
    <div className="wrap">
      <MeatForm
        params={params}
        onChange={setParams}
        showReveal={!revealed}
        onReveal={() => setRevealed(true)}
        docked={revealed}
      />

      {revealed && (
        <>
          <ComparisonScale
            scaleKg={chartKg}
            mode={frequency ? 'rate' : 'absolute'}
            showPeriodChip={frequency}
            showMakeupChips={false}
            period={frequency ? chartPeriod : undefined}
            onPeriodChange={setChartPeriod}
            title={frequency ? 'This habit vs. everything else' : 'This order vs. everything else'}
            note={
              frequency
                ? 'each row is a per-day rate — the chip sets how much tonnage the bars show'
                : undefined
            }
            excludeUnitIds={params.patty === 'beef' ? ['burgers', 'avg-meals'] : undefined}
            subject={{
              label: frequency ? 'This habit' : 'This order',
              detail: (() => {
                const food = FOOD_ITEMS[params.food]
                const noun = params.n === 1 ? food.labelOne : food.label
                if (!params.per) return `${params.n}× ${noun}`
                const when =
                  params.per === 'day' ? 'every day' : params.per === 'week' ? 'every week' : 'every month'
                return `${params.n}× ${noun} ${when}`
              })(),
              kg: chartKg,
              sourceIds: ['meat', 'heller'],
            }}
            iceM2={impact.iceM2}
            showIce={impact.showIce}
          />

          <div className="reveal-cta">
            <a className="reveal-cta-link" href={receiptHref} target="_blank" rel="noreferrer">
              Open receipt
            </a>
            <button type="button" className="reveal-cta-btn" onClick={downloadImage}>
              {downloadLabel}
            </button>
          </div>

          <div className="visually-hidden" aria-hidden="true" inert>
            <MeatReceipt params={params} impact={impact} receiptRef={receiptRef} />
          </div>
        </>
      )}

      <footer className="site-foot">
        <p>
          <a href="/">howbad.org</a> — estimates with sources. Copy the URL to share this order.
        </p>
      </footer>
    </div>
  )
}
