const number = new Intl.NumberFormat('en-US')
const oneDecimal = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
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

export function formatLitres(l: number): string {
  return `${number.format(Math.round(l))} L`
}

export function formatIce(m2: number): string {
  return `${oneDecimal.format(m2)} m²`
}

export function formatYears(years: number): string {
  return `${oneDecimal.format(years)} yr`
}

function roundToSig(n: number, sig: number): number {
  const magnitude = 10 ** (Math.floor(Math.log10(n)) - (sig - 1))
  return Math.round(n / magnitude) * magnitude
}

/**
 * Round to the friendliest number that stays honest: one significant figure
 * when that's within ~12% of the true value ("8,000", not "7,600"), otherwise
 * two significant figures.
 */
export function roundCount(n: number): number {
  if (n < 10) return Math.max(1, Math.round(n))
  const coarse = roundToSig(n, 1)
  if (Math.abs(coarse - n) / n <= 0.12) return coarse
  return roundToSig(n, 2)
}

export function formatCount(n: number): string {
  return number.format(roundCount(n))
}

/** Like roundCount but allows values below 1 (e.g. 0.6 miles/day). */
export function roundRateCount(n: number): number {
  if (!(n > 0)) return 0
  if (n < 1) {
    const rounded = Math.round(n * 10) / 10
    return rounded > 0 ? rounded : Math.round(n * 100) / 100
  }
  if (n < 10) return Math.round(n * 10) / 10
  return roundCount(n)
}

export function formatWhole(n: number): string {
  return number.format(Math.round(n))
}

export function formatYearsSpan(years: number): string {
  if (years >= 100) return '100+'
  if (years >= 10) return String(Math.round(years))
  return years.toFixed(1)
}

/** Shared by ComparisonScale bars and the receipt coupon so values don't drift. */
export function formatBarValue(kg: number): string {
  if (kg < 100) {
    if (kg < 10) return `${kg < 1 ? kg.toFixed(2) : kg.toFixed(1)} kg`
    return `${Math.round(kg)} kg`
  }
  return formatTonnesSmart(kg / 1000)
}
