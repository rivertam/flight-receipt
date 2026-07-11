import { describe, expect, test } from 'vitest'
import {
  ICE_OMIT_BELOW_M2,
  burgerImpact,
  habitPeriodKg,
  parseMeatParams,
  MEAT_SIZES,
} from './meat'

describe('burgerImpact', () => {
  test('default quarter-pound beef patty is ~3.7 kg before bun', () => {
    const i = burgerImpact({
      n: 1,
      sizeG: 113,
      patty: 'beef',
      cheese: false,
      bacon: false,
      bun: false,
    })
    expect(i.kgCO2e).toBeCloseTo(3.7, 1)
    expect(i.lines.find((l) => l.id === 'methane')!.kg).toBeGreaterThan(
      i.lines.find((l) => l.id === 'feed')!.kg,
    )
  })

  test('sea ice omitted below threshold for single burger', () => {
    const i = burgerImpact({
      n: 1,
      sizeG: MEAT_SIZES.quarter.grams,
      patty: 'beef',
      cheese: false,
      bacon: false,
      bun: false,
    })
    expect(i.iceM2).toBeLessThan(ICE_OMIT_BELOW_M2)
    expect(i.showIce).toBe(false)
  })

  test('daily habit can clear the ice threshold', () => {
    const i = burgerImpact({
      n: 1,
      sizeG: 113,
      patty: 'beef',
      cheese: false,
      bacon: false,
      bun: false,
      per: 'day',
    })
    expect(i.showIce).toBe(true)
    expect(i.kgCO2e).toBeCloseTo((113 / 1000) * 32.7 * 365, 1)
  })

  test('plant patty is far smaller than beef', () => {
    const beef = burgerImpact({
      n: 1,
      sizeG: 113,
      patty: 'beef',
      cheese: false,
      bacon: false,
      bun: false,
    })
    const plant = burgerImpact({
      n: 1,
      sizeG: 113,
      patty: 'plant',
      cheese: false,
      bacon: false,
      bun: false,
    })
    expect(plant.kgCO2e).toBeCloseTo(0.4, 1)
    expect(plant.kgCO2e * 5).toBeLessThan(beef.kgCO2e)
  })
})

describe('parseMeatParams', () => {
  test('reads n and per', () => {
    const p = parseMeatParams(new URLSearchParams('type=hamburgers&n=2&per=week'))
    expect(p).toEqual(
      expect.objectContaining({ n: 2, per: 'week', type: 'hamburgers', size: 'quarter' }),
    )
  })

  test('defaults to one occasion quarter beef', () => {
    const p = parseMeatParams(new URLSearchParams())
    expect(p).toEqual(
      expect.objectContaining({
        n: 1,
        per: null,
        size: 'quarter',
        food: 'beef-patty',
        patty: 'beef',
        cheese: false,
        bacon: false,
        bun: true,
      }),
    )
  })

  test('food=veggie-patty sets plant patty', () => {
    const p = parseMeatParams(new URLSearchParams('food=veggie-patty'))
    expect(p.food).toBe('veggie-patty')
    expect(p.patty).toBe('plant')
  })
})

describe('habitPeriodKg', () => {
  test('week habit + week chip equals one occasion', () => {
    expect(habitPeriodKg(14.4, 'week', 'week')).toBeCloseTo(14.4, 5)
  })

  test('week habit + day chip is occasion / 7', () => {
    expect(habitPeriodKg(14.4, 'week', 'day')).toBeCloseTo(14.4 / 7, 5)
  })

  test('day habit + month chip is occasion × (365/12)', () => {
    expect(habitPeriodKg(3.7, 'day', 'month')).toBeCloseTo(3.7 * (365 / 12), 5)
  })
})
