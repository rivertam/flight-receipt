import { formatIce } from '../lib/format'
import { IceGraphic } from './IceGraphic'
import { Cite } from './Cite'

export function IceCallout({ iceM2, show }: { iceM2: number; show: boolean }) {
  if (!show) return null
  return (
    <aside className="ice-callout" aria-label="Arctic sea ice">
      <p>
        Arctic sea ice melted: <strong>{formatIce(iceM2)}</strong> <Cite id="seaice" />
      </p>
      <IceGraphic iceM2={iceM2} />
    </aside>
  )
}
