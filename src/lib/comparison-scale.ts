/**
 * Scale-aware comparison rows: given scaleKg (full bar width in kg CO2e),
 * each domain picks a unit/count so the bar fill is readable (~0.25x-3x scale).
 */

import { ACTIVITIES } from './reference-data'
import { roundCount } from './format'

export interface DomainUnit {
  id: string
  /** kg CO2e per one unit */
  kgPerUnit: number
  /** e.g. "vegan meals" */
  unitLabel: string
  /** row title when count is applied */
  labelFor: (count: number) => string
  sourceIds: string[]
  detail?: string
}

export interface DomainRow {
  id: string
  domain: string
  label: string
  detail: string
  barFillKg: number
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
  detail?: string,
): DomainUnit {
  const a = ACTIVITIES.find((x) => x.id === id)!
  return {
    id: a.id,
    kgPerUnit: a.kgPerUnit,
    unitLabel: a.unitLabel,
    labelFor,
    sourceIds: a.sourceIds,
    detail: detail ?? a.basis,
  }
}

/** ≈1 week / ≈3 weeks — keep the ≈, pluralize the unit noun. */
function approxUnits(n: number, singular: string, plural = `${singular}s`): string {
  return n === 1 ? `≈1 ${singular}` : `≈${n} ${plural}`
}

/** Stepped transport units: miles -> weeks of driving -> months -> year. */
function transportUnits(): DomainUnit[] {
  const gas = ACTIVITIES.find((a) => a.id === 'gas-car')!
  const mi = gas.kgPerUnit
  return [
    {
      id: 'gas-miles',
      kgPerUnit: mi,
      unitLabel: 'miles in a gas car',
      labelFor: (n) => `Driving ${approxUnits(n, 'gas-car mile')}`,
      sourceIds: gas.sourceIds,
      detail: gas.basis,
    },
    {
      id: 'gas-weeks',
      kgPerUnit: mi * 32 * 7, // ~32 mi/day
      unitLabel: 'weeks of average gas driving',
      labelFor: (n) => `${approxUnits(n, 'week')} of average gas driving`,
      sourceIds: gas.sourceIds,
      detail: '≈32 miles/day at EPA ≈400 g/mi',
    },
    {
      id: 'gas-months',
      kgPerUnit: mi * 11500 / 12,
      unitLabel: 'months of average gas driving',
      labelFor: (n) => `${approxUnits(n, 'month')} of average gas driving`,
      sourceIds: gas.sourceIds,
      detail: gas.typicalLabel,
    },
    {
      id: 'gas-year',
      kgPerUnit: mi * 11500,
      unitLabel: 'years of average gas driving',
      labelFor: (n) => (n === 1 ? 'A year of average gas driving' : `≈${n} years of average gas driving`),
      sourceIds: gas.sourceIds,
      detail: gas.typicalLabel,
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
      sourceIds: ['meat'],
      detail: '≈3.6 kg CO2e each, US-typical beef intensity',
    },
    {
      id: 'vegan-meals',
      kgPerUnit: vegan.kgPerUnit,
      unitLabel: 'vegan meals',
      labelFor: (n) => `${approxUnits(n, 'vegan meal')}`,
      sourceIds: vegan.sourceIds,
      detail: vegan.basis,
    },
    {
      id: 'avg-meals',
      kgPerUnit: avg.kgPerUnit,
      unitLabel: 'average-diet meals',
      labelFor: (n) => `${approxUnits(n, 'average-diet meal')}`,
      sourceIds: avg.sourceIds,
      detail: avg.basis,
    },
    {
      id: 'vegan-weeks',
      kgPerUnit: vegan.kgPerUnit * 21, // 3 meals/day
      unitLabel: 'weeks of vegan eating',
      labelFor: (n) => `${approxUnits(n, 'week')} of vegan meals`,
      sourceIds: vegan.sourceIds,
      detail: vegan.basis,
    },
    {
      id: 'avg-months',
      kgPerUnit: (avg.kgPerUnit * 1095) / 12,
      unitLabel: 'months of average diet',
      labelFor: (n) => `${approxUnits(n, 'month')} of average-diet meals`,
      sourceIds: avg.sourceIds,
      detail: avg.typicalLabel,
    },
    {
      id: 'avg-year',
      kgPerUnit: avg.kgPerUnit * 1095,
      unitLabel: 'years of average diet',
      labelFor: (n) => (n === 1 ? 'A year of average-diet meals' : `≈${n} years of average-diet meals`),
      sourceIds: avg.sourceIds,
      detail: avg.typicalLabel,
    },
  ]
}

function habitUnits(): DomainUnit[] {
  return [
    activityUnit('chatgpt', (n) => `${approxUnits(n, 'ChatGPT query', 'ChatGPT queries')}`),
    activityUnit('straw', (n) => `${approxUnits(n, 'plastic straw')}`),
    activityUnit('soda', (n) => `${approxUnits(n, 'can of Diet Coke', 'cans of Diet Coke')}`),
    activityUnit('bottle', (n) => `${approxUnits(n, 'plastic water bottle')}`),
    {
      id: 'soda-year',
      kgPerUnit: 0.15 * 365,
      unitLabel: 'years of a can-a-day habit',
      labelFor: (n) => (n === 1 ? 'A year of Diet Coke a day' : `≈${n} years of Diet Coke a day`),
      sourceIds: ['soda'],
    },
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
      sourceIds: ac.sourceIds,
      detail: ac.basis,
    },
    {
      id: 'ac-summer',
      kgPerUnit: ac.kgPerUnit * 800,
      unitLabel: 'hot summers of A/C',
      labelFor: (n) => (n === 1 ? 'A hot summer of central A/C' : `≈${n} hot summers of A/C`),
      sourceIds: ac.sourceIds,
      detail: ac.typicalLabel,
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

export interface PickDomainRowsOptions {
  /** Unit ids to skip (e.g. hide burgers when the subject is already hamburgers). */
  excludeUnitIds?: readonly string[]
}

export function pickDomainRows(scaleKg: number, options: PickDomainRowsOptions = {}): DomainRow[] {
  const excluded = new Set(options.excludeUnitIds ?? [])
  const rows: DomainRow[] = []

  for (const domain of DOMAINS) {
    const units = domain.units.filter((u) => !excluded.has(u.id))
    if (units.length === 0) continue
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
