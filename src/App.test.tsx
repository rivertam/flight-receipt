// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import App from './App'
import { SourcesProvider } from './components/SourcesProvider'

beforeEach(() => {
  window.history.replaceState(null, '', '/')
})
afterEach(cleanup)

function renderApp() {
  return render(
    <SourcesProvider>
      <App />
    </SourcesProvider>,
  )
}

describe('App', () => {
  test('reveals FlightScale cuts and receipt CTAs for a flight from the URL', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG')
    renderApp()

    expect(screen.getByText('The flight vs. everything else')).toBeDefined()
    expect(screen.getByText('This flight')).toBeDefined()
    expect(screen.getByRole('tab', { name: 'Cuts' }).getAttribute('aria-selected')).toBe('true')
    expect(document.querySelector('.cut-chips')).not.toBeNull()
    expect(screen.getAllByText(/Travel allowance used/).length).toBeGreaterThan(0)

    const openReceipt = screen.getByRole('link', { name: /open receipt/i }) as HTMLAnchorElement
    expect(openReceipt.getAttribute('href')).toBe('/are/planes/receipt/?from=JFK&to=CDG')
    expect(openReceipt.getAttribute('target')).toBe('_blank')
    expect(openReceipt.getAttribute('rel')).toBe('noreferrer')
    expect(openReceipt.getAttribute('href')).not.toContain('view=')

    expect(screen.getByRole('button', { name: /download image/i })).toBeDefined()
  })

  test('does not show the on-page printer receipt after reveal, but keeps a hidden copy for image download', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG')
    renderApp()

    expect(screen.queryByRole('region', { name: /flight climate receipt/i })).toBeNull()
    expect(
      screen.getByRole('region', { name: /flight climate receipt/i, hidden: true }),
    ).toBeDefined()
  })

  test('same-airport route still reveals Cuts chrome with a zero-tonne flight row', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=JFK')
    renderApp()

    expect(screen.getByText('This flight')).toBeDefined()
    expect(document.querySelector('.cut-chips')).not.toBeNull()
    expect(screen.queryByText(/spends/)).toBeNull()

    const openReceipt = screen.getByRole('link', { name: /open receipt/i }) as HTMLAnchorElement
    expect(openReceipt.getAttribute('href')).toBe('/are/planes/receipt/?from=JFK&to=JFK')
  })

  test('Compare tab shows the adaptive scale and writes view=compare into the URL', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG')
    renderApp()

    fireEvent.click(screen.getByRole('tab', { name: 'Compare' }))

    expect(screen.getByRole('tab', { name: 'Compare' }).getAttribute('aria-selected')).toBe('true')
    expect(window.location.search).toContain('view=compare')
    expect(screen.getByText(/make up for it|units that fit this scale/i)).toBeDefined()
    expect(screen.getAllByText(/Driving|tank of gas|NYC|mile/i).length).toBeGreaterThan(0)
    expect(screen.queryByText(/months of average gas driving/)).toBeNull()
    expect(screen.getAllByText(/hamburger|vegan meal|average-diet/i).length).toBeGreaterThan(0)
    expect(screen.getByRole('button', { name: /drive less/i })).toBeDefined()
    expect(document.querySelector('.cut-chips')).toBeNull()

    const openReceipt = screen.getByRole('link', { name: /open receipt/i }) as HTMLAnchorElement
    expect(openReceipt.getAttribute('href')).toBe('/are/planes/receipt/?from=JFK&to=CDG')
  })

  test('view=compare in the URL opens the Compare tab on load', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG&view=compare')
    renderApp()

    expect(screen.getByRole('tab', { name: 'Compare' }).getAttribute('aria-selected')).toBe('true')
    expect(screen.getByRole('button', { name: /drive less/i })).toBeDefined()
    expect(document.querySelector('.cut-chips')).toBeNull()
  })

  test('every citation superscript points at a numbered source card', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG')
    const { container } = renderApp()

    const cites = Array.from(container.querySelectorAll('sup.cite a'))
    expect(cites.length).toBeGreaterThan(10)

    // opening any cite mounts the drawer with every source card
    fireEvent.click(cites[0])
    expect(screen.getByRole('dialog', { name: /sources/i })).toBeDefined()

    for (const cite of cites) {
      const href = cite.getAttribute('href')!
      expect(href.startsWith('#src-')).toBe(true)
      const card = container.querySelector(`[id="${href.slice(1)}"]`)!
      expect(card).not.toBeNull()
      expect(card.querySelector('.src-num')!.textContent).toBe(cite.textContent)
    }
  })

  test('clicking a citation opens the sources drawer to its card', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG')
    renderApp()

    expect(screen.queryByRole('dialog', { name: /sources/i })).toBeNull()
    const [firstCite] = screen.getAllByRole('link', { name: /^source \d+:/i })
    fireEvent.click(firstCite)

    const dialog = screen.getByRole('dialog', { name: /sources/i })
    expect(dialog).toBeDefined()
    expect(document.getElementById('src-myclimate')).toBeTruthy()
  })

  test('a #src- hash in the URL opens the drawer on load, and surviving app effects do not strip it', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG#src-myclimate')
    renderApp()

    const dialog = screen.getByRole('dialog', { name: /sources/i })
    expect(dialog).toBeDefined()
    const card = document.getElementById('src-myclimate')
    expect(card).toBeTruthy()
    expect(card!.classList.contains('focused')).toBe(true)
    expect(window.location.hash).toBe('#src-myclimate')
  })

  test('without a route in the URL, hides the comparison scale until See how it compares is pressed', () => {
    window.history.replaceState(null, '', '/')
    renderApp()

    const revealBtn = screen.getByRole('button', {
      name: 'See how it compares',
    }) as HTMLButtonElement
    expect(revealBtn.disabled).toBe(true)

    const [fromInput, toInput] = screen.getAllByRole('combobox')
    fireEvent.change(fromInput, { target: { value: 'JFK' } })
    fireEvent.keyDown(fromInput, { key: 'ArrowDown' })
    fireEvent.keyDown(fromInput, { key: 'Enter' })
    fireEvent.change(toInput, { target: { value: 'CDG' } })
    fireEvent.keyDown(toInput, { key: 'ArrowDown' })
    fireEvent.keyDown(toInput, { key: 'Enter' })

    expect(revealBtn.disabled).toBe(false)
    fireEvent.click(revealBtn)

    expect(screen.getByText('The flight vs. everything else')).toBeDefined()
    expect(document.querySelector('.cut-chips')).not.toBeNull()
    expect(screen.queryByRole('button', { name: 'See how it compares' })).toBeNull()
  })

  test('defaults to economy when the URL has no cabin', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG')
    renderApp()
    const economy = screen.getByRole('radio', { name: 'Economy' }) as HTMLInputElement
    expect(economy.checked).toBe(true)
  })
})
