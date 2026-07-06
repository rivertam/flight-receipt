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

export function formatTonnesSmart(t: number): string {
  if (t < 0.01) return '<0.01 t'
  if (t < 0.1) return `${t.toFixed(2)} t`
  return formatTonnes(t)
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

export function formatCount(n: number): string {
  if (n < 10) return String(Math.max(1, Math.round(n)))
  const magnitude = 10 ** (Math.floor(Math.log10(n)) - 1)
  return number.format(Math.round(n / magnitude) * magnitude)
}

export function formatYearsSpan(years: number): string {
  if (years >= 100) return '100+'
  if (years >= 10) return String(Math.round(years))
  return years.toFixed(1)
}
