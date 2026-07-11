import { describe, expect, test } from 'vitest'
import {
  PLANES_RECEIPT_PATH,
  MEAT_RECEIPT_PATH,
  planesReceiptUrl,
  meatReceiptUrl,
  planesShareUrl,
} from './site'

describe('receipt URLs', () => {
  test('planes receipt path is under the leaf', () => {
    expect(PLANES_RECEIPT_PATH).toBe('/are/planes/receipt/')
    expect(planesReceiptUrl('from=JFK&to=LHR')).toBe(
      'https://howbad.org/are/planes/receipt/?from=JFK&to=LHR',
    )
  })

  test('meat receipt path preserves query', () => {
    expect(MEAT_RECEIPT_PATH).toBe('/is/meat/receipt/')
    expect(meatReceiptUrl(new URLSearchParams('type=hamburgers&n=2'))).toBe(
      'https://howbad.org/is/meat/receipt/?type=hamburgers&n=2',
    )
  })

  test('leaf share URL is unchanged (not the receipt path)', () => {
    expect(planesShareUrl('from=JFK&to=LHR')).toBe(
      'https://howbad.org/are/planes/?from=JFK&to=LHR',
    )
  })
})
