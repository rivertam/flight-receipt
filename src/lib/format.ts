const number = new Intl.NumberFormat('en-US')
const oneDecimal = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
})
const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
})

export function formatKm(km: number): string {
  return `${number.format(Math.round(km))} km`
}

export function formatTonnes(t: number): string {
  return `${oneDecimal.format(t)} t`
}

export function formatIce(m2: number): string {
  return `${oneDecimal.format(m2)} m²`
}

export function formatYears(years: number): string {
  return `${oneDecimal.format(years)} yr`
}

export function formatUsd(usd: number): string {
  return dollars.format(usd)
}
