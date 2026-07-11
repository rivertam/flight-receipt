// @vitest-environment happy-dom
import { afterEach, describe, expect, test } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { HubApp } from './HubApp'
import { SourcesProvider } from './components/SourcesProvider'

afterEach(cleanup)

describe('HubApp', () => {
  test('hub uses Paris year scale not hamburger', () => {
    render(
      <SourcesProvider>
        <HubApp />
      </SourcesProvider>,
    )
    expect(screen.queryByText(/scale of one hamburger/i)).toBeNull()
    expect(screen.getByText(/2030 climate year/i)).toBeTruthy()
    expect(document.querySelectorAll('.bar-seg.subject-slice').length).toBe(6)
    expect(screen.getByRole('button', { name: /drive less/i })).toBeTruthy()
  })
})
