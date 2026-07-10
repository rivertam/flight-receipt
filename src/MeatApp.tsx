import { useEffect, useMemo, useState } from 'react'
import { ComparisonScale } from './components/ComparisonScale'
import { MeatForm } from './components/MeatForm'
import { MeatReceipt } from './components/MeatReceipt'
import { Sources } from './components/Sources'
import {
  MEAT_SIZES,
  burgerImpact,
  meatParamsToSearch,
  parseMeatParams,
  type MeatParams,
} from './lib/meat'
import { formatYearsSpan } from './lib/format'

function initialParams(): MeatParams {
  return parseMeatParams(new URLSearchParams(window.location.search))
}

export function MeatApp() {
  const [params, setParams] = useState<MeatParams>(initialParams)
  const [revealed, setRevealed] = useState(
    () => new URLSearchParams(window.location.search).has('n') || window.location.search.includes('type='),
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
    window.history.replaceState(null, '', qs ? `?${qs}` : '?type=hamburgers')
  }, [revealed, params])

  return (
    <div className="wrap">
      <MeatForm
        params={params}
        onChange={setParams}
        showPrint={!revealed}
        onPrint={() => setRevealed(true)}
      />

      {revealed && (
        <>
          <MeatReceipt params={params} impact={impact} />

          {impact.kgCO2e > 0 && params.per && (
            <p className="pull-quote">
              At this habit, you are spending{' '}
              <span className="mark">≈{formatYearsSpan(impact.foodBudgetYears)} years</span> of a
              2030 food-domain allowance (~0.775 t/yr) every calendar year.
            </p>
          )}

          <ComparisonScale
            scaleKg={impact.kgCO2e}
            title="This order vs. everything else"
            subject={{
              label: params.per ? 'This habit (annualised)' : 'This order',
              detail: `${params.n}× ${params.patty} hamburger${params.n === 1 ? '' : 's'}`,
              kg: impact.kgCO2e,
              sourceIds: ['meat', 'heller'],
            }}
          />

          <Sources />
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
