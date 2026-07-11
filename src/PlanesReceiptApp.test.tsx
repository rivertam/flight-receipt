// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import PlanesReceiptApp from './PlanesReceiptApp'
import { SourcesProvider } from './components/SourcesProvider'

beforeEach(() => {
  window.history.replaceState(null, '', '/')
})
afterEach(cleanup)

function renderApp() {
  return render(
    <SourcesProvider>
      <PlanesReceiptApp />
    </SourcesProvider>,
  )
}

describe('PlanesReceiptApp', () => {
  test('renders the receipt directly from URL params, no form', () => {
    window.history.replaceState(null, '', '/?from=JFK&to=CDG')
    renderApp()

    expect(screen.getByText('Flight Receipt')).toBeDefined()
    expect(screen.getAllByText('2.5 t').length).toBeGreaterThan(0)
    expect(screen.queryByRole('combobox')).toBeNull()
  })

  test('shows an empty state with a link back to the leaf when from/to are missing', () => {
    window.history.replaceState(null, '', '/')
    renderApp()

    expect(screen.getByText('Missing flight details')).toBeDefined()
    const link = screen.getByRole('link', { name: /how bad is a flight/i }) as HTMLAnchorElement
    expect(link.getAttribute('href')).toBe('/are/planes/')
    expect(screen.queryByText('Flight Receipt')).toBeNull()
  })
})
