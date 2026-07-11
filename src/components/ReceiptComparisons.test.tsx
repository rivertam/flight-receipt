/** @vitest-environment happy-dom */
import { afterEach, describe, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { ReceiptComparisons } from './ReceiptComparisons'

afterEach(cleanup)

describe('ReceiptComparisons', () => {
  test('renders domain comparison rows after a coupon heading', () => {
    render(
      <ReceiptComparisons
        scaleKg={3700}
        leafHref="/are/planes/?from=JFK&to=LHR"
        excludeUnitIds={[]}
      />,
    )
    expect(screen.getByText(/save these comparisons/i)).toBeDefined()
    const link = screen.getByRole('link', { name: /interactive scale/i })
    expect(link.getAttribute('href')).toBe('/are/planes/?from=JFK&to=LHR')
    expect(document.querySelectorAll('.receipt-coupon .receipt-row').length).toBeGreaterThanOrEqual(4)
  })

  test('excludeUnitIds drops self-comparisons from the coupon rows', () => {
    render(
      <ReceiptComparisons
        scaleKg={14.4}
        leafHref="/is/meat/?n=4"
        excludeUnitIds={['burgers', 'avg-meals']}
      />,
    )
    const labels = Array.from(document.querySelectorAll('.receipt-coupon .receipt-row .r-label')).map(
      (el) => el.textContent?.toLowerCase() ?? '',
    )
    expect(labels.some((l) => l.includes('hamburger'))).toBe(false)
    expect(labels.some((l) => l.includes('average-diet'))).toBe(false)
  })

  test('frequency coupon rows use per-day labels', () => {
    render(
      <ReceiptComparisons
        scaleKg={14.4}
        leafHref="/is/meat/"
        mode="rate"
        periodDays={7}
        excludeUnitIds={['burgers', 'avg-meals']}
      />,
    )
    const labels = screen.getAllByText(/a day/i)
    expect(labels.length).toBeGreaterThan(0)
  })
})
