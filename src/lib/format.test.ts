import { describe, expect, test } from 'vitest'
import { formatCount } from './format'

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
