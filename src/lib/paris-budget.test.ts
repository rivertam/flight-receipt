import { describe, expect, test } from 'vitest'
import { FOOD_BUDGET_TONNES_PER_YEAR } from './meat'
import { PARIS_2030_TOTAL_KG, PARIS_2030_SLICES, parisYearSubject } from './paris-budget'

describe('parisYearSubject', () => {
  test('total is 2.5 t and slices sum to it', () => {
    expect(PARIS_2030_TOTAL_KG).toBe(2500)
    const sum = PARIS_2030_SLICES.reduce((s, x) => s + x.kg, 0)
    expect(sum).toBeCloseTo(2500, 5)
    const subject = parisYearSubject()
    expect(subject.kg).toBe(2500)
    expect(subject.slices?.length).toBe(6)
  })

  test('travel slice is 0.425 t; nutrition matches food budget constant', () => {
    const travel = PARIS_2030_SLICES.find((s) => s.id === 'travel')!
    const food = PARIS_2030_SLICES.find((s) => s.id === 'food')!
    expect(travel.kg).toBeCloseTo(425, 5)
    expect(food.kg).toBeCloseTo(FOOD_BUDGET_TONNES_PER_YEAR * 1000, 5)
    expect(FOOD_BUDGET_TONNES_PER_YEAR).toBeCloseTo(0.725, 5)
  })
})
