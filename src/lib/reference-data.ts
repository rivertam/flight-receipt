/**
 * Annual emission reductions from sustained, year-long efforts, tonnes CO₂e
 * per year. Central estimates from Wynes & Nicholas (2017) where available;
 * carpooling derived from EEA per-km car emissions, composting from EPA
 * landfill-methane factors. Order-of-magnitude by design.
 */
export interface YearEffort {
  id: string
  label: string
  tonnesPerYear: number
  basis: string
}

export const YEAR_EFFORTS: YearEffort[] = [
  { id: 'car-free', label: 'Live entirely car-free', tonnesPerYear: 2.4, basis: 'Wynes & Nicholas 2017' },
  { id: 'ev', label: 'Swap the gas car for an EV', tonnesPerYear: 1.15, basis: 'Wynes & Nicholas 2017' },
  { id: 'plant-based', label: 'Eat fully plant-based', tonnesPerYear: 0.8, basis: 'Wynes & Nicholas 2017' },
  { id: 'carpool', label: 'Carpool every commute', tonnesPerYear: 0.6, basis: 'half of a 30 km/day drive, EEA' },
  { id: 'food-waste', label: 'Waste zero food', tonnesPerYear: 0.37, basis: 'FAO-based estimate' },
  { id: 'laundry', label: 'Cold-wash & line-dry all laundry', tonnesPerYear: 0.46, basis: 'Wynes & Nicholas 2017' },
  { id: 'recycle', label: 'Recycle everything', tonnesPerYear: 0.21, basis: 'Wynes & Nicholas 2017' },
  { id: 'compost', label: 'Compost every food scrap', tonnesPerYear: 0.1, basis: 'EPA landfill-methane estimate' },
]

/**
 * Footprints of the small stuff guilt tends to focus on, kg CO₂e per item.
 * Order-of-magnitude figures from Berners-Lee, "How Bad Are Bananas?" (2020)
 * and US grid-average electricity.
 */
export interface SmallItem {
  id: string
  /** Label for a count of items, e.g. "plastic straws skipped". */
  label: string
  kgEach: number
  basis: string
}

export const SMALL_STUFF: SmallItem[] = [
  { id: 'straw', label: 'plastic straws', kgEach: 0.0015, basis: '≈1.5 g CO₂e each' },
  { id: 'bag', label: 'single-use plastic bags', kgEach: 0.01, basis: '≈10 g each' },
  { id: 'bottle', label: 'half-liter plastic bottles', kgEach: 0.11, basis: '≈110 g each' },
  { id: 'burger', label: 'cheeseburgers', kgEach: 3, basis: '≈3 kg each' },
  { id: 'ac', label: 'hours of central air conditioning', kgEach: 1.1, basis: '≈1.1 kg per hour, US grid' },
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
      'the study’s starting benchmark — roughly where a 1.5°-compatible lifestyle already needed to be when it was published (average lifestyle footprints then: Finland ≈10.4 t, Japan ≈7.6 t, China ≈4.2 t, India ≈2 t)',
  },
  {
    year: 2030,
    total: 2.5,
    travel: 0.4,
    meaning: 'the first Paris-aligned milestone',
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
