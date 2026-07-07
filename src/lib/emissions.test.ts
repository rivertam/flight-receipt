import { describe, expect, test } from 'vitest'
import { contrailSkyFactor, flightImpact, greatCircleKm, perLegFuelKg } from './emissions'

const JFK = { lat: 40.639, lon: -73.779 }
const CDG = { lat: 49.009, lon: 2.554 }
const ARN = { lat: 59.648, lon: 17.929 }
const CPH = { lat: 55.618, lon: 12.656 }
const PEK = { lat: 40.08, lon: 116.585 }
const PVG = { lat: 31.143, lon: 121.805 }
const SIN = { lat: 1.35, lon: 103.994 }
const DXB = { lat: 25.253, lon: 55.364 }
const SYD = { lat: -33.946, lon: 151.177 }
const AKL = { lat: -37.008, lon: 174.792 }

describe('greatCircleKm', () => {
  test('JFK–CDG is ~5834 km', () => {
    expect(greatCircleKm(JFK.lat, JFK.lon, CDG.lat, CDG.lon)).toBeCloseTo(5834, -1)
  })

  test('zero distance for identical points', () => {
    expect(greatCircleKm(JFK.lat, JFK.lon, JFK.lat, JFK.lon)).toBe(0)
  })
})

describe('perLegFuelKg', () => {
  test('is continuous at the short-haul boundary', () => {
    expect(perLegFuelKg(1500, 'economy')).toBeCloseTo(perLegFuelKg(1500.001, 'economy'), 3)
  })

  test('is continuous at the long-haul boundary', () => {
    expect(perLegFuelKg(2500, 'economy')).toBeCloseTo(perLegFuelKg(2499.999, 'economy'), 3)
  })

  test('premium cabins are allocated more of the plane', () => {
    const eco = perLegFuelKg(6000, 'economy')
    const bus = perLegFuelKg(6000, 'business')
    const first = perLegFuelKg(6000, 'first')
    expect(bus).toBeGreaterThan(eco)
    expect(first).toBeGreaterThan(bus)
  })

  test('includes the quadratic term the original site dropped', () => {
    // With the XOR bug the a·x² term vanishes: a 6000 km economy leg
    // allocates ≈145 kg of fuel instead of ≈163 kg.
    const kg = perLegFuelKg(6000, 'economy')
    expect(kg).toBeGreaterThan(155)
    expect(kg).toBeLessThan(175)
  })

  test('cabin weights follow the myclimate table, not the original swap', () => {
    // myclimate 2018 parameter table: short-haul economy 0.96 / business 1.26,
    // long-haul economy 0.80 / business 1.54. The original site had the two
    // pairs exchanged.
    expect(perLegFuelKg(1000, 'business') / perLegFuelKg(1000, 'economy')).toBeCloseTo(
      1.26 / 0.96,
      6,
    )
    expect(perLegFuelKg(6000, 'business') / perLegFuelKg(6000, 'economy')).toBeCloseTo(
      1.54 / 0.8,
      6,
    )
  })
})

describe('contrailSkyFactor', () => {
  test('a route that never leaves one Teoh region gets exactly that intensity', () => {
    // ARN–CPH stays inside the Europe box: 0.227 / 0.164 from Table 2.
    expect(contrailSkyFactor(ARN, CPH)).toBeCloseTo(0.227 / 0.164, 6)
  })

  test('China domestic stays inside the China box', () => {
    expect(contrailSkyFactor(PEK, PVG)).toBeCloseTo(0.046 / 0.164, 6)
  })

  test('the North Atlantic corridor runs contrail-heavy', () => {
    expect(contrailSkyFactor(JFK, CDG)).toBeGreaterThan(1.8)
  })

  test('same distance, different sky: JFK–CDG bills ≳3× SIN–DXB', () => {
    const atlantic = contrailSkyFactor(JFK, CDG)
    const subtropics = contrailSkyFactor(SIN, DXB)
    expect(greatCircleKm(JFK.lat, JFK.lon, CDG.lat, CDG.lon)).toBeCloseTo(
      greatCircleKm(SIN.lat, SIN.lon, DXB.lat, DXB.lon),
      -2,
    )
    expect(atlantic).toBeGreaterThan(3 * subtropics)
  })

  test('unmapped southern airspace bills the global average', () => {
    expect(contrailSkyFactor(SYD, AKL)).toBe(1)
  })
})

describe('flightImpact', () => {
  test('JFK–CDG round trip economy ≈ 2.5 tCO₂e, half of it altitude effects', () => {
    const impact = flightImpact({ from: JFK, to: CDG, cabin: 'economy', roundTrip: true })
    expect(impact.tonnesCO2e).toBeCloseTo(2.5, 1)
    expect(impact.contrailTonnes).toBeGreaterThan(impact.co2Tonnes)
  })

  test('the bill is the sum of its lines', () => {
    const impact = flightImpact({ from: JFK, to: CDG, cabin: 'business', roundTrip: false })
    const sum =
      impact.co2Tonnes + impact.wttTonnes + impact.contrailTonnes + impact.noxOtherTonnes
    expect(impact.tonnesCO2e).toBeCloseTo(sum, 10)
  })

  test('average skies reproduce the official ×1.7 uplift on combustion CO₂', () => {
    // (CO₂ + contrails + NOx & other) / CO₂ = 1.74 at sky factor 1 — the same
    // Lee et al. (2021) Table 5 arithmetic the UK 2025 conversion factors
    // round to 1.7. SYD–AKL flies entirely through unmapped (factor 1) skies.
    const impact = flightImpact({ from: SYD, to: AKL, cabin: 'economy', roundTrip: false })
    expect(impact.skyFactor).toBe(1)
    const uplifted = impact.co2Tonnes + impact.contrailTonnes + impact.noxOtherTonnes
    expect(uplifted / impact.co2Tonnes).toBeCloseTo(1.74, 2)
  })

  test('sea ice answers to combustion CO₂ only, not the CO₂e total', () => {
    const impact = flightImpact({ from: JFK, to: CDG, cabin: 'first', roundTrip: true })
    expect(impact.iceM2).toBeCloseTo(impact.co2Tonnes * 3, 10)
    expect(impact.iceM2).toBeLessThan(impact.tonnesCO2e * 3)
  })

  test('travel allowance is charged the full CO₂e bill', () => {
    const impact = flightImpact({ from: JFK, to: CDG, cabin: 'first', roundTrip: true })
    expect(impact.travelBudgetYears).toBeCloseTo(impact.tonnesCO2e / 0.425, 10)
  })

  test('cabin class scales every line alike — one allocation policy', () => {
    const eco = flightImpact({ from: JFK, to: CDG, cabin: 'economy', roundTrip: false })
    const first = flightImpact({ from: JFK, to: CDG, cabin: 'first', roundTrip: false })
    const ratio = first.co2Tonnes / eco.co2Tonnes // long-haul: 2.4 / 0.8
    expect(ratio).toBeCloseTo(3.0, 6)
    expect(first.contrailTonnes / eco.contrailTonnes).toBeCloseTo(ratio, 6)
    expect(first.wttTonnes / eco.wttTonnes).toBeCloseTo(ratio, 6)
  })

  test('round trip doubles a one-way flight', () => {
    const oneWay = flightImpact({ from: ARN, to: CPH, cabin: 'economy', roundTrip: false })
    const roundTrip = flightImpact({ from: ARN, to: CPH, cabin: 'economy', roundTrip: true })
    expect(roundTrip.tonnesCO2e).toBeCloseTo(oneWay.tonnesCO2e * 2, 10)
  })

  test('a zero-distance trip bills nothing, not the curve constant', () => {
    const impact = flightImpact({ from: JFK, to: JFK, cabin: 'first', roundTrip: true })
    expect(impact.distanceKm).toBe(0)
    expect(impact.tonnesCO2e).toBe(0)
    expect(impact.contrailTonnes).toBe(0)
    expect(impact.iceM2).toBe(0)
    expect(impact.skyFactor).toBe(1)
    expect(impact.aircraftTonnesCO2e).toBe(0)
  })

  test('per-ticket impact is a proportional slice of the whole aircraft', () => {
    const impact = flightImpact({ from: JFK, to: CDG, cabin: 'economy', roundTrip: true })
    expect(impact.seatShareOfAircraft).toBeGreaterThan(0)
    expect(impact.seatShareOfAircraft).toBeLessThan(0.01)
    expect(impact.tonnesCO2e).toBeCloseTo(
      impact.aircraftTonnesCO2e * impact.seatShareOfAircraft,
      10,
    )
    expect(impact.aircraftTonnesCO2e).toBeGreaterThan(impact.tonnesCO2e * 100)
  })
})
