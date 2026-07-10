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
    expect(screen.getByText(/Enteric methane/)).toBeDefined()
    expect(screen.getAllByText(/3\.7 kg|3\.6 kg/).length).toBeGreaterThan(0)
  })

  test('hides receipt until Print receipt without query', () => {
    window.history.replaceState(null, '', '/')
    render(<MeatApp />)

    expect(screen.queryByText('Meat Receipt')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Print receipt' }))
    expect(screen.getByText('Meat Receipt')).toBeDefined()
  })
})
