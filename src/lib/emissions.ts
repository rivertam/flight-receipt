/**
 * Flight emissions per the myclimate flight calculator fuel model (2018
 * parameter set, as used by shameplane.com), with the original's blanket
 * ×2 "non-CO₂ effects" multiplier retired in favor of an itemized bill.
 * Per kg of jet fuel, allocated to a passenger:
 *
 *   CO₂, burning the fuel        EF   = 3.15 kg CO₂
 *   Making the fuel (WTT)        P    = 0.51 kg CO₂e
 *   Contrail cirrus              0.63 × CO₂ × sky factor   (GWP100)
 *   NOx + aerosols + water       0.11 × CO₂                (GWP100)
 *
 * The 0.63 and 0.11 come from Lee et al. (2021), Table 5 — 2018
 * CO₂-equivalent emissions at GWP100: contrail cirrus 652 Tg vs CO₂
 * 1034 Tg → 0.63; net NOx 163 + soot 11 + sulfate −84 + water vapour
 * 23 = 113 Tg → 0.11. Summed, CO₂ × 1.74 ≈ the ×1.7 aviation uplift the
 * UK's official 2025 conversion factors adopt from the same table (their
 * uplift, like ours, applies to combustion CO₂ only, not to WTT). The
 * choice of the 100-year clock keeps every number on the page — meals,
 * miles, flights — in the same currency. On a 20-year clock the altitude
 * total runs ≈4× larger (contrails ≈3.7×, NOx & other ≈6.2× — Table 5's
 * GWP20 column); on Lee's numbers the contrail term's
 * 5–95% range spans ≈⅓×–1.7× the central value, and the newest global
 * simulation (Teoh et al. 2024) lands near the bottom of that range.
 *
 * The sky factor re-prices the contrail line by where the route flies.
 * Teoh et al. (2024), Table 2, gives contrail energy forcing per km flown
 * in eleven regions (bounding boxes from their Table S5), attributed to
 * where each contrail formed; dividing by the global mean (0.164 × 10⁸
 * J m⁻¹) makes each a dimensionless intensity — North Atlantic ≈2.4×,
 * Europe ≈1.4×, East Asia ≈0.24×. We sample the great circle and average.
 * Only the *pattern* comes from Teoh; the absolute level stays calibrated
 * to Lee. Weather decides individual flights (≈2.7% of flights cause 80%
 * of contrail forcing) — this line is the route's climatological average.
 *
 * Sea ice: Notz & Stroeve (2016) is defined as 3 ± 0.3 m² of September
 * Arctic sea ice per tonne of CO₂ — the CO₂ line only, so contrails and
 * NOx don't melt receipt ice. (The original site applied it to the ×2
 * total, roughly doubling the ice.)
 *
 * Corrections to the original site kept from earlier revisions: the a·x²
 * term is actually squared (the original's `^` was bitwise XOR),
 * 1500–2500 km interpolates between haul models per the myclimate docs,
 * and the cabin-class weights are un-swapped — the myclimate table gives
 * short-haul economy 0.96 / business 1.26 and long-haul economy 0.80 /
 * business 1.54 (lie-flat business claims more of a wide-body's floor);
 * the original had the two pairs exchanged. One knowing simplification:
 * the 1500/2500 km haul cutoffs are applied to great-circle distance
 * before the detour constant, where the doc defines them on x = GCD + DC
 * — negligible either way.
 */

export type Cabin = 'economy' | 'business' | 'first'

const EARTH_RADIUS_KM = 6371.009

const PLF = 0.77 // passenger load factor
const PASSENGER_SHARE = 0.951 // 1 − cargo factor
const EF = 3.15 // kg CO₂ per kg jet fuel, combustion
const P = 0.51 // fuel pre-production ("well-to-tank"), kg CO₂e per kg fuel

// Lee et al. (2021) Table 5, GWP100, per unit of combustion CO₂
const CONTRAIL_PER_CO2 = 0.63
const NOX_OTHER_PER_CO2 = 0.11

const SHORT_HAUL_KM = 1500
const LONG_HAUL_KM = 2500

interface HaulModel {
  seats: number
  detourKm: number
  cabinWeight: Record<Cabin, number>
  a: number
  b: number
  c: number
}

const SHORT_HAUL: HaulModel = {
  seats: 158.44,
  detourKm: 50,
  cabinWeight: { economy: 0.96, business: 1.26, first: 2.4 },
  a: 0.0000387871,
  b: 2.9866,
  c: 1263.42,
}

const LONG_HAUL: HaulModel = {
  seats: 280.39,
  detourKm: 125,
  cabinWeight: { economy: 0.8, business: 1.54, first: 2.4 },
  a: 0.000134576,
  b: 6.1798,
  c: 3446.2,
}

export function greatCircleKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const toRad = Math.PI / 180
  const φ1 = lat1 * toRad
  const φ2 = lat2 * toRad
  const Δλ = (lon2 - lon1) * toRad
  const a =
    (Math.cos(φ2) * Math.sin(Δλ)) ** 2 +
    (Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ)) ** 2
  const b = Math.sin(φ1) * Math.sin(φ2) + Math.cos(φ1) * Math.cos(φ2) * Math.cos(Δλ)
  return Math.atan2(Math.sqrt(a), b) * EARTH_RADIUS_KM
}

/** Total jet fuel for one leg, kg — the myclimate fuel curve, whole aircraft. */
function haulFuelCurve(model: HaulModel, distanceKm: number): number {
  const x = distanceKm + model.detourKm
  return model.a * x ** 2 + model.b * x + model.c
}

/** Jet fuel per passenger for one leg, kg — the myclimate fuel curve, allocated. */
function haulFuelKg(model: HaulModel, distanceKm: number, cabin: Cabin): number {
  return (
    (haulFuelCurve(model, distanceKm) / (model.seats * PLF)) *
    PASSENGER_SHARE *
    model.cabinWeight[cabin]
  )
}

function aircraftFuelKgPerLeg(distanceKm: number): number {
  if (distanceKm <= SHORT_HAUL_KM) return haulFuelCurve(SHORT_HAUL, distanceKm)
  if (distanceKm >= LONG_HAUL_KM) return haulFuelCurve(LONG_HAUL, distanceKm)
  const t = (distanceKm - SHORT_HAUL_KM) / (LONG_HAUL_KM - SHORT_HAUL_KM)
  return (
    (1 - t) * haulFuelCurve(SHORT_HAUL, SHORT_HAUL_KM) +
    t * haulFuelCurve(LONG_HAUL, LONG_HAUL_KM)
  )
}

export function perLegFuelKg(distanceKm: number, cabin: Cabin): number {
  if (distanceKm <= SHORT_HAUL_KM) return haulFuelKg(SHORT_HAUL, distanceKm, cabin)
  if (distanceKm >= LONG_HAUL_KM) return haulFuelKg(LONG_HAUL, distanceKm, cabin)
  const t = (distanceKm - SHORT_HAUL_KM) / (LONG_HAUL_KM - SHORT_HAUL_KM)
  return (
    (1 - t) * haulFuelKg(SHORT_HAUL, SHORT_HAUL_KM, cabin) +
    t * haulFuelKg(LONG_HAUL, LONG_HAUL_KM, cabin)
  )
}

/**
 * Contrail intensity per km flown, by region: Teoh et al. (2024) Table 2,
 * "EFcontrail per flight distance" (×10⁸ J m⁻¹, attributed to the formation
 * location), with bounding boxes (west, south, east, north) from Table S5.
 * The paper's boxes overlap; listing order resolves ties, most specific
 * airspace first. Everywhere unlisted bills at the global mean.
 */
const GLOBAL_EF_PER_KM = 0.164

interface ContrailRegion {
  name: string
  west: number
  south: number
  east: number
  north: number
  efPerKm: number
}

const CONTRAIL_REGIONS: ContrailRegion[] = [
  { name: 'Arctic', west: -180, south: 66.5, east: 180, north: 90, efPerKm: 0.267 },
  { name: 'Europe', west: -12, south: 35, east: 20, north: 60, efPerKm: 0.227 },
  { name: 'China', west: 73.5, south: 18, east: 135, north: 53.5, efPerKm: 0.046 },
  { name: 'India', west: 68, south: 8, east: 97.5, north: 35.5, efPerKm: 0.052 },
  { name: 'East Asia', west: 103, south: 15, east: 150, north: 48, efPerKm: 0.04 },
  { name: 'Southeast Asia', west: 87.5, south: -10, east: 130, north: 20, efPerKm: 0.112 },
  { name: 'USA', west: -126, south: 23, east: -66, north: 50, efPerKm: 0.134 },
  { name: 'North Atlantic', west: -70, south: 40, east: -5, north: 63, efPerKm: 0.39 },
  { name: 'North Pacific', west: 140, south: 35, east: -120, north: 65, efPerKm: 0.146 },
  { name: 'Latin America', west: -85, south: -60, east: -35, north: 15, efPerKm: 0.105 },
  { name: 'Africa & Middle East', west: -20, south: -35, east: 50, north: 40, efPerKm: 0.082 },
]

function pointSkyFactor(latDeg: number, lonDeg: number): number {
  for (const r of CONTRAIL_REGIONS) {
    if (latDeg < r.south || latDeg > r.north) continue
    // A box with west > east (the North Pacific) wraps the antimeridian.
    const inLon =
      r.west <= r.east ? lonDeg >= r.west && lonDeg <= r.east : lonDeg >= r.west || lonDeg <= r.east
    if (inLon) return r.efPerKm / GLOBAL_EF_PER_KM
  }
  return 1
}

const SKY_SAMPLE_KM = 200

/**
 * Mean contrail intensity along the route's great circle, relative to the
 * global average km flown: 1.0 is a typical sky, the North Atlantic corridor
 * ≈2.4, subtropical East Asia ≈0.24.
 */
export function contrailSkyFactor(from: Coordinates, to: Coordinates): number {
  const toRad = Math.PI / 180
  const toDeg = 180 / Math.PI
  const distanceKm = greatCircleKm(from.lat, from.lon, to.lat, to.lon)
  if (distanceKm < 1) return pointSkyFactor(from.lat, from.lon)

  const ax = Math.cos(from.lat * toRad) * Math.cos(from.lon * toRad)
  const ay = Math.cos(from.lat * toRad) * Math.sin(from.lon * toRad)
  const az = Math.sin(from.lat * toRad)
  const bx = Math.cos(to.lat * toRad) * Math.cos(to.lon * toRad)
  const by = Math.cos(to.lat * toRad) * Math.sin(to.lon * toRad)
  const bz = Math.sin(to.lat * toRad)

  const ω = Math.acos(Math.min(1, Math.max(-1, ax * bx + ay * by + az * bz)))
  const sinω = Math.sin(ω)
  // Antipodal endpoints leave the great circle undefined; bill the global mean.
  if (sinω < 1e-9) return 1

  const steps = Math.max(1, Math.ceil(distanceKm / SKY_SAMPLE_KM))
  let sum = 0
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const s1 = Math.sin((1 - t) * ω) / sinω
    const s2 = Math.sin(t * ω) / sinω
    const x = s1 * ax + s2 * bx
    const y = s1 * ay + s2 * by
    const z = s1 * az + s2 * bz
    sum += pointSkyFactor(Math.atan2(z, Math.hypot(x, y)) * toDeg, Math.atan2(y, x) * toDeg)
  }
  return sum / (steps + 1)
}

/** ≈3 m² of September Arctic sea ice lost per tonne of CO₂ (Notz & Stroeve, 2016). */
export const ICE_M2_PER_TONNE = 3

/** Jet A-1 standard density at 15 °C, kg per litre (Measurement Canada VCF tables). */
export const JET_FUEL_KG_PER_LITRE = 0.8

/**
 * Paris-aligned personal allowance for all mobility (car, bus, train,
 * plane), tonnes CO₂e per person per year: the 2030 milestone of the
 * 1.5-Degree Lifestyles technical report (IGES/Aalto/D-mat 2019) —
 * 17% of the 2.5 t/yr footprint target, Annex D Table D.1.
 */
export const TRAVEL_BUDGET_TONNES_PER_YEAR = 0.425

export interface Coordinates {
  lat: number
  lon: number
}

export interface FlightInput {
  from: Coordinates
  to: Coordinates
  cabin: Cabin
  roundTrip: boolean
}

export interface FlightImpact {
  distanceKm: number
  /** The whole bill, tonnes CO₂e at GWP100. */
  tonnesCO2e: number
  /** Combustion CO₂ alone — the line the sea ice answers to. */
  co2Tonnes: number
  /** Jet fuel burned, this ticket's share. */
  fuelKg: number
  /** Fuel pre-production (well-to-tank). */
  wttTonnes: number
  /** Contrail cirrus, expected value for this route's skies (GWP100). */
  contrailTonnes: number
  /** NOx, aerosols and water vapour, net (GWP100). */
  noxOtherTonnes: number
  /** This route's contrail intensity vs. the global average km flown. */
  skyFactor: number
  /** This ticket's share of the whole aircraft's fuel burn (and thus every line). */
  seatShareOfAircraft: number
  /** Whole-aircraft bill for the same itinerary, tonnes CO₂e at GWP100. */
  aircraftTonnesCO2e: number
  iceM2: number
  travelBudgetYears: number
}

export function flightImpact({ from, to, cabin, roundTrip }: FlightInput): FlightImpact {
  const distanceKm = greatCircleKm(from.lat, from.lon, to.lat, to.lon)
  if (distanceKm < 0.5) {
    return {
      distanceKm: 0,
      tonnesCO2e: 0,
      co2Tonnes: 0,
      fuelKg: 0,
      wttTonnes: 0,
      contrailTonnes: 0,
      noxOtherTonnes: 0,
      skyFactor: 1,
      seatShareOfAircraft: 1,
      aircraftTonnesCO2e: 0,
      iceM2: 0,
      travelBudgetYears: 0,
    }
  }
  const legs = roundTrip ? 2 : 1
  const seatShareOfAircraft = perLegFuelKg(distanceKm, cabin) / aircraftFuelKgPerLeg(distanceKm)
  const fuelKg = perLegFuelKg(distanceKm, cabin) * legs
  const skyFactor = contrailSkyFactor(from, to)

  const co2Tonnes = (fuelKg * EF) / 1000
  const wttTonnes = (fuelKg * P) / 1000
  const contrailTonnes = co2Tonnes * CONTRAIL_PER_CO2 * skyFactor
  const noxOtherTonnes = co2Tonnes * NOX_OTHER_PER_CO2
  const tonnesCO2e = co2Tonnes + wttTonnes + contrailTonnes + noxOtherTonnes

  return {
    distanceKm,
    tonnesCO2e,
    co2Tonnes,
    fuelKg,
    wttTonnes,
    contrailTonnes,
    noxOtherTonnes,
    skyFactor,
    seatShareOfAircraft,
    aircraftTonnesCO2e: tonnesCO2e / seatShareOfAircraft,
    iceM2: co2Tonnes * ICE_M2_PER_TONNE,
    travelBudgetYears: tonnesCO2e / TRAVEL_BUDGET_TONNES_PER_YEAR,
  }
}
