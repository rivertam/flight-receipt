// @vitest-environment happy-dom
import { afterEach, beforeEach, describe, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MeatReceiptApp } from './MeatReceiptApp'
import { SourcesProvider } from './components/SourcesProvider'

beforeEach(() => {
  window.history.replaceState(null, '', '/')
})
afterEach(cleanup)

function renderApp() {
  return render(
    <SourcesProvider>
      <MeatReceiptApp />
    </SourcesProvider>,
  )
}

describe('MeatReceiptApp', () => {
  test('renders the receipt directly from URL params, no form', () => {
    window.history.replaceState(null, '', '/?type=hamburgers&n=1&bun=0')
    renderApp()

    expect(screen.getByText('Meat Receipt')).toBeDefined()
    expect(screen.getByText(/Enteric methane/)).toBeDefined()
    expect(screen.queryByRole('combobox')).toBeNull()
  })

  test('shows an empty state with a link back to the leaf when params are missing', () => {
    window.history.replaceState(null, '', '/')
    renderApp()

    expect(screen.getByText('Missing order details')).toBeDefined()
    const link = screen.getByRole('link', { name: /how bad is a burger/i }) as HTMLAnchorElement
    expect(link.getAttribute('href')).toBe('/is/meat/')
    expect(screen.queryByText('Meat Receipt')).toBeNull()
  })
})
