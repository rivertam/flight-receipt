// @vitest-environment happy-dom
import { afterEach, describe, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import App from './App'
import { findAirport } from './lib/airports'
import { flightImpact } from './lib/emissions'
import { formatCount } from './lib/format'
import { SMALL_STUFF } from './lib/reference-data'

afterEach(cleanup)

describe('App', () => {
  test('renders the full receipt for a flight from the URL', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG')
    render(<App />)

    expect(screen.getAllByText('2.6 t').length).toBeGreaterThan(0)
    expect(screen.getByText('7.8 m²')).toBeDefined()
    expect(screen.getAllByText(/Travel allowance used/).length).toBeGreaterThan(0)
    expect(screen.getByText(/Carbon fee, were one charged/)).toBeDefined()

    const impact = flightImpact({
      from: findAirport('JFK')!,
      to: findAirport('CDG')!,
      cabin: 'economy',
      roundTrip: true,
    })
    for (const item of SMALL_STUFF) {
      expect(screen.getByText(formatCount((impact.tonnesCO2e * 1000) / item.kgEach))).toBeDefined()
    }

    expect(screen.getByText('The flight vs. a year of trying')).toBeDefined()
    expect(screen.getByText(/Victor Muller/)).toBeDefined()
  })

  test('defaults to economy when the URL has no cabin', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG')
    render(<App />)
    const economy = screen.getByRole('radio', { name: 'Economy' }) as HTMLInputElement
    expect(economy.checked).toBe(true)
  })
})
