// @vitest-environment happy-dom
import { afterEach, describe, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { parisYearSubject } from '../lib/paris-budget'
import { ComparisonScale } from './ComparisonScale'
import { SourcesProvider } from './SourcesProvider'

afterEach(cleanup)

describe('ComparisonScale', () => {
  test('renders stacked subject slices for Paris year', () => {
    const subject = parisYearSubject()
    render(
      <SourcesProvider>
        <ComparisonScale scaleKg={subject.kg} subject={subject} title="Paris year" />
      </SourcesProvider>,
    )
    expect(screen.getByText(/2030 climate year/i)).toBeTruthy()
    expect(document.querySelectorAll('.bar-seg.subject-slice').length).toBe(6)
  })

  test('Drive less chip rewrites transport row; toggle restores', () => {
    render(
      <SourcesProvider>
        <ComparisonScale
          scaleKg={40}
          subject={{ label: 'Test', detail: '', kg: 40 }}
          title="Test"
        />
      </SourcesProvider>,
    )
    const chip = screen.getByRole('button', { name: /drive less/i })
    fireEvent.click(chip)
    expect(screen.getByText(/skip driving/i)).toBeTruthy()
    expect(chip.getAttribute('aria-pressed')).toBe('true')
    fireEvent.click(chip)
    expect(chip.getAttribute('aria-pressed')).toBe('false')
    expect(document.body.textContent?.toLowerCase()).toMatch(/driving|tank|nyc/)
  })
})
