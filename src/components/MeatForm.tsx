import type { MeatParams, MeatPer, MeatPatty, MeatSizeId } from '../lib/meat'
import { MEAT_SIZES } from '../lib/meat'

interface MeatFormProps {
  params: MeatParams
  onChange: (next: MeatParams) => void
  showPrint: boolean
  onPrint: () => void
}

const PERS: { id: MeatPer | ''; label: string }[] = [
  { id: '', label: 'This order' },
  { id: 'day', label: 'Per day' },
  { id: 'week', label: 'Per week' },
  { id: 'month', label: 'Per month' },
]

export function MeatForm({ params, onChange, showPrint, onPrint }: MeatFormProps) {
  const set = (patch: Partial<MeatParams>) => onChange({ ...params, ...patch })

  return (
    <form
      className="flight-form"
      onSubmit={(e) => {
        e.preventDefault()
        onPrint()
      }}
    >
      <header className="form-head">
        <p className="eyebrow">
          <a href="/">How bad…?</a> / meat
        </p>
        <h1>How bad is meat?</h1>
        <p className="lede">Hamburgers, itemized. Methane first.</p>
      </header>

      <div className="route-fields meat-fields">
        <label>
          Burgers
          <input
            type="number"
            min={1}
            max={999}
            value={params.n}
            onChange={(e) => set({ n: Math.max(1, Number(e.target.value) || 1) })}
          />
        </label>

        <fieldset>
          <legend>Habit</legend>
          {PERS.map((p) => (
            <label key={p.id || 'once'} className="chip">
              <input
                type="radio"
                name="per"
                checked={(params.per ?? '') === p.id}
                onChange={() => set({ per: (p.id || null) as MeatPer | null })}
              />
              {p.label}
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend>Size</legend>
          {(Object.keys(MEAT_SIZES) as MeatSizeId[]).map((id) => (
            <label key={id} className="chip">
              <input
                type="radio"
                name="size"
                checked={params.size === id}
                onChange={() => set({ size: id })}
              />
              {MEAT_SIZES[id].label}
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend>Patty</legend>
          {(['beef', 'plant'] as MeatPatty[]).map((patty) => (
            <label key={patty} className="chip">
              <input
                type="radio"
                name="patty"
                checked={params.patty === patty}
                onChange={() => set({ patty })}
              />
              {patty === 'beef' ? 'Beef' : 'Plant-based'}
            </label>
          ))}
        </fieldset>

        <fieldset>
          <legend>Add-ons</legend>
          <label className="chip">
            <input
              type="checkbox"
              checked={params.cheese}
              onChange={(e) => set({ cheese: e.target.checked })}
            />
            Cheese
          </label>
          <label className="chip">
            <input
              type="checkbox"
              checked={params.bacon}
              onChange={(e) => set({ bacon: e.target.checked })}
            />
            Bacon
          </label>
          <label className="chip">
            <input
              type="checkbox"
              checked={params.bun}
              onChange={(e) => set({ bun: e.target.checked })}
            />
            Bun
          </label>
        </fieldset>
      </div>

      {showPrint && (
        <button type="submit" className="print-btn">
          Print receipt
        </button>
      )}
    </form>
  )
}
