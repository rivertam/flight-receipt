import { useEffect, useMemo, useRef, useState } from 'react'
import { ComparisonScale } from './components/ComparisonScale'
import { MeatForm } from './components/MeatForm'
import { MeatReceipt } from './components/MeatReceipt'
import {
  FOOD_ITEMS,
  MEAT_SIZES,
  burgerImpact,
  meatParamsToSearch,
  parseMeatParams,
  type MeatParams,
} from './lib/meat'
import { formatYearsSpan } from './lib/format'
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
      />

      {revealed && (
        <>
          {impact.kgCO2e > 0 && params.per && (
            <p className="pull-quote">
              Kept up for a year, this habit spends{' '}
              <span className="mark">≈{formatYearsSpan(impact.foodBudgetYears)} years</span> of a
              2030 food-domain allowance (~0.775 t/yr) — every calendar year.
            </p>
          )}

          <ComparisonScale
            scaleKg={impact.kgCO2e}
            title={params.per ? 'One year of this habit vs. everything else' : 'This order vs. everything else'}
            excludeUnitIds={params.patty === 'beef' ? ['burgers', 'avg-meals'] : undefined}
            subject={{
              label: params.per ? 'One year of this habit' : 'This order',
              detail: (() => {
                const food = FOOD_ITEMS[params.food]
                const noun = params.n === 1 ? food.labelOne : food.label
                if (!params.per) return `${params.n}× ${noun}`
                const when =
                  params.per === 'day' ? 'every day' : params.per === 'week' ? 'every week' : 'every month'
                return `${params.n}× ${noun} ${when} · scaled to a year`
              })(),
              kg: impact.kgCO2e,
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
