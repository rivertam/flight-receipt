// @vitest-environment happy-dom
import { afterEach, describe, expect, test } from 'vitest'
import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { MeatApp } from './MeatApp'

afterEach(cleanup)

describe('MeatApp', () => {
  test('prints a default hamburger receipt from the URL', () => {
    window.history.replaceState(null, '', '/?type=hamburgers&n=1&bun=0')
    render(<MeatApp />)

    expect(screen.getByText('Meat Receipt')).toBeDefined()
    expect(screen.getAllByText(/beef patty/).length).toBeGreaterThan(0)
    expect(screen.getByText(/Enteric methane/)).toBeDefined()
    expect(screen.getAllByText(/3\.7 kg|3\.6 kg/).length).toBeGreaterThan(0)
  })

  test('food dropdown lists beef and veggie patties', () => {
    window.history.replaceState(null, '', '/')
    render(<MeatApp />)
    const select = screen.getByRole('combobox', { name: 'Food' }) as HTMLSelectElement
    expect(select.options).toHaveLength(2)
    expect(Array.from(select.options).map((o) => o.text)).toEqual([
      'beef patties',
      'veggie patties',
    ])
  })

  test('hides receipt until Print receipt without query', () => {
    window.history.replaceState(null, '', '/')
    render(<MeatApp />)

    expect(screen.queryByText('Meat Receipt')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Print receipt' }))
    expect(screen.getByText('Meat Receipt')).toBeDefined()
  })

  test('comparison chart does not restate beef hamburgers or average meals as food rows', () => {
    window.history.replaceState(null, '', '/?type=hamburgers&n=4')
    render(<MeatApp />)

    expect(screen.getByText('This order vs. everything else')).toBeDefined()
    expect(screen.queryByText(/quarter-pound hamburgers/)).toBeNull()
    expect(screen.queryByText(/average-diet meals/)).toBeNull()
  })
})
