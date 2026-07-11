/**
 * Hamburger / meat leaf impact.
 *
 * US quarter-pound beef default follows Heller & Keoleian (2018) / Thoma et al.
 * (~32.7 kg CO2e/kg retail beef, ~3.7 kg per 113 g patty). Farm-stage shares
 * on the patty (cattle ~81%, feed ~16%, packing ~3%) are Heller Table 7.
 * Add-ons use Poore & Nemecek (2018) per-kg factors.
 *
 * Sea ice: Notz & Stroeve is per tonne CO2, not CO2e. Beef is methane-heavy;
 * we apply ice to an estimated CO2 fraction (~50%) and omit the line when the
 * area is below ICE_OMIT_BELOW_M2.
 */

import { ICE_M2_PER_TONNE } from './emissions'

export const ICE_OMIT_BELOW_M2 = 0.5

/** 2030 food-domain indicative budget, tonnes CO2e / person / year. */
export const FOOD_BUDGET_TONNES_PER_YEAR = 0.775

export const BEEF_KG_PER_KG = 32.7
export const PLANT_KG_PER_KG = 0.4 / 0.113 // Beyond-style ~0.4 kg per 113 g
export const CHEESE_KG_PER_KG = 23.88
export const BACON_KG_PER_KG = 12.31
export const BUN_KG_PER_KG = 1.57

export const CHEESE_G = 20
export const BACON_G = 20
export const BUN_G = 55

/** CO2 (not methane) share of beef CO2e for ice — disclosed estimate. */
export const BEEF_CO2_FRACTION = 0.5
export const PLANT_CO2_FRACTION = 0.9

export type MeatPatty = 'beef' | 'plant'
export type MeatPer = 'day' | 'week' | 'month'
export type MeatSizeId = 'small' | 'quarter' | 'third' | 'double'

/** Selectable foods for the [n] × [thing] control. Add more entries later. */
export type FoodItemId = 'beef-patty' | 'veggie-patty'

export interface FoodItem {
  id: FoodItemId
  /** Plural label in the dropdown, e.g. "beef patties". */
  label: string
  /** Singular for receipt copy. */
  labelOne: string
  /** URL type= for aliases (hamburgers). */
  type: string
  patty: MeatPatty
}

export const FOOD_ITEMS: Record<FoodItemId, FoodItem> = {
  'beef-patty': {
    id: 'beef-patty',
    label: 'beef patties',
    labelOne: 'beef patty',
    type: 'hamburgers',
    patty: 'beef',
  },
  'veggie-patty': {
    id: 'veggie-patty',
    label: 'veggie patties',
    labelOne: 'veggie patty',
    type: 'hamburgers',
    patty: 'plant',
  },
}

export const FOOD_ITEM_IDS = Object.keys(FOOD_ITEMS) as FoodItemId[]

export function foodItemFromParams(patty: MeatPatty, foodRaw: string | null): FoodItemId {
  if (foodRaw === 'beef-patty' || foodRaw === 'veggie-patty') return foodRaw
  return patty === 'plant' ? 'veggie-patty' : 'beef-patty'
}

export const MEAT_SIZES: Record<MeatSizeId, { grams: number; label: string }> = {
  small: { grams: 85, label: 'small (85 g)' },
  quarter: { grams: 113, label: 'quarter-pound (113 g)' },
  third: { grams: 151, label: 'third-pound (151 g)' },
  double: { grams: 226, label: 'double (226 g)' },
}

export interface MeatInput {
  n: number
  sizeG: number
  patty: MeatPatty
  cheese: boolean
  bacon: boolean
  bun?: boolean
  per?: MeatPer | null
}

export interface MeatLine {
  id: string
  label: string
  kg: number
}

export interface MeatImpact {
  kgCO2e: number
  /** Per-occasion total before habit multiplier. */
  occasionKg: number
  occasionsPerYear: number
  lines: MeatLine[]
  iceM2: number
  showIce: boolean
  foodBudgetYears: number
  foodBudgetDays: number
}

export interface MeatParams {
  type: string
  food: FoodItemId
  n: number
  per: MeatPer | null
  size: MeatSizeId
  patty: MeatPatty
  cheese: boolean
  bacon: boolean
  bun: boolean
}

const FARM_METHANE_SHARE = 0.81
const FEED_SHARE = 0.16
const PACK_SHARE = 0.03

/** Days in a display period. Month = 365/12 everywhere. */
export const PERIOD_DAYS = {
  day: 1,
  week: 7,
  month: 365 / 12,
} as const

export type ChartPeriod = keyof typeof PERIOD_DAYS

function occasionsPerYear(per: MeatPer | null | undefined): number {
  if (!per) return 1
  if (per === 'day') return 365
  if (per === 'week') return 365 / 7
  return 12
}

/**
 * CO2e for one habit occurrence, scaled to the chart chip period.
 * formPer is the form frequency; chipPeriod is the Day/Week/Month control.
 */
export function habitPeriodKg(
  occasionKg: number,
  formPer: MeatPer,
  chipPeriod: ChartPeriod,
): number {
  const occasionsPerDay = occasionsPerYear(formPer) / 365
  return occasionKg * occasionsPerDay * PERIOD_DAYS[chipPeriod]
}

export function burgerImpact(input: MeatInput): MeatImpact {
  const n = Math.max(0, input.n)
  const bun = input.bun !== false
  const beefKg = (input.sizeG / 1000) * n
  const intensity = input.patty === 'beef' ? BEEF_KG_PER_KG : PLANT_KG_PER_KG
  const pattyKg = beefKg * intensity

  const lines: MeatLine[] = []
  if (input.patty === 'beef') {
    lines.push({
      id: 'methane',
      label: 'Enteric methane (and other farm cattle GHG)',
      kg: pattyKg * FARM_METHANE_SHARE,
    })
    lines.push({ id: 'feed', label: 'Growing the feed', kg: pattyKg * FEED_SHARE })
    lines.push({ id: 'pack', label: 'Slaughter and packing', kg: pattyKg * PACK_SHARE })
  } else {
    lines.push({ id: 'plant', label: 'Plant-based patty', kg: pattyKg })
  }

  if (input.cheese) {
    lines.push({
      id: 'cheese',
      label: 'Cheese',
      kg: (CHEESE_G / 1000) * CHEESE_KG_PER_KG * n,
    })
  }
  if (input.bacon) {
    lines.push({
      id: 'bacon',
      label: 'Bacon',
      kg: (BACON_G / 1000) * BACON_KG_PER_KG * n,
    })
  }
  if (bun) {
    lines.push({
      id: 'bun',
      label: 'Bun',
      kg: (BUN_G / 1000) * BUN_KG_PER_KG * n,
    })
  }

  const occasionKg = lines.reduce((sum, line) => sum + line.kg, 0)
  const perYear = occasionsPerYear(input.per)
  const kgCO2e = occasionKg * (input.per ? perYear : 1)
  const scaleLines =
    input.per && perYear !== 1
      ? lines.map((line) => ({ ...line, kg: line.kg * perYear }))
      : lines

  const co2Fraction = input.patty === 'beef' ? BEEF_CO2_FRACTION : PLANT_CO2_FRACTION
  const iceM2 = (kgCO2e / 1000) * co2Fraction * ICE_M2_PER_TONNE
  const showIce = iceM2 >= ICE_OMIT_BELOW_M2

  return {
    kgCO2e,
    occasionKg,
    occasionsPerYear: input.per ? perYear : 1,
    lines: scaleLines,
    iceM2,
    showIce,
    foodBudgetYears: kgCO2e / 1000 / FOOD_BUDGET_TONNES_PER_YEAR,
    foodBudgetDays: (kgCO2e / 1000 / FOOD_BUDGET_TONNES_PER_YEAR) * 365,
  }
}

export function parseMeatParams(params: URLSearchParams): MeatParams {
  const nRaw = Number(params.get('n') ?? '1')
  const n = Number.isFinite(nRaw) && nRaw > 0 ? Math.min(999, Math.round(nRaw)) : 1
  const perRaw = params.get('per')
  const per: MeatPer | null =
    perRaw === 'day' || perRaw === 'week' || perRaw === 'month' ? perRaw : null
  const sizeRaw = params.get('size')
  const size: MeatSizeId =
    sizeRaw === 'small' || sizeRaw === 'third' || sizeRaw === 'double' || sizeRaw === 'quarter'
      ? sizeRaw
      : 'quarter'
  const pattyHint: MeatPatty = params.get('patty') === 'plant' ? 'plant' : 'beef'
  const food = foodItemFromParams(pattyHint, params.get('food'))
  const item = FOOD_ITEMS[food]
  return {
    type: params.get('type') || item.type,
    food,
    n,
    per,
    size,
    patty: item.patty,
    cheese: params.get('cheese') === '1',
    bacon: params.get('bacon') === '1',
    bun: params.get('bun') !== '0',
  }
}

export function meatParamsToSearch(p: MeatParams): URLSearchParams {
  const item = FOOD_ITEMS[p.food] ?? FOOD_ITEMS['beef-patty']
  const params = new URLSearchParams()
  params.set('type', p.type || item.type)
  if (p.food !== 'beef-patty') params.set('food', p.food)
  if (p.n !== 1) params.set('n', String(p.n))
  if (p.per) params.set('per', p.per)
  if (p.size !== 'quarter') params.set('size', p.size)
  // Keep patty= for older links / clarity when not the beef default.
  if (item.patty !== 'beef') params.set('patty', item.patty)
  if (p.cheese) params.set('cheese', '1')
  if (p.bacon) params.set('bacon', '1')
  if (!p.bun) params.set('bun', '0')
  return params
}
