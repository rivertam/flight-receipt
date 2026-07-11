/** @vitest-environment happy-dom */
import { afterEach, beforeEach, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { SourcesProvider } from './SourcesProvider'
import { Cite } from './Cite'

beforeEach(() => {
  window.history.replaceState(null, '', '/')
})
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

  const card = document.getElementById('src-myclimate')
  expect(card).toBeTruthy()
  // every card mounts once the drawer is open — only the matching one should be flagged
  expect(card!.classList.contains('focused')).toBe(true)
  const otherCard = document.querySelector('.source-card:not(#src-myclimate)')
  expect(otherCard).toBeTruthy()
  expect(otherCard!.classList.contains('focused')).toBe(false)
})

test('deep-linking straight to a #src- hash opens the drawer on mount', () => {
  window.history.replaceState(null, '', '/#src-myclimate')
  render(
    <SourcesProvider>
      <p>
        Hello <Cite id="myclimate" />
      </p>
    </SourcesProvider>,
  )

  expect(screen.getByRole('dialog', { name: /sources/i })).toBeDefined()
  expect(document.getElementById('src-myclimate')?.classList.contains('focused')).toBe(true)
})

test('Tab cycles focus within the open drawer', () => {
  render(
    <SourcesProvider>
      <p>
        Hello <Cite id="myclimate" />
      </p>
    </SourcesProvider>,
  )

  fireEvent.click(screen.getByRole('link', { name: /source/i }))
  const dialog = screen.getByRole('dialog', { name: /sources/i })
  const focusable = Array.from(
    dialog.querySelectorAll<HTMLElement>('a[href], button:not([disabled])'),
  )
  expect(focusable.length).toBeGreaterThan(1)
  const [first] = focusable
  const last = focusable[focusable.length - 1]

  // close button is focused on open; Shift+Tab from it should wrap to the last focusable
  expect(document.activeElement).toBe(first)
  fireEvent.keyDown(document, { key: 'Tab', shiftKey: true })
  expect(document.activeElement).toBe(last)

  fireEvent.keyDown(document, { key: 'Tab' })
  expect(document.activeElement).toBe(first)
})
