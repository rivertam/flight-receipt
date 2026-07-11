// @vitest-environment happy-dom
import { afterEach, describe, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MeatApp } from './MeatApp'
import { SourcesProvider } from './components/SourcesProvider'

afterEach(cleanup)

function renderMeatApp() {
  return render(
    <SourcesProvider>
      <MeatApp />
    </SourcesProvider>,
  )
}

describe('MeatApp', () => {
  test('reveals the comparison scale and receipt CTAs for a default hamburger order', () => {
    window.history.replaceState(null, '', '/?type=hamburgers&n=1&bun=0')
    renderMeatApp()

    expect(screen.getByText('This order vs. everything else')).toBeDefined()
    expect(screen.getByText('This order')).toBeDefined()

    const openReceipt = screen.getByRole('link', { name: /open receipt/i }) as HTMLAnchorElement
    expect(openReceipt.getAttribute('href')).toBe(
      '/is/meat/receipt/?type=hamburgers&bun=0',
    )
    expect(openReceipt.getAttribute('target')).toBe('_blank')
    expect(openReceipt.getAttribute('rel')).toBe('noreferrer')

    expect(screen.getByRole('button', { name: /download image/i })).toBeDefined()
  })

  test('hides the on-page meat receipt, but keeps a copy off-screen for image download', () => {
    window.history.replaceState(null, '', '/?type=hamburgers&n=1&bun=0')
    const { container } = renderMeatApp()

    const receiptTitle = screen.getByText('Meat Receipt')
    expect(receiptTitle.closest('.visually-hidden')).not.toBeNull()
    expect(container.querySelectorAll('.receipt-title').length).toBe(1)
  })

  test('food dropdown lists beef and veggie patties', () => {
    window.history.replaceState(null, '', '/')
    renderMeatApp()
    const select = screen.getByRole('combobox', { name: 'Food' }) as HTMLSelectElement
    expect(select.options).toHaveLength(2)
    expect(Array.from(select.options).map((o) => o.text)).toEqual([
      'beef patties',
      'veggie patties',
    ])
  })

  test('hides comparison scale until See how it compares is pressed without a query', () => {
    window.history.replaceState(null, '', '/')
    renderMeatApp()

    expect(screen.queryByText('This order vs. everything else')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'See how it compares' }))
    expect(screen.getByText('This order vs. everything else')).toBeDefined()
    expect(screen.queryByRole('button', { name: 'See how it compares' })).toBeNull()
  })

  test('comparison chart does not restate beef hamburgers or average meals as food rows', () => {
    window.history.replaceState(null, '', '/?type=hamburgers&n=4')
    renderMeatApp()

    expect(screen.getByText('This order vs. everything else')).toBeDefined()
    expect(screen.queryByText(/quarter-pound hamburgers/)).toBeNull()
    expect(screen.queryByText(/average-diet meals/)).toBeNull()
  })

  test('comparison scale shows ice callout for a daily beef habit, not a single burger', () => {
    window.history.replaceState(null, '', '/?type=hamburgers&n=1&per=day&bun=0')
    renderMeatApp()

    expect(screen.getByLabelText('Arctic sea ice')).toBeDefined()
    expect(screen.getByText(/Arctic sea ice melted:/)).toBeDefined()
    expect(screen.getAllByText('2.0 m²').length).toBeGreaterThan(0)

    window.history.replaceState(null, '', '/?type=hamburgers&n=1&bun=0')
    cleanup()
    renderMeatApp()

    expect(screen.queryByLabelText('Arctic sea ice')).toBeNull()
  })

  test('frequency habit shows per-day comparison labels and period chip', () => {
    window.history.replaceState(null, '', '/?type=hamburgers&n=4&per=week&bun=0')
    renderMeatApp()

    expect(screen.getByRole('group', { name: /comparison period/i })).toBeDefined()
    expect(screen.getByRole('button', { name: /^week$/i }).getAttribute('aria-pressed')).toBe('true')
    expect(screen.getByText(/miles a day/i)).toBeDefined()
    expect(screen.queryByText(/months of average gas driving/i)).toBeNull()
    expect(screen.getByText(/this habit vs/i)).toBeDefined()
  })

  test('period chip day rescales subject kg but keeps per-day labels', () => {
    window.history.replaceState(null, '', '/?type=hamburgers&n=4&per=week&bun=0')
    renderMeatApp()

    const weekLabel = screen.getByText(/miles a day/i).textContent
    fireEvent.click(screen.getByRole('button', { name: /^day$/i }))
    expect(screen.getByText(/miles a day/i).textContent).toBe(weekLabel)
  })
})
