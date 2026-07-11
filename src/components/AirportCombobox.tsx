import { useEffect, useId, useRef, useState } from 'react'
import { searchAirports, type Airport } from '../lib/airports'

interface AirportComboboxProps {
  label: string
  value: Airport | null
  onChange: (airport: Airport) => void
}

function displayValue(airport: Airport | null): string {
  return airport ? `${airport.city} (${airport.iata})` : ''
}

export function AirportCombobox({ label, value, onChange }: AirportComboboxProps) {
  const id = useId()
  const inputRef = useRef<HTMLInputElement>(null)
  const [text, setText] = useState(() => displayValue(value))
  const [options, setOptions] = useState<Airport[]>([])
  const [open, setOpen] = useState(false)
  const [highlighted, setHighlighted] = useState(0)

  useEffect(() => {
    setText(displayValue(value))
  }, [value])

  function close() {
    setOpen(false)
    setText(displayValue(value))
  }

  function select(airport: Airport) {
    onChange(airport)
    setOpen(false)
    setText(displayValue(airport))
    inputRef.current?.blur()
  }

  function onInput(next: string) {
    setText(next)
    const results = searchAirports(next)
    setOptions(results)
    setHighlighted(0)
    setOpen(results.length > 0)
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setHighlighted((h) => Math.min(h + 1, options.length - 1))
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setHighlighted((h) => Math.max(h - 1, 0))
    } else if (e.key === 'Enter') {
      e.preventDefault()
      const chosen = options[highlighted]
      if (chosen) select(chosen)
    } else if (e.key === 'Escape') {
      close()
    }
  }

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <div className="combobox">
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          placeholder={`${label} — city or code`}
          autoComplete="off"
          spellCheck={false}
          aria-expanded={open}
          aria-controls={`${id}-listbox`}
          aria-activedescendant={open ? `${id}-opt-${highlighted}` : undefined}
          value={text}
          onChange={(e) => onInput(e.target.value)}
          onFocus={(e) => e.target.select()}
          onBlur={close}
          onKeyDown={onKeyDown}
        />
        {open && (
          <ul className="combobox-list" id={`${id}-listbox`} role="listbox">
            {options.map((airport, i) => (
              <li
                key={airport.iata}
                id={`${id}-opt-${i}`}
                role="option"
                aria-selected={i === highlighted}
                onMouseDown={(e) => {
                  e.preventDefault()
                  select(airport)
                }}
                onMouseEnter={() => setHighlighted(i)}
              >
                <span className="opt-main">
                  {airport.city}, {airport.country}
                </span>
                <span className="opt-code">{airport.iata}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}
