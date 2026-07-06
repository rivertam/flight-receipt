/**
 * Flight emissions per the myclimate flight calculator methodology (2018
 * parameter set, as used by shameplane.com), with two corrections to the
 * original site's implementation:
 *
 * 1. The quadratic term is actually squared. The original computed `a*x^2`
 *    in JavaScript, where `^` is bitwise XOR — silently dropping the
 *    quadratic term and underestimating long-haul flights by ~10–15%.
 * 2. Distances between 1500 and 2500 km interpolate linearly between the
 *    short-haul and long-haul models, as the myclimate documentation
 *    specifies, instead of a hard cutoff at 2000 km.
 *
 * E_kg = ((a·x² + b·x + c) / (S · PLF)) · (1 − CF) · CW · (EF · M + P)
 * where x = great-circle distance + detour constant.
 */

export type Cabin = 'economy' | 'business' | 'first'

const EARTH_RADIUS_KM = 6371.009

const PLF = 0.77 // passenger load factor
const PASSENGER_SHARE = 0.951 // 1 − cargo factor
const EF = 3.15 // kg CO₂ per kg jet fuel
const P = 0.51 // fuel pre-production, kg CO₂e per kg fuel
const M = 2 // multiplier for non-CO₂ effects at altitude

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
  cabinWeight: { economy: 0.8, business: 1.54, first: 2.4 },
  a: 0.0000387871,
  b: 2.9866,
  c: 1263.42,
}

const LONG_HAUL: HaulModel = {
  seats: 280.39,
  detourKm: 125,
  cabinWeight: { economy: 0.96, business: 1.26, first: 2.4 },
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

function haulKg(model: HaulModel, distanceKm: number, cabin: Cabin): number {
  const x = distanceKm + model.detourKm
  const fuelCurve = model.a * x ** 2 + model.b * x + model.c
  return (
    (fuelCurve / (model.seats * PLF)) * PASSENGER_SHARE * model.cabinWeight[cabin] * (EF * M + P)
  )
}

export function perLegKg(distanceKm: number, cabin: Cabin): number {
  if (distanceKm <= SHORT_HAUL_KM) return haulKg(SHORT_HAUL, distanceKm, cabin)
  if (distanceKm >= LONG_HAUL_KM) return haulKg(LONG_HAUL, distanceKm, cabin)
  const t = (distanceKm - SHORT_HAUL_KM) / (LONG_HAUL_KM - SHORT_HAUL_KM)
  return (1 - t) * haulKg(SHORT_HAUL, SHORT_HAUL_KM, cabin) + t * haulKg(LONG_HAUL, LONG_HAUL_KM, cabin)
}

/** ≈3 m² of September Arctic sea ice lost per tonne of CO₂ (Notz & Stroeve, 2016). */
export const ICE_M2_PER_TONNE = 3

/**
 * Paris-aligned personal carbon allowance for all car + air travel,
 * tonnes CO₂e per person per year (1.5-Degree Lifestyles, Aalto/IGES).
 */
export const TRAVEL_BUDGET_TONNES_PER_YEAR = 0.425

/** US EPA (2023) central social cost of carbon, USD per tonne CO₂ (2% discount rate). */
export const SOCIAL_COST_USD_PER_TONNE = 190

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
  tonnesCO2e: number
  iceM2: number
  travelBudgetYears: number
  damagesUsd: number
}

export function flightImpact({ from, to, cabin, roundTrip }: FlightInput): FlightImpact {
  const distanceKm = greatCircleKm(from.lat, from.lon, to.lat, to.lon)
  if (distanceKm < 0.5) {
    return { distanceKm: 0, tonnesCO2e: 0, iceM2: 0, travelBudgetYears: 0, damagesUsd: 0 }
  }
  const legs = roundTrip ? 2 : 1
  const tonnesCO2e = (perLegKg(distanceKm, cabin) * legs) / 1000
  return {
    distanceKm,
    tonnesCO2e,
    iceM2: tonnesCO2e * ICE_M2_PER_TONNE,
    travelBudgetYears: tonnesCO2e / TRAVEL_BUDGET_TONNES_PER_YEAR,
    damagesUsd: tonnesCO2e * SOCIAL_COST_USD_PER_TONNE,
  }
}
