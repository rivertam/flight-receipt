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
import { roundCount } from './format'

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
    kgPerUnit: 0.1,
    typicalAmount: 11500,
    unitLabel: 'miles in an EV',
    unitShort: 'miles',
    basis: '≈100 g CO₂/mi — AFDC assumptions: 3.6 mi/kWh on the 2024 U.S. grid (US DOE)',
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
    basis:
      '≈0.34 kg wasted per meal — the consumer-stage share of North America’s ≈0.8 t/person-yr food-wastage footprint (FAO)',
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
    kgPerUnit: 0.16,
    typicalAmount: 365,
    unitLabel: 'half-liter plastic bottles',
    unitShort: 'bottles',
    basis: '≈160 g each, Berners-Lee',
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
    basis: '≈1.5 g each, per lifecycle studies of polypropylene straws',
    sourceIds: ['straw-lca'],
  },
]

/**
 * The sacrifice chart: each bar is a year of an ordinary thing, decomposed
 * into slices. A slice is either a floor you keep no matter what (cut: null)
 * or the piece a specific sacrifice carves off. Slices are ordered from the
 * baseline outward: the free end of the bar is shaved first (the mildest
 * cut), and each deeper cut takes its own slice plus everything outside it —
 * so a bar's cuttable total is the sum of its non-floor slices.
 *
 * Colors are literal hexes validated for CVD separation and ≥3:1 contrast
 * against the card surface (#fdf9ef); within a bar, darker = the deeper cut.
 */
export interface FlightAnalogy {
  id: string
  kgPerUnit: number
  /** Dashed-line label template; '{n}' becomes the friendly count, e.g. 'driving New York → L.A. ≈{n} times'. */
  tick: string
  /** Fuller unit for tooltips and the data table, e.g. "miles in a gas car". */
  unitLabel: string
  /** Largest count this unit reads naturally at ("130 months" should be years). */
  maxCount?: number
  basis: string
  sourceIds: string[]
}

export interface CutSlice {
  id: string
  /** The sacrifice that removes this slice, or null for a floor you keep. */
  cut: string | null
  /** Tooltip copy: what this slice is and what it takes to erase it. */
  label: string
  kg: number
  color: string
}

export interface CutOption {
  id: string
  /** Chip label with its price, e.g. "go vegan −1.0 t". */
  label: string
  /** Ids of the slices this cut erases. */
  sliceIds: string[]
  /**
   * Independent ladders within one bar (e.g. 'diet' vs. 'waste'): one option
   * can be active per group. Omitted = the bar's single ladder.
   */
  group?: string
}

export interface SacrificeBar {
  id: string
  /** The year being dissected, e.g. "A year of driving". */
  noun: string
  detail: string
  /** Baseline-first; the last slice sits at the bar's free end. */
  slices: CutSlice[]
  /** The cuts on offer, mildest first within each group; one applies per group. */
  options: CutOption[]
  /**
   * Ways to quote this flight in the bar's own currency — the dashed line's
   * label picks one per flight via pickAnalogy().
   */
  analogies: FlightAnalogy[]
  sourceIds: string[]
}

/** The floor color — a deliberately neutral khaki: not actionable, not data you can cut. */
export const FLOOR_COLOR = '#b3a78c'

export const SACRIFICE_BARS: SacrificeBar[] = [
  {
    id: 'driving',
    noun: 'Driving ≈32 miles every day for a year',
    detail: 'That\'s the U.S. average',
    slices: [
      {
        id: 'ev-share',
        cut: 'going car-free',
        label:
          'What an EV would still emit over the same 11,500 miles (≈100 g/mi on the 2024 U.S. grid) — only going car-free clears this inner slice',
        kg: 11500 * 0.1,
        color: '#2a78d6',
      },
      {
        id: 'gas-premium',
        cut: 'swapping to an EV',
        label:
          'The gas premium: ≈300 g/mi × 11,500 mi — gone the day you drive electric (EPA ≈400 g/mi vs. US DOE ≈100 g/mi)',
        kg: 11500 * (0.4 - 0.1),
        color: '#86b6ef',
      },
    ],
    options: [
      { id: 'ev-swap', label: 'swap to an EV −3.5 t', sliceIds: ['gas-premium'] },
      { id: 'car-free', label: 'go car-free −4.6 t', sliceIds: ['ev-share', 'gas-premium'] },
    ],
    analogies: [
      {
        id: 'everyday-months',
        kgPerUnit: (11500 * 0.4) / 12,
        tick: 'everyday driving for ≈{n} months',
        unitLabel: 'months of typical U.S. gas-car driving (≈960 mi/mo)',
        maxCount: 21,
        basis: 'EPA: ≈400 g CO₂/mi over the U.S. average 11,500 mi/yr',
        sourceIds: ['cars'],
      },
      {
        id: 'everyday-years',
        kgPerUnit: 11500 * 0.4,
        tick: 'everyday driving for ≈{n} years',
        unitLabel: 'years of typical U.S. gas-car driving',
        basis: 'EPA: ≈400 g CO₂/mi over the U.S. average 11,500 mi/yr',
        sourceIds: ['cars'],
      },
      {
        id: 'coast-drives',
        kgPerUnit: 2790 * 0.4,
        tick: 'driving New York → L.A. ≈{n} times',
        unitLabel: 'one-way New York → L.A. drives in a gas car (≈2,790 mi)',
        basis: 'EPA: ≈400 g CO₂/mi',
        sourceIds: ['cars'],
      },
      {
        id: 'gas-tanks',
        kgPerUnit: 12 * 8.9,
        tick: 'burning ≈{n} tanks of gas',
        unitLabel: '12-gallon tanks of gasoline, burned',
        basis: 'EPA: ≈8.9 kg CO₂ per gallon of gasoline',
        sourceIds: ['cars'],
      },
      {
        id: 'ev-years',
        kgPerUnit: 11500 * 0.1,
        tick: 'a full year of EV driving, ≈{n} times over',
        unitLabel: 'years of typical U.S. driving in an EV',
        maxCount: 20,
        basis: 'US DOE (AFDC assumptions): ≈100 g CO₂/mi on the 2024 U.S. grid',
        sourceIds: ['ev'],
      },
    ],
    sourceIds: ['cars', 'ev'],
  },
  {
    id: 'climate',
    noun: 'A year of indoor climate',
    detail: 'a gas-furnace winter, then ≈800 hours of summer A/C',
    slices: [
      {
        id: 'heat-pump-floor',
        cut: null,
        label:
          'What a modern heat pump would emit delivering the same warmth on today’s U.S. grid (seasonal COP ≈3) — the floor until the grid cleans up',
        kg: 1300,
        color: FLOOR_COLOR,
      },
      {
        id: 'gas-premium',
        cut: 'switching to a heat pump',
        label:
          'The gas premium: what the furnace burns beyond a heat pump’s share of the same warmth — gone with the electric swap',
        kg: 840,
        color: '#a63d2f',
      },
      {
        id: 'thermostat',
        cut: 'turning it down 3 °F',
        label:
          'The top few degrees: nudging the thermostat down ≈3 °F trims roughly a tenth of the season’s gas (DOE’s rule of thumb: ≈1% per °F)',
        kg: 240,
        color: '#d08e74',
      },
      {
        id: 'ac-all',
        cut: 'sweating out the summer',
        label:
          'The summer half: ≈800 A/C hours × ≈1.1 kg/hour (≈3 kWh at the ≈0.37 kg/kWh U.S. grid average). All or nothing: sweat, or emit',
        kg: 800 * 1.1,
        color: '#b07900',
      },
    ],
    options: [
      { id: 'thermostat', label: 'turn it down 3 °F −0.2 t', sliceIds: ['thermostat'], group: 'heat' },
      {
        id: 'heat-pump',
        label: 'switch to a heat pump −1.1 t',
        sliceIds: ['gas-premium', 'thermostat'],
        group: 'heat',
      },
      { id: 'sweat', label: 'sweat out the summer −0.9 t', sliceIds: ['ac-all'], group: 'cool' },
    ],
    analogies: [
      {
        id: 'furnace-months',
        kgPerUnit: 400,
        tick: 'keeping the furnace on for ≈{n} winter months',
        unitLabel: 'months of a typical gas-furnace season',
        maxCount: 12,
        basis: 'a ≈450-therm heating season spread over ≈6 cold months (US EIA RECS 2020)',
        sourceIds: ['heating'],
      },
      {
        id: 'winters',
        kgPerUnit: 2380,
        tick: 'heating your home for ≈{n} winters',
        unitLabel: 'gas-furnace winters',
        basis: 'a ≈450-therm season ≈ 2.4 t CO₂e (US EIA RECS 2020 average for gas-heated homes)',
        sourceIds: ['heating'],
      },
      {
        id: 'therms',
        kgPerUnit: 5.3,
        tick: 'burning ≈{n} therms of natural gas',
        unitLabel: 'therms of natural gas, burned',
        basis: '≈5.3 kg CO₂ per therm of natural gas',
        sourceIds: ['heating'],
      },
      {
        id: 'showers',
        kgPerUnit: 1.7,
        tick: 'taking ≈{n} long hot showers',
        unitLabel: '≈15-minute electric power showers',
        basis: '≈1.7 kg CO₂e per 15-minute electric power shower (Berners-Lee)',
        sourceIds: ['items'],
      },
      {
        id: 'ac-days',
        kgPerUnit: 24 * 1.1,
        tick: 'A/C running day and night for ≈{n} days',
        unitLabel: 'days of central A/C running around the clock',
        maxCount: 60,
        basis: '24 h/day at ≈1.1 kg CO₂e/hour',
        sourceIds: ['grid'],
      },
      {
        id: 'ac-months',
        kgPerUnit: 30 * 24 * 1.1,
        tick: 'A/C running day and night for ≈{n} months',
        unitLabel: 'months of central A/C running around the clock',
        maxCount: 12,
        basis: '24 h/day at ≈1.1 kg CO₂e/hour',
        sourceIds: ['grid'],
      },
      {
        id: 'ac-summers',
        kgPerUnit: 800 * 1.1,
        tick: 'running the A/C for ≈{n} summers',
        unitLabel: '≈800-hour summers of central A/C',
        basis: '≈800 hours a season at ≈1.1 kg CO₂e/hour',
        sourceIds: ['grid'],
      },
    ],
    sourceIds: ['heating', 'heatpump', 'grid'],
  },
  {
    id: 'eating',
    noun: 'A year of eating',
    detail: 'vegan vs. vegetarian vs. omnivore — plus the typical uneaten share',
    slices: [
      {
        id: 'vegan-floor',
        cut: null,
        label:
          'The vegan floor: 1,095 meals × ≈1 kg (Scarborough et al. 2014). No diet gets below this — you have to eat',
        kg: 1095 * 0.96,
        color: FLOOR_COLOR,
      },
      {
        id: 'veg-to-vegan',
        cut: 'going vegan',
        label:
          'Vegetarian → vegan buys this middle slice: ≈0.3 kg × 1,095 meals (Scarborough et al. 2014)',
        kg: 1095 * (1.27 - 0.96),
        color: '#2e8b57',
      },
      {
        id: 'avg-to-veg',
        cut: 'going vegetarian',
        label:
          'Average → vegetarian shaves this slice: ≈0.6 kg × 1,095 meals (Scarborough et al. 2014)',
        kg: 1095 * (1.88 - 1.27),
        color: '#7fbf98',
      },
      {
        id: 'farming',
        cut: 'wasting nothing',
        label:
          'The farming that grew the food you toss — ≈¾ of wasted food’s footprint. Composting can’t touch it; only wasting less can',
        kg: 1095 * 0.34 * 0.75,
        color: '#7454b8',
      },
      {
        id: 'methane',
        cut: 'composting',
        label:
          'Landfill methane — ≈¼ of wasted food’s footprint (EPA). Composting alone kills this end slice, farming emissions and all still spent',
        kg: 1095 * 0.34 * 0.25,
        color: '#a58fd6',
      },
    ],
    options: [
      { id: 'vegetarian', label: 'go vegetarian −0.7 t', sliceIds: ['avg-to-veg'], group: 'diet' },
      {
        id: 'vegan',
        label: 'go vegan −1.0 t',
        sliceIds: ['veg-to-vegan', 'avg-to-veg'],
        group: 'diet',
      },
      { id: 'compost', label: 'compost −0.09 t', sliceIds: ['methane'], group: 'waste' },
      {
        id: 'zero-waste',
        label: 'waste nothing −0.37 t',
        sliceIds: ['farming', 'methane'],
        group: 'waste',
      },
    ],
    analogies: [
      {
        id: 'meal-months',
        kgPerUnit: (1095 * 1.88) / 12,
        tick: 'every meal for ≈{n} months, average diet',
        unitLabel: 'months of meals on an average (medium-meat) diet',
        maxCount: 21,
        basis: 'Scarborough et al. 2014: ≈1.9 kg CO₂e/meal at 3 meals/day',
        sourceIds: ['diets'],
      },
      {
        id: 'burgers',
        kgPerUnit: 3.6,
        tick: 'eating ≈{n} hamburgers',
        unitLabel: 'quarter-pound hamburgers',
        basis:
          '≈3.6 kg CO₂e each — a 113 g patty at ≈33 kg/kg, the U.S.-typical (feedlot + dairy-herd) beef intensity; Poore & Nemecek’s global beef-herd mean would read ≈11 kg',
        sourceIds: ['meat'],
      },
      {
        id: 'chickens',
        kgPerUnit: 6,
        tick: 'eating ≈{n} rotisserie chickens',
        unitLabel: 'whole rotisserie chickens',
        basis: '≈6 kg CO₂e per bird — ≈0.65 kg of meat at poultry’s ≈10 kg/kg (Poore & Nemecek 2018, per-kg data via Our World in Data)',
        sourceIds: ['meat'],
      },
      {
        id: 'burger-daily',
        kgPerUnit: 365 * 3.6,
        tick: 'a hamburger a day for ≈{n} years',
        unitLabel: 'years of a hamburger-a-day habit',
        maxCount: 20,
        basis:
          '365 quarter-pounders a year at ≈3.6 kg CO₂e each (U.S.-typical beef intensity, Poore & Nemecek 2018)',
        sourceIds: ['meat'],
      },
      {
        id: 'binned-meals',
        kgPerUnit: 0.34,
        tick: 'scraping ≈{n} meals into the bin',
        unitLabel: 'meals’ worth of typical food waste',
        basis:
          '≈0.34 kg CO₂e wasted per meal — the consumer-stage share of North America’s FAO food-wastage footprint',
        sourceIds: ['foodwaste'],
      },
      {
        id: 'waste-years',
        kgPerUnit: 1095 * 0.34,
        tick: 'a year of typical food waste, ≈{n} times over',
        unitLabel: 'years of one person’s typical food waste',
        basis: '1,095 meals a year at ≈0.34 kg CO₂e wasted each (consumer stage, FAO-based)',
        sourceIds: ['foodwaste'],
      },
    ],
    sourceIds: ['diets', 'foodwaste', 'compost'],
  },
  {
    id: 'fashion',
    noun: 'A fast-fashion year of clothes',
    detail: '≈2 new garments a week; the U.S. average is ≈1',
    slices: [
      {
        id: 'basics',
        cut: null,
        label:
          'New socks and underwear: call it ≈30 kg a year — a few unavoidable new basics at the assumed ≈10 kg each — even a full-thrift wardrobe buys these new',
        kg: 30,
        color: FLOOR_COLOR,
      },
      {
        id: 'average-wardrobe',
        cut: 'thrifting nearly everything',
        label:
          'The average shopper’s year: ≈53 new garments (US PIRG) at ≈10 kg each (our assumed average — between a ≈7 kg tee and ≈33 kg jeans; sector totals imply more) — going almost all-secondhand erases this',
        kg: 500,
        color: '#008ba3',
      },
      {
        id: 'fast-premium',
        cut: 'dropping to the average pace',
        label:
          'The fast-fashion premium: the second new garment every week — ≈51 more pieces at ≈10 kg each',
        kg: 510,
        color: '#6cbccf',
      },
    ],
    options: [
      { id: 'slow-down', label: 'drop fast fashion −0.5 t', sliceIds: ['fast-premium'] },
      {
        id: 'thrift',
        label: 'thrift nearly everything −1.0 t',
        sliceIds: ['average-wardrobe', 'fast-premium'],
      },
    ],
    analogies: [
      {
        id: 'jeans',
        kgPerUnit: 33,
        tick: 'buying ≈{n} new pairs of jeans',
        unitLabel: 'new pairs of jeans',
        basis: 'Levi’s lifecycle assessment: ≈33 kg CO₂e per pair of 501s',
        sourceIds: ['jeans'],
      },
      {
        id: 'tees',
        kgPerUnit: 7,
        tick: 'buying ≈{n} new cotton T-shirts',
        unitLabel: 'new cotton T-shirts',
        basis: '≈7 kg CO₂e per cotton tee (typical of published industry LCAs)',
        sourceIds: ['fashion'],
      },
      {
        id: 'wardrobe-years',
        kgPerUnit: 530,
        tick: 'an average wardrobe year, ≈{n} times over',
        unitLabel: 'years of average-pace clothes shopping',
        maxCount: 20,
        basis: '≈53 new garments a year (US PIRG 2024) at an assumed ≈10 kg CO₂e each',
        sourceIds: ['pirg', 'fashion'],
      },
    ],
    sourceIds: ['fashion', 'pirg', 'jeans'],
  },
]

/**
 * The rounding errors: the four famous little habits, one bar each. At the
 * main chart's scale all four together are a sliver; the zoomed panel
 * redraws them at their own scale so they can be seen — and cut — one by one.
 */
export const HABIT_BARS: SacrificeBar[] = [
  {
    id: 'coffee',
    noun: 'A latte every morning',
    detail: '365 large lattes a year',
    slices: [
      {
        id: 'beans',
        cut: 'quitting coffee outright',
        label:
          'The coffee itself: 365 black coffees ≈ 8 kg (Berners-Lee: ≈21 g each) — only quitting clears it',
        kg: 365 * 0.021,
        color: '#c65b8a',
      },
      {
        id: 'milk',
        cut: 'taking it black',
        label:
          'The milk: a large latte runs ≈340 g against black coffee’s ≈21 g (Berners-Lee) — switch to black and this slice is gone',
        kg: 365 * (0.34 - 0.021),
        color: '#d795b1',
      },
    ],
    options: [
      { id: 'black', label: 'take it black −116 kg', sliceIds: ['milk'] },
      { id: 'quit', label: 'quit coffee −124 kg', sliceIds: ['beans', 'milk'] },
    ],
    analogies: [
      {
        id: 'lattes',
        kgPerUnit: 0.34,
        tick: 'drinking ≈{n} large lattes',
        unitLabel: 'large lattes',
        basis: 'Berners-Lee: ≈340 g CO₂e per large latte, mostly the milk',
        sourceIds: ['items'],
      },
      {
        id: 'latte-years',
        kgPerUnit: 365 * 0.34,
        tick: 'a daily latte for ≈{n} years',
        unitLabel: 'years of a latte-a-morning habit',
        basis: '365 large lattes a year at ≈340 g CO₂e each (Berners-Lee)',
        sourceIds: ['items'],
      },
      {
        id: 'black-years',
        kgPerUnit: 365 * 0.021,
        tick: 'a daily black coffee for ≈{n} years',
        unitLabel: 'years of a black-coffee-a-day habit',
        basis: '365 black coffees a year at ≈21 g CO₂e each (Berners-Lee)',
        sourceIds: ['items'],
      },
    ],
    sourceIds: ['items'],
  },
  {
    id: 'phone',
    noun: 'A new iPhone every year',
    detail: 'one flagship upgrade, annually',
    slices: [
      {
        id: 'handset',
        cut: 'keeping the old phone',
        label:
          'One flagship phone ≈70 kg CO₂e, ≈80% of it manufacturing (Apple’s own lifecycle reports)',
        kg: 70,
        color: '#c65b8a',
      },
    ],
    options: [{ id: 'keep', label: 'keep the old phone −70 kg', sliceIds: ['handset'] }],
    analogies: [
      {
        id: 'iphones',
        kgPerUnit: 70,
        tick: 'buying ≈{n} brand-new iPhones',
        unitLabel: 'brand-new flagship phones',
        basis: 'Apple lifecycle reports: ≈70 kg CO₂e per flagship phone',
        sourceIds: ['phone'],
      },
      {
        id: 'upgrade-years',
        kgPerUnit: 70,
        tick: 'a yearly phone upgrade for ≈{n} years',
        unitLabel: 'years of an annual phone upgrade',
        basis: 'one ≈70 kg CO₂e flagship per year (Apple lifecycle reports)',
        sourceIds: ['phone'],
      },
    ],
    sourceIds: ['phone'],
  },
  {
    id: 'soda',
    noun: 'A daily Diet Coke',
    detail: '365 cans a year',
    slices: [
      {
        id: 'cans',
        cut: 'quitting the daily can',
        label: '365 cans of Diet Coke × ≈150 g (Carbon Trust LCA with Coca-Cola)',
        kg: 365 * 0.15,
        color: '#c65b8a',
      },
    ],
    options: [{ id: 'quit', label: 'quit the can −55 kg', sliceIds: ['cans'] }],
    analogies: [
      {
        id: 'cans',
        kgPerUnit: 0.15,
        tick: 'drinking ≈{n} cans of Diet Coke',
        unitLabel: 'cans of Diet Coke',
        basis: 'Carbon Trust LCA: ≈150 g CO₂e per 330 ml can',
        sourceIds: ['soda'],
      },
      {
        id: 'habit-years',
        kgPerUnit: 365 * 0.15,
        tick: 'a Diet Coke every day for ≈{n} years',
        unitLabel: 'years of a can-a-day Diet Coke habit',
        basis: '365 cans a year at ≈150 g CO₂e each (Carbon Trust LCA)',
        sourceIds: ['soda'],
      },
    ],
    sourceIds: ['soda'],
  },
  {
    id: 'bottled-water',
    noun: 'Bottled water, daily',
    detail: '365 half-liter bottles a year',
    slices: [
      {
        id: 'bottles',
        cut: 'quitting bottled water',
        label: '365 half-liter bottles × ≈160 g (Berners-Lee)',
        kg: 365 * 0.16,
        color: '#c65b8a',
      },
    ],
    options: [{ id: 'quit', label: 'carry a flask −58 kg', sliceIds: ['bottles'] }],
    analogies: [
      {
        id: 'bottles',
        kgPerUnit: 0.16,
        tick: 'drinking ≈{n} bottles of water',
        unitLabel: 'half-liter plastic bottles',
        basis: '≈160 g CO₂e each, Berners-Lee',
        sourceIds: ['items'],
      },
      {
        id: 'habit-years',
        kgPerUnit: 365 * 0.16,
        tick: 'bottled water daily for ≈{n} years',
        unitLabel: 'years of a bottle-a-day habit',
        basis: '365 bottles a year at ≈160 g CO₂e each (Berners-Lee)',
        sourceIds: ['items'],
      },
    ],
    sourceIds: ['items'],
  },
  {
    id: 'streaming',
    noun: 'Streaming, two hours a night',
    detail: '≈730 hours of video a year',
    slices: [
      {
        id: 'hours',
        cut: 'reading a book instead',
        label:
          '730 hours × ≈55 g CO₂e per streaming hour (Carbon Trust, European grid average)',
        kg: 730 * 0.055,
        color: '#c65b8a',
      },
    ],
    options: [{ id: 'quit', label: 'read a book instead −40 kg', sliceIds: ['hours'] }],
    analogies: [
      {
        id: 'hours',
        kgPerUnit: 0.055,
        tick: 'streaming ≈{n} hours of video',
        unitLabel: 'hours of streamed video',
        basis: 'Carbon Trust: ≈55 g CO₂e per streaming hour, European average',
        sourceIds: ['streaming'],
      },
      {
        id: 'habit-years',
        kgPerUnit: 730 * 0.055,
        tick: 'two hours of streaming a night for ≈{n} years',
        unitLabel: 'years of two-hours-a-night streaming',
        basis: '730 hours a year at ≈55 g CO₂e each (Carbon Trust)',
        sourceIds: ['streaming'],
      },
    ],
    sourceIds: ['streaming'],
  },
  {
    id: 'chatgpt',
    noun: 'ChatGPT, 30 queries a day',
    detail: '10,950 queries a year',
    slices: [
      {
        id: 'queries',
        cut: 'logging off',
        label:
          '10,950 queries × ≈0.13 g (OpenAI’s own figure: ≈0.34 Wh per query at the U.S. grid average)',
        kg: 10950 * 0.00013,
        color: '#c65b8a',
      },
    ],
    options: [{ id: 'quit', label: 'log off −1.4 kg', sliceIds: ['queries'] }],
    analogies: [
      {
        id: 'vibe-coding',
        kgPerUnit: 2.2,
        tick: 'vibe coding this site ≈{n} times',
        unitLabel: 'vibe-codings of this site',
        basis:
          'one build ≈15 h of Claude (Fable 5, max effort): ≈1.5M tokens generated + ≈80M re-read, nearly all prompt-cache hits ≈6 kWh ≈2.2 kg CO₂e at the U.S. grid average',
        sourceIds: ['ai-agent', 'grid'],
      },
      {
        id: 'habit-years',
        kgPerUnit: 10950 * 0.00013,
        tick: 'thirty ChatGPT queries a day for ≈{n} years',
        unitLabel: 'years of thirty ChatGPT queries a day',
        basis: '10,950 queries a year at ≈0.13 g CO₂e each (OpenAI’s own figure)',
        sourceIds: ['ai-openai'],
      },
    ],
    sourceIds: ['ai-openai'],
  },
  {
    id: 'straws',
    noun: 'A plastic straw a day',
    detail: '365 straws a year',
    slices: [
      {
        id: 'straws',
        cut: 'sipping from the glass',
        label: '365 plastic straws × ≈1.5 g (polypropylene-straw LCAs)',
        kg: 365 * 0.0015,
        color: '#c65b8a',
      },
    ],
    options: [{ id: 'quit', label: 'skip the straw −0.5 kg', sliceIds: ['straws'] }],
    analogies: [
      {
        id: 'straws',
        kgPerUnit: 0.0015,
        tick: 'sipping through ≈{n} plastic straws',
        unitLabel: 'plastic straws',
        basis: '≈1.5 g CO₂e each, per lifecycle studies of polypropylene straws',
        sourceIds: ['straw-lca'],
      },
      {
        id: 'habit-years',
        kgPerUnit: 365 * 0.0015,
        tick: 'a straw a day for ≈{n} years',
        unitLabel: 'years of a straw-a-day habit',
        basis: '365 straws a year at ≈1.5 g CO₂e each (straw LCAs)',
        sourceIds: ['straw-lca'],
      },
    ],
    sourceIds: ['straw-lca'],
  },
]

/**
 * Quote the flight in one of a bar's currencies. Prefers the analogy whose
 * friendly rounding lands closest to the truth, with a bonus for
 * one-significant-figure counts ("7,000 gas miles" beats "6,900"); near-ties
 * break pseudo-randomly, seeded by the flight, so different flights get
 * quoted in different units.
 */
export function pickAnalogy(
  analogies: FlightAnalogy[],
  flightKg: number,
  seed: number,
): { analogy: FlightAnalogy; count: number } {
  // A quote under 2 units ("≈ 1 summer of A/C" for half a summer) misleads,
  // and one past the unit's natural range ("130 months of waste") reads odd.
  const pool = analogies.filter((a) => {
    const count = flightKg / a.kgPerUnit
    return count >= 2 && count <= (a.maxCount ?? Infinity)
  })
  const scored = (pool.length > 0 ? pool : analogies)
    .map((analogy) => {
      const count = flightKg / analogy.kgPerUnit
      const rounded = roundCount(count)
      const magnitude = 10 ** Math.floor(Math.log10(rounded))
      const oneSig = Number.isInteger(rounded / magnitude)
      const score = Math.abs(rounded - count) / count - (oneSig ? 0.03 : 0)
      return { analogy, count, score }
    })
    .sort((a, b) => a.score - b.score)
  const ties = scored.filter((c) => c.score <= scored[0].score + 0.02)
  return ties[Math.abs(seed) % ties.length]
}

/** Everything a bar's sacrifices can remove — its deepest cut. */
export function cuttableKg(bar: SacrificeBar): number {
  return bar.slices.reduce((sum, s) => sum + (s.cut ? s.kg : 0), 0)
}

/** The bar's full height: floor plus everything cuttable. */
export function totalKg(bar: SacrificeBar): number {
  return bar.slices.reduce((sum, s) => sum + s.kg, 0)
}

/**
 * Paris-aligned per-person carbon footprint targets, tonnes CO₂e per year,
 * from the 1.5-Degree Lifestyles technical report (IGES/Aalto/D-mat, 2019).
 * `travel` is the slice available for all mobility — car, bus, train, plane —
 * per Annex D, Table D.1: 17% of 2.5 t (2030), 14% of 1.4 t (2040), 9% of
 * 0.7 t (2050). The report calls the per-domain split indicative.
 */
export interface BudgetTarget {
  year: number
  total: number
  travel: number
  meaning: string
}

export const BUDGET_TARGETS: BudgetTarget[] = [
  {
    year: 2030,
    total: 2.5,
    travel: 0.425,
    meaning:
      'the first milestone on the 1.5 °C path — for scale, the study’s case countries averaged (2017 data): Finland ≈10.4 t, Japan ≈7.6 t, China ≈4.2 t, Brazil ≈2.8 t, India ≈2 t; the U.S. wasn’t studied, and its average runs higher than any of these',
  },
  {
    year: 2040,
    total: 1.4,
    travel: 0.196,
    meaning: 'the halfway mark',
  },
  {
    year: 2050,
    total: 0.7,
    travel: 0.063,
    meaning: 'the net-zero era — what’s left for one person, per year',
  },
]
