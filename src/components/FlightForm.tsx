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
  showPrint: boolean
  canPrint: boolean
  onPrint: () => void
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
  showPrint,
  canPrint,
  onPrint,
}: FlightFormProps) {
  return (
    <form
      className="flight-form"
      onSubmit={(e) => {
        e.preventDefault()
        if (canPrint) onPrint()
      }}
    >
      <header className="form-head">
        <p className="eyebrow">
          <a href="/">How bad…?</a> / planes
        </p>
        <SiteHeadline blank="flight" />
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
      {showPrint && (
        <button type="submit" className="print-btn" disabled={!canPrint}>
          Print receipt
        </button>
      )}
    </form>
  )
}
