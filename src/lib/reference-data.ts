/**
 * Absolute activity footprints — amounts, never savings-vs-a-baseline.
 * Each activity has a per-unit footprint and a "typical amount" benchmark:
 *
 *   typicalKg = typicalAmount × kgPerUnit
 *
 * Bases: EPA (typical passenger vehicle: 400 g CO₂/mi, 11,500 mi/yr),
 * US DOE/AFDC (EV ≈110 g/mi on the average US grid), Scarborough et al.
 * 2014 (diet footprints per day, taken as 3 meals/day, 1,095 meals/yr),
 * Berners-Lee (plastics), US grid-average electricity (A/C).
 */
export interface Activity {
  id: string
  /** The activity, e.g. "Driving a gas car". */
  noun: string
  /** The benchmark bar label, e.g. "a year at the U.S. average (11,500 mi)". */
  typicalLabel: string
  kgPerUnit: number
  typicalAmount: number
  /** Flight-equivalent phrasing: `{count} {unitLabel}`, e.g. "6,500 miles in a gas car". */
  unitLabel: string
  /** Compact unit for the chart's value column, e.g. "miles". */
  unitShort: string
  basis: string
  /** Anchors into SOURCES, rendered as citation superscripts. */
  sourceIds: string[]
}

export const ACTIVITIES: Activity[] = [
  {
    id: 'gas-car',
    noun: 'Driving a gas car',
    typicalLabel: '≈32 miles a day for a year (11,500 mi)',
    kgPerUnit: 0.4,
    typicalAmount: 11500,
    unitLabel: 'miles in a gas car',
    unitShort: 'miles',
    basis: 'EPA: ≈400 g CO₂/mi typical passenger vehicle',
    sourceIds: ['cars'],
  },
  {
    id: 'ev',
    noun: 'Driving an EV',
    typicalLabel: '≈32 miles a day for a year (11,500 mi)',
    kgPerUnit: 0.11,
    typicalAmount: 11500,
    unitLabel: 'miles in an EV',
    unitShort: 'miles',
    basis: '≈110 g CO₂/mi on the average U.S. grid (US DOE)',
    sourceIds: ['ev'],
  },
  {
    id: 'diet-average',
    noun: 'Eating, average diet',
    typicalLabel: 'a year of meals (1,095)',
    kgPerUnit: 1.88,
    typicalAmount: 1095,
    unitLabel: 'average-diet meals',
    unitShort: 'meals',
    basis: 'Scarborough et al. 2014: medium meat-eater, ≈1.9 kg/meal',
    sourceIds: ['diets'],
  },
  {
    id: 'diet-vegetarian',
    noun: 'Eating vegetarian',
    typicalLabel: 'a year of meals (1,095)',
    kgPerUnit: 1.27,
    typicalAmount: 1095,
    unitLabel: 'vegetarian meals',
    unitShort: 'meals',
    basis: 'Scarborough et al. 2014: ≈1.3 kg/meal',
    sourceIds: ['diets'],
  },
  {
    id: 'diet-vegan',
    noun: 'Eating vegan',
    typicalLabel: 'a year of meals (1,095)',
    kgPerUnit: 0.96,
    typicalAmount: 1095,
    unitLabel: 'vegan meals',
    unitShort: 'meals',
    basis: 'Scarborough et al. 2014: ≈1 kg/meal',
    sourceIds: ['diets'],
  },
  {
    id: 'food-waste',
    noun: 'Food thrown away',
    typicalLabel: 'the waste from a year of meals (~1,100)',
    kgPerUnit: 0.34,
    typicalAmount: 1095,
    unitLabel: 'meals’ worth of food waste',
    unitShort: 'meals’ waste',
    basis: '≈0.34 kg wasted per meal, FAO-based',
    sourceIds: ['foodwaste'],
  },
  {
    id: 'ac',
    noun: 'Central air conditioning',
    typicalLabel: 'a hot summer (≈800 hours)',
    kgPerUnit: 1.1,
    typicalAmount: 800,
    unitLabel: 'hours of central A/C',
    unitShort: 'hours',
    basis: '≈3 kWh/h at the ≈0.37 kg/kWh U.S. grid average',
    sourceIds: ['grid'],
  },
  {
    id: 'bottle',
    noun: 'Bottled water',
    typicalLabel: 'a bottle-a-day habit (365)',
    kgPerUnit: 0.11,
    typicalAmount: 365,
    unitLabel: 'half-liter plastic bottles',
    unitShort: 'bottles',
    basis: '≈110 g each, Berners-Lee',
    sourceIds: ['items'],
  },
  {
    id: 'soda',
    noun: 'Drinking a Diet Coke',
    typicalLabel: 'a can-a-day habit (365)',
    kgPerUnit: 0.15,
    typicalAmount: 365,
    unitLabel: 'cans of Diet Coke',
    unitShort: 'cans',
    basis: 'Carbon Trust LCA: ≈150 g per 330 ml can',
    sourceIds: ['soda'],
  },
  {
    id: 'chatgpt',
    noun: 'Asking ChatGPT (OpenAI)',
    typicalLabel: '30 queries a day for a year (10,950)',
    kgPerUnit: 0.00013,
    typicalAmount: 10950,
    unitLabel: 'ChatGPT queries',
    unitShort: 'queries',
    basis: 'OpenAI’s own figure (2025): ≈0.34 Wh ≈0.13 g CO₂e/query — the higher of two company numbers',
    sourceIds: ['ai-openai', 'ai-google'],
  },
  {
    id: 'straw',
    noun: 'Plastic straws',
    typicalLabel: 'a straw-a-day habit (365)',
    kgPerUnit: 0.0015,
    typicalAmount: 365,
    unitLabel: 'plastic straws',
    unitShort: 'straws',
    basis: '≈1.5 g each, Berners-Lee',
    sourceIds: ['items'],
  },
]

/**
 * Paris-aligned per-person carbon footprint targets, tonnes CO₂e per year,
 * from the 1.5-Degree Lifestyles report (Aalto University / IGES).
 * `travel` is the slice available for all mobility — car, bus, train, plane.
 */
export interface BudgetTarget {
  year: number
  total: number
  travel: number
  meaning: string
}

export const BUDGET_TARGETS: BudgetTarget[] = [
  {
    year: 2019,
    total: 3.0,
    travel: 0.425,
    meaning:
      'the study’s starting benchmark — roughly where a 1.5°-compatible lifestyle already needed to be when it was published (its case countries then averaged: Finland ≈10.4 t, Japan ≈7.6 t, China ≈4.2 t, India ≈2 t; the U.S. wasn’t studied, and its average runs higher than any of these)',
  },
  {
    year: 2030,
    total: 2.5,
    travel: 0.4,
    meaning: 'the first milestone on the 1.5 °C path',
  },
  {
    year: 2040,
    total: 1.4,
    travel: 0.2,
    meaning: 'the halfway mark',
  },
  {
    year: 2050,
    total: 0.7,
    travel: 0.06,
    meaning: 'the net-zero era — what’s left for one person, per year',
  },
]
