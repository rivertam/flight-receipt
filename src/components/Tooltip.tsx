import { useState, type ReactNode } from 'react'

interface TipState {
  x: number
  y: number
  content: ReactNode
}

export function useTooltip() {
  const [tip, setTip] = useState<TipState | null>(null)

  function show(e: React.MouseEvent, content: ReactNode) {
    const rect = e.currentTarget.getBoundingClientRect()
    setTip({ x: rect.left + rect.width / 2, y: rect.top, content })
  }

  function hide() {
    setTip(null)
  }

  return { tip, show, hide }
}

export function TooltipLayer({ tip }: { tip: TipState | null }) {
  if (!tip) return null
  return (
    <div className="viz-tooltip" role="presentation" style={{ left: tip.x, top: tip.y }}>
      {tip.content}
    </div>
  )
}
