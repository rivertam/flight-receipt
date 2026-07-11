export interface SubjectSlice {
  id: string
  label: string
  kg: number
  /** Hex or CSS color — align with --domain-* tokens */
  color: string
  sourceIds?: string[]
}

export interface ParisYearSubject {
  label: string
  detail: string
  kg: number
  sourceIds: string[]
  slices: SubjectSlice[]
}

/** 2030 total lifestyle target, kg CO2e. */
export const PARIS_2030_TOTAL_KG = 2500

/**
 * Indicative 2030 domain shares (1.5-Degree Lifestyles family):
 * food 29%, housing 31%, mobility 17%, goods 10%, services 8%, leisure 4%.
 * Published percentages sum to 99%; the leftover 1% (25 kg) is folded into services
 * so the stacked bar equals the 2.5 t target exactly.
 */
export const PARIS_2030_SLICES: SubjectSlice[] = [
  { id: 'food', label: 'Food', kg: 725, color: '#5a7a4a', sourceIds: ['budgets'] },
  { id: 'housing', label: 'Housing', kg: 775, color: '#b07900', sourceIds: ['budgets'] },
  { id: 'travel', label: 'Travel', kg: 425, color: '#2a78d6', sourceIds: ['budgets'] },
  { id: 'goods', label: 'Goods', kg: 250, color: '#a63d2f', sourceIds: ['budgets'] },
  { id: 'services', label: 'Services', kg: 225, color: '#8a4a3a', sourceIds: ['budgets'] },
  { id: 'leisure', label: 'Leisure', kg: 100, color: '#c06050', sourceIds: ['budgets'] },
]

export function parisYearSubject(): ParisYearSubject {
  return {
    label: 'One person’s 2030 climate year',
    detail:
      'indicative split of the ≈2.5 t CO₂e/yr 1.5 °C lifestyle target — shares are not a treaty quota',
    kg: PARIS_2030_TOTAL_KG,
    sourceIds: ['budgets', 'paris'],
    slices: PARIS_2030_SLICES,
  }
}
