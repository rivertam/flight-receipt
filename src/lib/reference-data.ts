/**
 * Annual emission reductions from lifestyle changes, tonnes CO₂e per year.
 * Values as compiled by shameplane.com from Wynes & Nicholas (2017),
 * BBC (diet footprints), and EEA (passenger transport).
 */
export interface LifestyleAction {
  id: string
  label: string
  tonnesPerYear: number
}

export const LIFESTYLE_ACTIONS: LifestyleAction[] = [
  { id: 'car-free', label: 'Live car-free (30 km/day)', tonnesPerYear: 1.33 },
  { id: 'vegetarian', label: 'Go vegetarian', tonnesPerYear: 0.9 },
  { id: 'food-waste', label: 'Reduce your food waste to zero', tonnesPerYear: 0.37 },
  { id: 'local-food', label: 'Eat local food only', tonnesPerYear: 0.36 },
  { id: 'recycle', label: 'Recycle', tonnesPerYear: 0.21 },
  { id: 'led', label: 'Use only LED light bulbs', tonnesPerYear: 0.06 },
  { id: 'bag', label: 'Use a reusable shopping bag', tonnesPerYear: 0.005 },
]

/**
 * Paris-aligned per-person carbon footprint targets, tonnes CO₂e per year,
 * from the 1.5-Degree Lifestyles report (Aalto University / IGES).
 * `travel` is the share allowed for all car + air travel.
 */
export interface BudgetTarget {
  year: number
  total: number
  travel: number
}

export const BUDGET_TARGETS: BudgetTarget[] = [
  { year: 2019, total: 3.0, travel: 0.425 },
  { year: 2030, total: 2.5, travel: 0.4 },
  { year: 2040, total: 1.4, travel: 0.2 },
  { year: 2050, total: 0.7, travel: 0.06 },
]
