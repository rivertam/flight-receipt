/** Canonical public origin and leaf paths for share URLs / meta. */

export const CANONICAL_ORIGIN = 'https://howbad.org'

export const HUB_PATH = '/'
export const PLANES_PATH = '/are/planes/'
export const MEAT_PATH = '/is/meat/'
export const PLANES_RECEIPT_PATH = '/are/planes/receipt/'
export const MEAT_RECEIPT_PATH = '/is/meat/receipt/'

/** Default chart scale on the hub: 2030 Paris-aligned personal year (kg CO2e). */
export const HUB_DEFAULT_SCALE_KG = 2500

function withQuery(path: string, query: URLSearchParams | string): string {
  const qs = (typeof query === 'string' ? query : query.toString()).replace(/^\?/, '')
  return qs ? `${CANONICAL_ORIGIN}${path}?${qs}` : `${CANONICAL_ORIGIN}${path}`
}

export function planesShareUrl(query: URLSearchParams | string): string {
  return withQuery(PLANES_PATH, query)
}

export function meatShareUrl(query: URLSearchParams | string): string {
  return withQuery(MEAT_PATH, query)
}

export function planesReceiptUrl(query: URLSearchParams | string): string {
  return withQuery(PLANES_RECEIPT_PATH, query)
}

export function meatReceiptUrl(query: URLSearchParams | string): string {
  return withQuery(MEAT_RECEIPT_PATH, query)
}
