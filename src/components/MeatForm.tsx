import { SiteHeadline } from './SiteHeadline'
import type { FoodItemId, MeatParams, MeatPer, MeatSizeId } from '../lib/meat'
import { FOOD_ITEM_IDS, FOOD_ITEMS, MEAT_SIZES } from '../lib/meat'

interface MeatFormProps {
  params: MeatParams
  onChange: (next: MeatParams) => void
  showReveal: boolean
  onReveal: () => void
  /** Sticky condensed bar after reveal — still fully editable. */
  docked?: boolean
}

const PERS: { id: MeatPer | ''; label: string }[] = [
  { id: '', label: 'Once (this order)' },
  { id: 'day', label: 'Every day — bill for a year' },
  { id: 'week', label: 'Every week — bill for a year' },
  { id: 'month', label: 'Every month — bill for a year' },
]

const PERS_DOCK: { id: MeatPer | ''; label: string }[] = [
  { id: '', label: 'Once' },
  { id: 'day', label: 'Daily' },
  { id: 'week', label: 'Weekly' },
  { id: 'month', label: 'Monthly' },
]

export function MeatForm({ params, onChange, showReveal, onReveal, docked = false }: MeatFormProps) {
  const set = (patch: Partial<MeatParams>) => onChange({ ...params, ...patch })
  const pers = docked ? PERS_DOCK : PERS

  const setFood = (food: FoodItemId) => {
    const item = FOOD_ITEMS[food]
    set({
      food,
      patty: item.patty,
      type: item.type,
      bacon: item.patty === 'beef' ? params.bacon : false,
    })
  }

  return (
    <form
      className={docked ? 'flight-form form-dock meat-form-dock' : 'flight-form'}
      onSubmit={(e) => {
        e.preventDefault()
        onReveal()
      }}
    >
      <header className={docked ? 'form-head form-head--dock' : 'form-head'}>
        <p className="eyebrow">
          <a href="/">howbad</a>
          {docked ? ' · meat' : ' / meat'}
        </p>
        {!docked && (
          <>
            <SiteHeadline blank="burger" />
            <p className="lede">Pick a food, get the itemized bill.</p>
          </>
        )}
      </header>

      <div className={docked ? 'route-fields meat-fields meat-fields--dock' : 'route-fields meat-fields'}>
        <div className="qty-food" role="group" aria-label="How many of what">
          <input
            type="number"
            min={1}
            max={999}
            aria-label="Quantity"
            value={params.n}
            onChange={(e) => set({ n: Math.max(1, Number(e.target.value) || 1) })}
          />
          <select
            aria-label="Food"
            value={params.food}
            onChange={(e) => setFood(e.target.value as FoodItemId)}
          >
            {FOOD_ITEM_IDS.map((id) => (
              <option key={id} value={id}>
                {FOOD_ITEMS[id].label}
              </option>
            ))}
          </select>
        </div>

        <fieldset>
          <legend>How often?</legend>
          {pers.map((p) => (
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
              {docked ? MEAT_SIZES[id].label.replace(/\s*\(.*/, '') : MEAT_SIZES[id].label}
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
          {params.patty === 'beef' && (
            <label className="chip">
              <input
                type="checkbox"
                checked={params.bacon}
                onChange={(e) => set({ bacon: e.target.checked })}
              />
              Bacon
            </label>
          )}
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

      {showReveal && (
        <button type="submit" className="print-btn">
          See how it compares
        </button>
      )}
    </form>
  )
}
