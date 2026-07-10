/** Canonical public origin and leaf paths for share URLs / meta. */

export const CANONICAL_ORIGIN = 'https://howbad.org'

export const HUB_PATH = '/'
export const PLANES_PATH = '/are/planes/'
export const MEAT_PATH = '/is/meat/'

/** Default chart scale on the hub: one US quarter-pound beef patty (kg CO2e). */
export const HUB_DEFAULT_SCALE_KG = 3.7

export function planesShareUrl(query: URLSearchParams | string): string {
  const q = typeof query === 'string' ? query : query.toString()
  const qs = q.replace(/^\?/, '')
  return qs ? `${CANONICAL_ORIGIN}${PLANES_PATH}?${qs}` : `${CANONICAL_ORIGIN}${PLANES_PATH}`
}

export function meatShareUrl(query: URLSearchParams | string): string {
  const q = typeof query === 'string' ? query : query.toString()
  const qs = q.replace(/^\?/, '')
  return qs ? `${CANONICAL_ORIGIN}${MEAT_PATH}?${qs}` : `${CANONICAL_ORIGIN}${MEAT_PATH}`
}
