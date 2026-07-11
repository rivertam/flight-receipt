import type { Cabin } from '../lib/emissions'
import type { Airport } from '../lib/airports'
import { AirportCombobox } from './AirportCombobox'
import { SiteHeadline } from './SiteHeadline'

const CABINS: { value: Cabin; label: string }[] = [
  { value: 'economy', label: 'Economy' },
  { value: 'business', label: 'Business' },
  { value: 'first', label: 'First' },
]

interface FlightFormProps {
  from: Airport | null
  to: Airport | null
  cabin: Cabin
  roundTrip: boolean
  onFrom: (a: Airport) => void
  onTo: (a: Airport) => void
  onCabin: (c: Cabin) => void
  onRoundTrip: (rt: boolean) => void
  showReveal: boolean
  canReveal: boolean
  onReveal: () => void
  /** Sticky condensed bar after reveal — still fully editable. */
  docked?: boolean
}

export function FlightForm({
  from,
  to,
  cabin,
  roundTrip,
  onFrom,
  onTo,
  onCabin,
  onRoundTrip,
  showReveal,
  canReveal,
  onReveal,
  docked = false,
}: FlightFormProps) {
  return (
    <form
      className={docked ? 'flight-form form-dock' : 'flight-form'}
      onSubmit={(e) => {
        e.preventDefault()
        if (canReveal) onReveal()
      }}
    >
      <header className={docked ? 'form-head form-head--dock' : 'form-head'}>
        <p className="eyebrow">
          <a href="/">howbad</a>
          {docked ? ' · planes' : ' / planes'}
        </p>
        {!docked && <SiteHeadline blank="flight" />}
      </header>
      <div className="route-fields">
        <AirportCombobox label="From" value={from} onChange={onFrom} />
        <AirportCombobox label="To" value={to} onChange={onTo} />
      </div>
      <div className="trip-options">
        {CABINS.map((c) => (
          <label key={c.value}>
            <input
              type="radio"
              name="cabin"
              value={c.value}
              checked={cabin === c.value}
              onChange={() => onCabin(c.value)}
            />
            {c.label}
          </label>
        ))}
        <label>
          <input
            type="checkbox"
            checked={roundTrip}
            onChange={(e) => onRoundTrip(e.target.checked)}
          />
          Round trip
        </label>
      </div>
      {showReveal && (
        <button type="submit" className="print-btn" disabled={!canReveal}>
          See how it compares
        </button>
      )}
    </form>
  )
}
