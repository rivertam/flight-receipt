import { describe, expect, test } from 'vitest'
import { flightImpact, greatCircleKm, perLegKg } from './emissions'

const JFK = { lat: 40.639, lon: -73.779 }
const CDG = { lat: 49.009, lon: 2.554 }
const ARN = { lat: 59.648, lon: 17.929 }
const CPH = { lat: 55.618, lon: 12.656 }

describe('greatCircleKm', () => {
  test('JFK–CDG is ~5834 km', () => {
    expect(greatCircleKm(JFK.lat, JFK.lon, CDG.lat, CDG.lon)).toBeCloseTo(5834, -1)
  })

  test('zero distance for identical points', () => {
    expect(greatCircleKm(JFK.lat, JFK.lon, JFK.lat, JFK.lon)).toBe(0)
  })
})

describe('perLegKg', () => {
  test('is continuous at the short-haul boundary', () => {
    expect(perLegKg(1500, 'economy')).toBeCloseTo(perLegKg(1500.001, 'economy'), 3)
  })

  test('is continuous at the long-haul boundary', () => {
    expect(perLegKg(2500, 'economy')).toBeCloseTo(perLegKg(2499.999, 'economy'), 3)
  })

  test('premium cabins emit more than economy', () => {
    const eco = perLegKg(6000, 'economy')
    const bus = perLegKg(6000, 'business')
    const first = perLegKg(6000, 'first')
    expect(bus).toBeGreaterThan(eco)
    expect(first).toBeGreaterThan(bus)
  })

  test('includes the quadratic term the original site dropped', () => {
    // With the XOR bug, a 6000 km economy leg came out ≈ 1160 kg
    // (matching press coverage of the original site). The corrected
    // formula adds the a·x² term back.
    const kg = perLegKg(6000, 'economy')
    expect(kg).toBeGreaterThan(1250)
    expect(kg).toBeLessThan(1450)
  })
})

describe('flightImpact', () => {
  test('JFK–CDG round trip economy ≈ 2.6 tCO₂e', () => {
    const impact = flightImpact({ from: JFK, to: CDG, cabin: 'economy', roundTrip: true })
    expect(impact.tonnesCO2e).toBeCloseTo(2.6, 1)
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
    expect(impact.iceM2).toBe(0)
    expect(impact.damagesUsd).toBe(0)
  })

  test('derived externalities scale from tonnes', () => {
    const impact = flightImpact({ from: JFK, to: CDG, cabin: 'first', roundTrip: true })
    expect(impact.iceM2).toBeCloseTo(impact.tonnesCO2e * 3, 10)
    expect(impact.travelBudgetYears).toBeCloseTo(impact.tonnesCO2e / 0.425, 10)
    expect(impact.damagesUsd).toBeCloseTo(impact.tonnesCO2e * 190, 10)
  })
})
