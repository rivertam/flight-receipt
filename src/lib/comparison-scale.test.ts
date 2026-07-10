import { describe, expect, test } from 'vitest'
import { pickDomainRows } from './comparison-scale'

describe('pickDomainRows', () => {
  test('burger-scale food row uses meals or burgers not a year of eating', () => {
    const rows = pickDomainRows(3.7)
    const food = rows.find((r) => r.domain === 'food')!
    expect(food.barFillKg).toBeGreaterThan(3.7 * 0.25)
    expect(food.barFillKg).toBeLessThan(3.7 * 3.5)
    expect(food.label.toLowerCase()).not.toMatch(/year of average-diet/)
  })

  test('flight-scale transport row stays near the scale', () => {
    const rows = pickDomainRows(2500)
    const transport = rows.find((r) => r.domain === 'transport')!
    expect(transport.barFillKg / 2500).toBeGreaterThan(0.2)
    expect(transport.barFillKg / 2500).toBeLessThan(4)
  })

  test('hub default scale returns one row per domain', () => {
    const rows = pickDomainRows(3.7)
    expect(rows.map((r) => r.domain).sort()).toEqual(['food', 'habits', 'home', 'transport'].sort())
  })
})
