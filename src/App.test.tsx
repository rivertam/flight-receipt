// @vitest-environment happy-dom
import { afterEach, describe, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from './App'

afterEach(cleanup)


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

  test('comparison chart scales domain rows to the flight', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG')
    render(<App />)

    expect(screen.getByText('The flight vs. everything else')).toBeDefined()
    expect(screen.getByText('This flight')).toBeDefined()
    expect(screen.getByText(/each row picks units that fit this scale/)).toBeDefined()
    expect(screen.getAllByText(/months of average gas driving/).length).toBeGreaterThan(0)
    expect(screen.getAllByText(/hamburger|vegan meal|average-diet/i).length).toBeGreaterThan(0)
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
