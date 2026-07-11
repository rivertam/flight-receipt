/**
 * Scale-aware comparison rows: given scaleKg (full bar width in kg CO2e),
 * each domain picks a unit/count so the bar fill is readable (~0.25x-3x scale).
 */

import { ACTIVITIES } from './reference-data'
import { roundCount, roundRateCount } from './format'

export type ComparisonMode = 'absolute' | 'rate'

/** Stable domain fills — keep in sync with --domain-* in index.css and paris slices. */
export const DOMAIN_COLORS: Record<string, string> = {
  transport: 'var(--domain-transport)',
  food: 'var(--domain-food)',
  home: 'var(--domain-home)',
  habits: 'var(--domain-habits)',
}

export interface DomainUnit {
  id: string
  /** kg CO2e per one unit */
  kgPerUnit: number
  /** e.g. "vegan meals" */
  unitLabel: string
  /** row title when count is applied */
  labelFor: (count: number) => string
  /** row title for a per-day rate (mode === 'rate') */
  labelForRate: (countPerDay: number) => string
  sourceIds: string[]
  detail?: string
  /** When false, skip this unit in rate mode. Default true. */
  rateOk?: boolean
}

export interface DomainRow {
  id: string
  domain: string
  label: string
  detail: string
  barFillKg: number
  /**
   * Units picked for the row label. In absolute mode this is the total count
   * (e.g. 40 miles). In rate mode this is the per-day rate (e.g. 5 miles/day).
   */
  count: number
  unitLabel: string
  sourceIds: string[]
}

interface DomainDef {
  id: string
  /** Prefer earlier units when they fit the friendly band. */
  units: DomainUnit[]
}

function activityUnit(
  id: string,
  labelFor: (count: number) => string,
  labelForRate: (countPerDay: number) => string,
  detail?: string,
): DomainUnit {
  const a = ACTIVITIES.find((x) => x.id === id)!
  return {
    id: a.id,
    kgPerUnit: a.kgPerUnit,
    unitLabel: a.unitLabel,
    labelFor,
    labelForRate,
    sourceIds: a.sourceIds,
    detail: detail ?? a.basis,
  }
}

/** ≈1 week / ≈3 weeks — keep the ≈, pluralize the unit noun. */
function approxUnits(n: number, singular: string, plural = `${singular}s`): string {
  return n === 1 ? `≈1 ${singular}` : `≈${n} ${plural}`
}

/** Formats an already-daily count as "≈5 miles" / "≈0.6 miles", pluralizing the noun. */
function formatRateCount(n: number, singular: string, plural = `${singular}s`): string {
  const count = roundRateCount(n)
  const formatted =
    count >= 10 ? String(roundCount(count)) : Number.isInteger(count) ? String(count) : count.toFixed(1)
  const noun = count === 1 ? singular : plural
  return `≈${formatted} ${noun}`
}

/** ≈5 miles a day / ≈0.6 miles a day — always a per-day rate. */
function approxRate(n: number, singular: string, plural = `${singular}s`): string {
  return `${formatRateCount(n, singular, plural)} a day`
}

/** Transport: concrete countable units (no average-period ladders). */
function transportUnits(): DomainUnit[] {
  const gas = ACTIVITIES.find((a) => a.id === 'gas-car')!
  const mi = gas.kgPerUnit
  return [
    {
      id: 'gas-miles',
      kgPerUnit: mi,
      unitLabel: 'miles in a gas car',
      labelFor: (n) => `Driving ${approxUnits(n, 'gas-car mile')}`,
      labelForRate: (n) => `Driving ${approxRate(n, 'mile')}`,
      sourceIds: gas.sourceIds,
      detail: gas.basis,
    },
    {
      id: 'gas-tanks',
      kgPerUnit: 12 * 8.9,
      unitLabel: '12-gallon tanks of gasoline',
      labelFor: (n) => `Burning ${approxUnits(n, 'tank of gas', 'tanks of gas')}`,
      labelForRate: (n) => `Burning ${approxRate(n, 'tank of gas', 'tanks of gas')}`,
      sourceIds: gas.sourceIds,
      detail: 'EPA: ≈8.9 kg CO₂ per gallon; 12-gallon tank',
      rateOk: false,
    },
    {
      id: 'coast-drives',
      kgPerUnit: 2790 * 0.4,
      unitLabel: 'New York → L.A. drives in a gas car',
      labelFor: (n) => `Driving NYC → LA ${approxUnits(n, 'time')}`,
      labelForRate: (n) => `Driving NYC → LA ${approxRate(n, 'time')}`,
      sourceIds: gas.sourceIds,
      detail: '≈2,790 mi × EPA ≈400 g CO₂/mi',
      rateOk: false,
    },
  ]
}

function foodUnits(): DomainUnit[] {
  const burgerKg = 3.6
  const avg = ACTIVITIES.find((a) => a.id === 'diet-average')!
  const vegan = ACTIVITIES.find((a) => a.id === 'diet-vegan')!
  return [
    {
      id: 'burgers',
      kgPerUnit: burgerKg,
      unitLabel: 'quarter-pound hamburgers',
      labelFor: (n) => `${approxUnits(n, 'quarter-pound hamburger')}`,
      labelForRate: (n) => `${approxRate(n, 'quarter-pound hamburger')}`,
      sourceIds: ['meat'],
      detail: '≈3.6 kg CO2e each, US-typical beef intensity',
    },
    {
      id: 'vegan-meals',
      kgPerUnit: vegan.kgPerUnit,
      unitLabel: 'vegan meals',
      labelFor: (n) => `${approxUnits(n, 'vegan meal')}`,
      labelForRate: (n) => `${approxRate(n, 'vegan meal')}`,
      sourceIds: vegan.sourceIds,
      detail: vegan.basis,
    },
    {
      id: 'avg-meals',
      kgPerUnit: avg.kgPerUnit,
      unitLabel: 'average-diet meals',
      labelFor: (n) => `${approxUnits(n, 'average-diet meal')}`,
      labelForRate: (n) => `${approxRate(n, 'average-diet meal')}`,
      sourceIds: avg.sourceIds,
      detail: avg.basis,
    },
  ]
}

function habitUnits(): DomainUnit[] {
  return [
    activityUnit(
      'chatgpt',
      (n) => `${approxUnits(n, 'ChatGPT query', 'ChatGPT queries')}`,
      (n) => `${approxRate(n, 'ChatGPT query', 'ChatGPT queries')}`,
    ),
    activityUnit(
      'straw',
      (n) => `${approxUnits(n, 'plastic straw')}`,
      (n) => `${approxRate(n, 'plastic straw')}`,
    ),
    activityUnit(
      'soda',
      (n) => `${approxUnits(n, 'can of Diet Coke', 'cans of Diet Coke')}`,
      (n) => `${approxRate(n, 'can of Diet Coke', 'cans of Diet Coke')}`,
    ),
    activityUnit(
      'bottle',
      (n) => `${approxUnits(n, 'plastic water bottle')}`,
      (n) => `${approxRate(n, 'plastic water bottle')}`,
    ),
  ]
}

function homeUnits(): DomainUnit[] {
  const ac = ACTIVITIES.find((a) => a.id === 'ac')!
  return [
    {
      id: 'ac-hours',
      kgPerUnit: ac.kgPerUnit,
      unitLabel: 'hours of central A/C',
      labelFor: (n) => `${approxUnits(n, 'hour')} of central A/C`,
      labelForRate: (n) => `${formatRateCount(n, 'hour')} of central A/C a day`,
      sourceIds: ac.sourceIds,
      detail: ac.basis,
    },
    {
      id: 'hot-showers',
      kgPerUnit: 1.7,
      unitLabel: 'hot showers',
      labelFor: (n) => `${approxUnits(n, 'hot shower')}`,
      labelForRate: (n) => `${approxRate(n, 'hot shower')}`,
      sourceIds: ac.sourceIds,
      detail: '≈1.7 kg CO₂e per shower (existing site factor)',
    },
    {
      id: 'ac-800h',
      kgPerUnit: 800 * 1.1,
      unitLabel: 'blocks of ≈800 central A/C hours',
      labelFor: (n) =>
        n === 1 ? '≈800 hours of central A/C' : `${approxUnits(n, 'block of ≈800 A/C hours', 'blocks of ≈800 A/C hours')}`,
      labelForRate: (n) => `${formatRateCount(n, 'hour')} of central A/C a day`,
      sourceIds: ac.sourceIds,
      detail: '≈800 A/C hours × ≈1.1 kg/hour',
      rateOk: false,
    },
  ]
}

const DOMAINS: DomainDef[] = [
  { id: 'transport', units: transportUnits() },
  { id: 'food', units: foodUnits() },
  { id: 'home', units: homeUnits() },
  { id: 'habits', units: habitUnits() },
]

const MIN_RATIO = 0.25
const MAX_RATIO = 3.5
/** Prefer counts in this band when stepping units. */
const MIN_COUNT = 0.5
const MAX_COUNT = 8

function pickUnit(scaleKg: number, units: DomainUnit[]): { unit: DomainUnit; count: number; fillKg: number } {
  if (!(scaleKg > 0)) {
    const unit = units[0]!
    return { unit, count: 1, fillKg: unit.kgPerUnit }
  }

  let best: { unit: DomainUnit; count: number; fillKg: number; score: number } | null = null

  for (const unit of units) {
    if (!(unit.kgPerUnit > 0)) continue
    const raw = scaleKg / unit.kgPerUnit
    const count = Math.max(1, roundCount(raw))
    const fillKg = count * unit.kgPerUnit
    const ratio = fillKg / scaleKg
    const inBand = ratio >= MIN_RATIO && ratio <= MAX_RATIO
    const countOk = raw >= MIN_COUNT && raw <= MAX_COUNT * 1.5
    // Prefer in-band fills; among those, prefer friendlier raw counts.
    const score =
      (inBand ? 0 : 100) +
      (countOk ? 0 : 20) +
      Math.abs(Math.log(ratio)) +
      Math.abs(Math.log(Math.max(raw, 0.01) / 2)) * 0.1

    if (!best || score < best.score) best = { unit, count, fillKg, score }
  }

  return best ?? { unit: units[0]!, count: 1, fillKg: units[0]!.kgPerUnit }
}

/**
 * Mirrors pickUnit but scores against a daily rate: counts below 1/day are
 * allowed (no Math.max(1, ...)) and rounding uses roundRateCount.
 */
function pickRateUnit(
  dailyKg: number,
  units: DomainUnit[],
): { unit: DomainUnit; countPerDay: number; dailyFillKg: number } {
  if (!(dailyKg > 0)) {
    const unit = units[0]!
    return { unit, countPerDay: 0, dailyFillKg: 0 }
  }

  let best: {
    unit: DomainUnit
    countPerDay: number
    dailyFillKg: number
    score: number
  } | null = null

  for (const unit of units) {
    if (!(unit.kgPerUnit > 0)) continue
    const raw = dailyKg / unit.kgPerUnit
    const countPerDay = roundRateCount(raw)
    const dailyFillKg = countPerDay * unit.kgPerUnit
    const ratio = dailyFillKg / dailyKg
    const inBand = ratio >= MIN_RATIO && ratio <= MAX_RATIO
    const countOk = raw >= MIN_COUNT && raw <= MAX_COUNT * 1.5
    const score =
      (inBand ? 0 : 100) +
      (countOk ? 0 : 20) +
      Math.abs(Math.log(ratio)) +
      Math.abs(Math.log(Math.max(raw, 0.01) / 2)) * 0.1

    if (!best || score < best.score) best = { unit, countPerDay, dailyFillKg, score }
  }

  return best ?? { unit: units[0]!, countPerDay: 0, dailyFillKg: 0 }
}

export interface PickDomainRowsOptions {
  /** Unit ids to skip (e.g. hide burgers when the subject is already hamburgers). */
  excludeUnitIds?: readonly string[]
  /** 'absolute' (default) picks a one-off count; 'rate' picks a per-day rate. */
  mode?: ComparisonMode
  /** Days in the bar period; used to convert scaleKg to a daily rate when mode === 'rate'. */
  periodDays?: number
}

export function pickDomainRows(scaleKg: number, options: PickDomainRowsOptions = {}): DomainRow[] {
  const excluded = new Set(options.excludeUnitIds ?? [])
  const mode = options.mode ?? 'absolute'
  const rows: DomainRow[] = []

  for (const domain of DOMAINS) {
    const units = domain.units.filter((u) => !excluded.has(u.id))
    if (units.length === 0) continue

    if (mode === 'rate') {
      const rawPeriodDays = options.periodDays ?? 1
      const periodDays = rawPeriodDays > 0 ? rawPeriodDays : 1
      const dailyKg = scaleKg / periodDays
      const rateUnits = units.filter((u) => u.rateOk !== false)
      if (rateUnits.length === 0) continue
      const { unit, countPerDay, dailyFillKg } = pickRateUnit(dailyKg, rateUnits)
      rows.push({
        id: `${domain.id}:${unit.id}`,
        domain: domain.id,
        label: unit.labelForRate(countPerDay),
        detail: unit.detail ?? unit.unitLabel,
        barFillKg: dailyFillKg * periodDays,
        count: countPerDay,
        unitLabel: unit.unitLabel,
        sourceIds: unit.sourceIds,
      })
      continue
    }

    const { unit, count, fillKg } = pickUnit(scaleKg, units)
    rows.push({
      id: `${domain.id}:${unit.id}`,
      domain: domain.id,
      label: unit.labelFor(count),
      detail: unit.detail ?? unit.unitLabel,
      barFillKg: fillKg,
      count,
      unitLabel: unit.unitLabel,
      sourceIds: unit.sourceIds,
    })
  }

  return rows
}

export type MakeupKind = 'abstain' | 'switch'

export interface MakeupChipDef {
  id: string
  domain: 'transport' | 'food' | 'home' | 'habits'
  label: string
  kind: MakeupKind
  dirtyKgPerUnit: number
  cleanKgPerUnit?: number
  unitLabel: string
  labelFor: (count: number) => string
  labelForRate: (countPerDay: number) => string
  detail: string
  sourceIds: string[]
}

export function listMakeupChips(): MakeupChipDef[] {
  const gas = ACTIVITIES.find((a) => a.id === 'gas-car')!
  const ev = ACTIVITIES.find((a) => a.id === 'ev')!
  const avg = ACTIVITIES.find((a) => a.id === 'diet-average')!
  const vegan = ACTIVITIES.find((a) => a.id === 'diet-vegan')!
  const ac = ACTIVITIES.find((a) => a.id === 'ac')!
  const soda = ACTIVITIES.find((a) => a.id === 'soda')!

  const chips: MakeupChipDef[] = [
    {
      id: 'drive-less',
      domain: 'transport',
      label: 'Drive less',
      kind: 'abstain',
      dirtyKgPerUnit: gas.kgPerUnit,
      unitLabel: 'gas-car miles skipped',
      labelFor: (n) => `Skip driving ${approxUnits(n, 'gas-car mile')}`,
      labelForRate: (n) => `Skip driving ${approxRate(n, 'mile')}`,
      detail: gas.basis,
      sourceIds: gas.sourceIds,
    },
    {
      id: 'go-ev',
      domain: 'transport',
      label: 'Go EV',
      kind: 'switch',
      dirtyKgPerUnit: gas.kgPerUnit,
      cleanKgPerUnit: ev.kgPerUnit,
      unitLabel: 'miles switched to an EV',
      labelFor: (n) => `Switch ${approxUnits(n, 'mile')} to an EV`,
      labelForRate: (n) => `Switch ${approxRate(n, 'mile')} to an EV`,
      detail: `${gas.basis}; EV ${ev.basis}`,
      sourceIds: [...gas.sourceIds, ...ev.sourceIds],
    },
    {
      id: 'eat-plants',
      domain: 'food',
      label: 'Eat plants',
      kind: 'switch',
      dirtyKgPerUnit: avg.kgPerUnit,
      cleanKgPerUnit: vegan.kgPerUnit,
      unitLabel: 'meals swapped to vegan',
      labelFor: (n) => `Swap ${approxUnits(n, 'meal')} to vegan`,
      labelForRate: (n) => `Swap ${approxRate(n, 'meal')} to vegan`,
      detail: 'average-diet meal → vegan meal (Scarborough)',
      sourceIds: avg.sourceIds,
    },
    {
      id: 'sweat-it-out',
      domain: 'home',
      label: 'Sweat it out',
      kind: 'abstain',
      dirtyKgPerUnit: ac.kgPerUnit,
      unitLabel: 'A/C hours skipped',
      labelFor: (n) => `Skip ${approxUnits(n, 'hour')} of central A/C`,
      labelForRate: (n) => `Skip ${formatRateCount(n, 'hour')} of central A/C a day`,
      detail: ac.basis,
      sourceIds: ac.sourceIds,
    },
    {
      id: 'skip-soda',
      domain: 'habits',
      label: 'Skip the soda',
      kind: 'abstain',
      dirtyKgPerUnit: soda.kgPerUnit,
      unitLabel: 'Diet Cokes skipped',
      labelFor: (n) => `Skip ${approxUnits(n, 'can of Diet Coke', 'cans of Diet Coke')}`,
      labelForRate: (n) => `Skip ${approxRate(n, 'can of Diet Coke', 'cans of Diet Coke')}`,
      detail: soda.basis,
      sourceIds: soda.sourceIds,
    },
  ]

  return chips.filter(
    (c) => c.kind === 'abstain' || (c.cleanKgPerUnit != null && c.dirtyKgPerUnit > c.cleanKgPerUnit),
  )
}

export function pickMakeupRow(
  scaleKg: number,
  chip: MakeupChipDef,
  options: { mode?: ComparisonMode; periodDays?: number } = {},
): DomainRow {
  const mode = options.mode ?? 'absolute'
  const delta =
    chip.kind === 'switch' ? chip.dirtyKgPerUnit - (chip.cleanKgPerUnit ?? 0) : chip.dirtyKgPerUnit
  if (!(delta > 0) || !(scaleKg > 0)) {
    return {
      id: `${chip.domain}:makeup:${chip.id}`,
      domain: chip.domain,
      label: chip.labelFor(0),
      detail: chip.detail,
      barFillKg: 0,
      count: 0,
      unitLabel: chip.unitLabel,
      sourceIds: chip.sourceIds,
    }
  }

  if (mode === 'rate') {
    const rawPeriodDays = options.periodDays ?? 1
    const periodDays = rawPeriodDays > 0 ? rawPeriodDays : 1
    const dailyKg = scaleKg / periodDays
    const countPerDay = roundRateCount(dailyKg / delta)
    const dailyFill = countPerDay * delta
    return {
      id: `${chip.domain}:makeup:${chip.id}`,
      domain: chip.domain,
      label: chip.labelForRate(countPerDay),
      detail: chip.detail,
      barFillKg: dailyFill * periodDays,
      count: countPerDay,
      unitLabel: chip.unitLabel,
      sourceIds: chip.sourceIds,
    }
  }

  const count = Math.max(1, roundCount(scaleKg / delta))
  const fillKg = count * delta
  return {
    id: `${chip.domain}:makeup:${chip.id}`,
    domain: chip.domain,
    label: chip.labelFor(count),
    detail: chip.detail,
    barFillKg: fillKg,
    count,
    unitLabel: chip.unitLabel,
    sourceIds: chip.sourceIds,
  }
}
