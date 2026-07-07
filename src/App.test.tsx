// @vitest-environment happy-dom
import { afterEach, describe, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from './App'
import { findAirport } from './lib/airports'
import { flightImpact } from './lib/emissions'
import { formatWhole } from './lib/format'
import { SACRIFICE_BARS } from './lib/reference-data'

afterEach(cleanup)

function jfkCdgImpact() {
  return flightImpact({
    from: findAirport('JFK')!,
    to: findAirport('CDG')!,
    cabin: 'economy',
    roundTrip: true,
  })
}

describe('App', () => {
  test('renders the receipt for a flight from the URL', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG')
    render(<App />)

    expect(screen.getAllByText('2.5 t').length).toBeGreaterThan(0)
    expect(screen.getAllByText('3.0 m²').length).toBeGreaterThan(0)
    expect(screen.getByText('Contrail cirrus, expected')).toBeDefined()
    expect(screen.getAllByText(/Travel allowance used/).length).toBeGreaterThan(0)
    expect(screen.getByText(/Victor Muller/)).toBeDefined()
  })

  test('same-airport route prints a staycation, not phantom kilograms', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=JFK')
    render(<App />)

    expect(screen.getByText(/you’re already there/)).toBeDefined()
    expect(screen.getByText(/NO CHARGE — ENJOY THE STAYCATION/)).toBeDefined()
    expect(screen.getAllByText('0.0 t').length).toBeGreaterThan(0)
  })

  test('comparison chart dissects each year into slices and quotes the flight in each row’s units', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG')
    const { container } = render(<App />)

    expect(screen.getByText('The flight vs. everything else')).toBeDefined()
    expect(screen.getByText('4.6 t')).toBeDefined()
    expect(screen.getAllByText('A year of eating').length).toBeGreaterThan(0)
    expect(screen.getByText(/of 9.3 t possible/)).toBeDefined()

    // the cuts are chips; picking some fills the bottom bar with their sum
    fireEvent.click(screen.getByRole('button', { name: 'go vegan −1.0 t' }))
    fireEvent.click(screen.getByRole('button', { name: 'go car-free −4.6 t' }))
    expect(screen.getByText('5.6 t')).toBeDefined()
    expect(screen.getByText('go car-free + go vegan')).toBeDefined()

    // within a ladder the cuts are exclusive — vegetarian replaces vegan
    fireEvent.click(screen.getByRole('button', { name: 'go vegetarian −0.7 t' }))
    expect(screen.getByText('go car-free + go vegetarian')).toBeDefined()

    // but ladders are independent — compost stacks with vegetarian in the same bar
    fireEvent.click(screen.getByRole('button', { name: 'compost −0.09 t' }))
    expect(screen.getByText('go car-free + go vegetarian + compost')).toBeDefined()

    // one dashed-line quote per bar row, plus one on the "…but what about?" strip
    const labels = Array.from(container.querySelectorAll('.tick-label')).map(
      (el) => el.textContent ?? '',
    )
    expect(labels.length).toBe(SACRIFICE_BARS.length + 1)
    SACRIFICE_BARS.forEach((bar, i) => {
      expect(labels[i]).toMatch(/≈[\d,]+/)
      const fromOwnPool = bar.analogies.some((a) =>
        a.tick.split('{n}').every((part) => labels[i].includes(part)),
      )
      expect(fromOwnPool).toBe(true)
    })

    // the habits hide behind a "hold them up against the flight" toggle
    expect(screen.queryByRole('button', { name: 'quit the can −55 kg' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'hold them up against the flight' }))
    fireEvent.click(screen.getByRole('button', { name: 'quit the can −55 kg' }))
    expect(
      screen.getByText(/go car-free \+ go vegetarian \+ compost \+ quit the can/),
    ).toBeDefined()

    // "take the whole monk year" selects the deepest cut everywhere
    fireEvent.click(screen.getByRole('button', { name: 'take the whole monk year' }))
    expect(screen.getByText('9.3 t')).toBeDefined()

    // the data table lists every candidate currency, exactly
    const impact = jfkCdgImpact()
    const gasTanks = SACRIFICE_BARS[0].analogies.find((a) => a.id === 'gas-tanks')!
    expect(
      screen.getByText(
        `${formatWhole((impact.tonnesCO2e * 1000) / gasTanks.kgPerUnit)} ${gasTanks.unitLabel}`,
      ),
    ).toBeDefined()

    // the two-tab toggle is gone
    expect(screen.queryByRole('button', { name: 'This flight, in other units' })).toBeNull()
  })

  test('every citation superscript points at a numbered source card', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG')
    const { container } = render(<App />)

    const cites = Array.from(container.querySelectorAll('sup.cite a'))
    expect(cites.length).toBeGreaterThan(10)
    for (const cite of cites) {
      const href = cite.getAttribute('href')!
      expect(href.startsWith('#src-')).toBe(true)
      const card = container.querySelector(`[id="${href.slice(1)}"]`)!
      expect(card).not.toBeNull()
      expect(card.querySelector('.src-num')!.textContent).toBe(cite.textContent)
    }
  })

  test('without a route in the URL, hides the receipt until Print receipt is pressed', () => {
    window.history.replaceState(null, '', '/')
    render(<App />)

    expect(screen.queryByText(/Victor Muller/)).toBeNull()
    const printBtn = screen.getByRole('button', { name: 'Print receipt' }) as HTMLButtonElement
    expect(printBtn.disabled).toBe(true)

    const [fromInput, toInput] = screen.getAllByRole('combobox')
    fireEvent.change(fromInput, { target: { value: 'JFK' } })
    fireEvent.keyDown(fromInput, { key: 'ArrowDown' })
    fireEvent.keyDown(fromInput, { key: 'Enter' })
    fireEvent.change(toInput, { target: { value: 'CDG' } })
    fireEvent.keyDown(toInput, { key: 'ArrowDown' })
    fireEvent.keyDown(toInput, { key: 'Enter' })

    expect(screen.queryByText(/Victor Muller/)).toBeNull()
    expect(printBtn.disabled).toBe(false)
    fireEvent.click(printBtn)

    expect(screen.getByText(/Victor Muller/)).toBeDefined()
    expect(screen.getAllByText('2.5 t').length).toBeGreaterThan(0)
    expect(screen.queryByRole('button', { name: 'Print receipt' })).toBeNull()
  })

  test('defaults to economy when the URL has no cabin', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG')
    render(<App />)
    const economy = screen.getByRole('radio', { name: 'Economy' }) as HTMLInputElement
    expect(economy.checked).toBe(true)
  })
})
