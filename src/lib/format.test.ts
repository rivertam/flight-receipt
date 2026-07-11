import { describe, expect, test } from 'vitest'
import { formatCount, roundCount, roundRateCount } from './format'

describe('formatCount', () => {
  test('prefers one significant figure when within ~12% of the true value', () => {
    expect(formatCount(7629)).toBe('8,000')
    expect(formatCount(6485)).toBe('6,000')
    expect(formatCount(2042)).toBe('2,000')
    expect(formatCount(2702)).toBe('3,000')
    expect(formatCount(19953846)).toBe('20,000,000')
  })

  test('falls back to two significant figures when one would drift too far', () => {
    expect(formatCount(23582)).toBe('24,000')
    expect(formatCount(1380)).toBe('1,400')
    expect(formatCount(2358)).toBe('2,400')
    expect(formatCount(1729333)).toBe('1,700,000')
  })

  test('small counts round to integers', () => {
    expect(formatCount(3.2)).toBe('3')
    expect(formatCount(0.4)).toBe('1')
  })
})

describe('roundRateCount', () => {
  test('sub-1 values round to one decimal', () => {
    expect(roundRateCount(0.64)).toBe(0.6)
    expect(roundRateCount(0.95)).toBe(1)
  })

  test('very small positive values keep two decimals when one decimal would be zero', () => {
    expect(roundRateCount(0.06)).toBe(0.1)
    expect(roundRateCount(0.04)).toBe(0.04)
  })

  test('values from 1 to 10 keep one decimal', () => {
    expect(roundRateCount(5.67)).toBe(5.7)
    expect(roundRateCount(1.24)).toBe(1.2)
    expect(roundRateCount(9.95)).toBe(10)
  })

  test('values at or above 10 delegate to roundCount', () => {
    expect(roundRateCount(15.6)).toBe(roundCount(15.6))
    expect(roundRateCount(7629)).toBe(roundCount(7629))
  })

  test('zero and negative values return 0', () => {
    expect(roundRateCount(0)).toBe(0)
    expect(roundRateCount(-1)).toBe(0)
    expect(roundRateCount(-0.5)).toBe(0)
  })
})
