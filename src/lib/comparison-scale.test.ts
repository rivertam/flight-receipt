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

  test('absolute mode never uses average-period ladders', () => {
    for (const kg of [3.7, 14.4, 2500, 8000]) {
      const rows = pickDomainRows(kg)
      for (const row of rows) {
        expect(row.label.toLowerCase()).not.toMatch(
          /months of average|weeks of average|year of average|hot summer|diet coke a day/,
        )
        expect(row.id).not.toMatch(
          /gas-weeks|gas-months|gas-year|vegan-weeks|avg-months|avg-year|soda-year|ac-summer/,
        )
      }
    }
  })

  test('flight-scale transport row is gas miles', () => {
    const rows = pickDomainRows(2500)
    const transport = rows.find((r) => r.domain === 'transport')!
    expect(transport.id).toBe('transport:gas-miles')
    expect(transport.label.toLowerCase()).toMatch(/mile/)
    expect(transport.barFillKg / 2500).toBeGreaterThan(0.2)
    expect(transport.barFillKg / 2500).toBeLessThan(4)
  })

  test('hub default scale returns one row per domain', () => {
    const rows = pickDomainRows(3.7)
    expect(rows.map((r) => r.domain).sort()).toEqual(['food', 'habits', 'home', 'transport'].sort())
  })

  test('excluding burgers and meals still yields a food row of vegan meals', () => {
    const rows = pickDomainRows(14.4, { excludeUnitIds: ['burgers', 'avg-meals'] })
    const food = rows.find((r) => r.domain === 'food')!
    expect(food.id).toBe('food:vegan-meals')
    expect(food.label.toLowerCase()).toMatch(/vegan meal/)
  })
})
