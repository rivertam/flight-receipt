/** @vitest-environment happy-dom */
import { afterEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { SourcesProvider } from './SourcesProvider'
import { Cite } from './Cite'

afterEach(cleanup)

test('cite opens the sources drawer to the matching card', () => {
  render(
    <SourcesProvider>
      <p>
        Hello <Cite id="myclimate" />
      </p>
    </SourcesProvider>,
  )

  expect(screen.queryByRole('dialog', { name: /sources/i })).toBeNull()
  fireEvent.click(screen.getByRole('link', { name: /source/i }))
  expect(screen.getByRole('dialog', { name: /sources/i })).toBeDefined()
  expect(document.getElementById('src-myclimate')).toBeTruthy()
})
