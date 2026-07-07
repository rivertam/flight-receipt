import { formatIce } from '../lib/format'

const MARGIN = 0.5
const GAP = 0.7
const LABEL_GAP = 0.62

const MAT = { w: 1.73, h: 0.61, label: 'yoga mat · 1 m²' }
const BED = { w: 2.03, h: 1.52, label: 'queen bed · 3 m²' }
const SPOT = { w: 4.8, h: 2.4, label: 'parking spot · 12 m²' }

export function IceGraphic({ iceM2 }: { iceM2: number }) {
  if (iceM2 < 0.05) return null

  const side = Math.sqrt(iceM2)
  const objX = MARGIN + side + GAP
  const matY = MARGIN
  const bedY = matY + MAT.h + LABEL_GAP
  const spotY = bedY + BED.h + LABEL_GAP
  const stackH = spotY + SPOT.h + LABEL_GAP - MARGIN

  const plotH = Math.max(side, stackH)
  const vbW = objX + SPOT.w + MARGIN
  const vbH = MARGIN + plotH + 0.9
  const fs = Math.max(vbW * 0.031, 0.26)
  const labelInside = side > fs * 4.2

  const gridX = []
  for (let x = 0; x <= Math.ceil(vbW); x++) gridX.push(x)
  const gridY = []
  for (let y = 0; y <= Math.ceil(vbH); y++) gridY.push(y)

  const reference = [
    { ...MAT, y: matY },
    { ...BED, y: bedY },
    { ...SPOT, y: spotY },
  ]

  return (
    <div className="ice-figure">
      <svg
        viewBox={`0 0 ${vbW} ${vbH}`}
        role="img"
        aria-label={`${formatIce(iceM2)} of Arctic sea ice drawn to scale beside a yoga mat, a queen bed, and a parking spot`}
      >
        <defs>
          <pattern id="ice-dots-pat" patternUnits="userSpaceOnUse" width="0.24" height="0.24">
            <circle cx="0.12" cy="0.12" r="0.055" fill="var(--save-soft)" />
          </pattern>
        </defs>
        <g stroke="var(--hairline)" strokeWidth={0.012}>
          {gridX.map((x) => (
            <line key={`x${x}`} x1={x} y1={0} x2={x} y2={vbH} />
          ))}
          {gridY.map((y) => (
            <line key={`y${y}`} x1={0} y1={y} x2={vbW} y2={y} />
          ))}
        </g>

        <rect
          className="ice-dots"
          x={MARGIN}
          y={MARGIN}
          width={side}
          height={side}
          rx={0.06}
          fill="url(#ice-dots-pat)"
        />
        <rect
          x={MARGIN}
          y={MARGIN}
          width={side}
          height={side}
          rx={0.06}
          fill="none"
          stroke="var(--save)"
          strokeWidth={0.04}
          strokeDasharray="0.16 0.11"
        />
        <text
          x={MARGIN + side / 2}
          y={labelInside ? MARGIN + side / 2 + fs * 0.36 : MARGIN - 0.14}
          textAnchor="middle"
          fontSize={fs}
          fontWeight={700}
          fill="var(--ink)"
          stroke="var(--card)"
          strokeWidth={fs * 0.34}
          paintOrder="stroke"
        >
          {formatIce(iceM2)}
        </text>

        {reference.map((obj) => (
          <g key={obj.label}>
            <rect
              x={objX}
              y={obj.y}
              width={obj.w}
              height={obj.h}
              rx={0.1}
              fill="none"
              stroke="var(--muted)"
              strokeWidth={0.045}
            />
            <text
              x={objX + obj.w / 2}
              y={obj.y + obj.h + fs * 1.1}
              textAnchor="middle"
              fontSize={fs * 0.85}
              fill="var(--muted)"
            >
              {obj.label}
            </text>
          </g>
        ))}
        <line
          x1={objX + BED.w * 0.12}
          y1={bedY + 0.42}
          x2={objX + BED.w * 0.88}
          y2={bedY + 0.42}
          stroke="var(--muted)"
          strokeWidth={0.03}
        />
        <text
          x={objX + SPOT.w / 2}
          y={spotY + SPOT.h / 2 + fs * 0.4}
          textAnchor="middle"
          fontSize={fs * 1.15}
          fontWeight={700}
          fill="var(--hairline)"
        >
          P
        </text>

        <g stroke="var(--ink-2)" strokeWidth={0.028}>
          <line x1={MARGIN} y1={vbH - 0.3} x2={MARGIN + 1} y2={vbH - 0.3} />
          <line x1={MARGIN} y1={vbH - 0.39} x2={MARGIN} y2={vbH - 0.21} />
          <line x1={MARGIN + 1} y1={vbH - 0.39} x2={MARGIN + 1} y2={vbH - 0.21} />
        </g>
        <text x={MARGIN + 1.14} y={vbH - 0.24} fontSize={fs * 0.85} fill="var(--ink-2)">
          1 m
        </text>
      </svg>
      <div className="ice-note">september sea ice, drawn to scale — every tonne melts ≈ 3 m² — about one queen bed</div>
    </div>
  )
}
