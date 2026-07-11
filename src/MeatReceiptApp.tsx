import { useMemo } from 'react'
import { MeatReceipt } from './components/MeatReceipt'
import { MEAT_SIZES, burgerImpact, parseMeatParams, type MeatParams } from './lib/meat'
import { MEAT_PATH } from './lib/site'

/** Same emptiness check the meat leaf uses to decide whether to auto-reveal a receipt. */
function hasUsableParams(search: string): boolean {
  return new URLSearchParams(search).has('n') || search.includes('type=')
}

function parseParams(): MeatParams | null {
  const search = window.location.search
  if (!hasUsableParams(search)) return null
  return parseMeatParams(new URLSearchParams(search))
}

export function MeatReceiptApp() {
  const params = useMemo(parseParams, [])
  const impact = useMemo(
    () =>
      params
        ? burgerImpact({
            n: params.n,
            sizeG: MEAT_SIZES[params.size].grams,
            patty: params.patty,
            cheese: params.cheese,
            bacon: params.bacon,
            bun: params.bun,
            per: params.per,
          })
        : null,
    [params],
  )

  if (!params || !impact) {
    return (
      <div className="wrap">
        <header className="hub-head">
          <h1 className="site-headline">Missing order details</h1>
          <p className="lede">
            This receipt link is missing an order. Build one to get an itemized bill.
          </p>
          <nav className="hub-nav" aria-label="Leaf tools">
            <a href={MEAT_PATH}>How bad is a burger?</a>
          </nav>
        </header>
      </div>
    )
  }

  return (
    <div className="wrap">
      <MeatReceipt params={params} impact={impact} />

      <footer className="site-foot">
        <p>
          <a href="/">howbad.org</a> — estimates with sources.
        </p>
      </footer>
    </div>
  )
}
