import { describe, expect, test } from 'vitest'
import { DOMAIN_COLORS, pickDomainRows } from './comparison-scale'

describe('DOMAIN_COLORS', () => {
  test('each domain has a distinct color token', () => {
    expect(DOMAIN_COLORS.transport).toContain('domain')
    expect(DOMAIN_COLORS.food).not.toBe(DOMAIN_COLORS.transport)
    expect(DOMAIN_COLORS.home).not.toBe(DOMAIN_COLORS.food)
    expect(DOMAIN_COLORS.habits).not.toBe(DOMAIN_COLORS.home)
  })
})

describe('pickDomainRows', () => {
  test('burger-scale food row uses meals or burgers not a year of eating', () => {
    const rows = pickDomainRows(3.7)
    const food = rows.find((r) => r.domain === 'food')!
    expect(food.barFillKg).toBeGreaterThan(3.7 * 0.25)
    expect(food.barFillKg).toBeLessThan(3.7 * 3.5)
    expect(food.label.toLowerCase()).not.toMatch(/year of average-diet/)
  })

  test('paris-year transport prefers tanks or coast drives over absurd mile counts', () => {
    const rows = pickDomainRows(2500)
    const transport = rows.find((r) => r.domain === 'transport')!
    expect(transport.id).toMatch(/gas-tanks|coast-drives|gas-miles/)
    expect(transport.label.toLowerCase()).not.toMatch(/average gas driving/)
    expect(transport.count).toBeLessThan(200)
  })

  test('flight-scale transport still readable', () => {
    const transport = pickDomainRows(2500).find((r) => r.domain === 'transport')!
    expect(transport.barFillKg / 2500).toBeGreaterThan(0.2)
    expect(transport.barFillKg / 2500).toBeLessThan(4)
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

  test('rate mode labels are per day and fill matches period scale', () => {
    const scaleKg = 14.4 // one week of a weekly habit
    const periodDays = 7
    const rows = pickDomainRows(scaleKg, { mode: 'rate', periodDays })
    const transport = rows.find((r) => r.domain === 'transport')!
    expect(transport.label.toLowerCase()).toMatch(/a day/)
    expect(transport.label.toLowerCase()).toMatch(/mile/)
    expect(transport.barFillKg / scaleKg).toBeGreaterThan(0.2)
    expect(transport.barFillKg / scaleKg).toBeLessThan(4)
  })

  test('rate mode per-day labels stable when only periodDays changes with proportional scale', () => {
    const week = pickDomainRows(14.4, { mode: 'rate', periodDays: 7 })
    const day = pickDomainRows(14.4 / 7, { mode: 'rate', periodDays: 1 })
    expect(week.find((r) => r.domain === 'transport')!.label).toBe(
      day.find((r) => r.domain === 'transport')!.label,
    )
  })

  test('rate mode respects excludeUnitIds', () => {
    const rows = pickDomainRows(14.4, {
      mode: 'rate',
      periodDays: 7,
      excludeUnitIds: ['burgers', 'avg-meals'],
    })
    const food = rows.find((r) => r.domain === 'food')!
    expect(food.id).not.toMatch(/burgers|avg-meals/)
    expect(food.label.toLowerCase()).toMatch(/a day/)
  })
})
