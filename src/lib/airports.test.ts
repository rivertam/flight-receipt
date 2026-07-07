import { describe, expect, test } from 'vitest'
import { findAirport, searchAirports } from './airports'
import { metros } from '../data/metros'

const codes = (q: string) => searchAirports(q).map((a) => a.iata)

describe('searchAirports metro areas', () => {
  test('NYC lists all New York airports, biggest first', () => {
    expect(codes('NYC').slice(0, 3)).toEqual(['JFK', 'EWR', 'LGA'])
    expect(codes('nyc')).toContain('SWF')
  })

  test('a metro city name reaches airports whose municipality differs', () => {
    expect(codes('new york')).toContain('EWR') // municipality "Newark"
    expect(codes('tokyo').slice(0, 2)).toEqual(['HND', 'NRT']) // "Narita"
    expect(codes('washington').slice(0, 3)).toEqual(['IAD', 'BWI', 'DCA']) // "Dulles", "Baltimore"
    expect(codes('milan').slice(0, 3)).toEqual(['MXP', 'BGY', 'LIN']) // "Ferno", "Orio al Serio", "Segrate"
    expect(codes('taipei')).toContain('TPE') // "Taoyuan"
    expect(codes('bucharest')).toContain('OTP') // "Otopeni"
  })

  test('metro codes and abbreviations resolve', () => {
    expect(codes('was').slice(0, 3)).toEqual(['IAD', 'BWI', 'DCA'])
    expect(codes('dc').slice(0, 3)).toEqual(['IAD', 'BWI', 'DCA'])
    expect(codes('washington d.c.').slice(0, 3)).toEqual(['IAD', 'BWI', 'DCA'])
    expect(codes('la').slice(0, 5).sort()).toEqual(['BUR', 'LAX', 'LGB', 'ONT', 'SNA'])
    expect(codes('la')[0]).toBe('LAX')
    expect(codes('sf').slice(0, 3).sort()).toEqual(['OAK', 'SFO', 'SJC'])
  })

  test('a partially typed metro code already surfaces the metro', () => {
    expect(codes('ny')[0]).toBe('JFK')
  })

  test('aliases map old and local names to the city', () => {
    expect(codes('saigon')[0]).toBe('SGN')
    expect(codes('bombay')[0]).toBe('BOM')
    expect(codes('münchen')[0]).toBe('MUC')
    expect(codes('praha')[0]).toBe('PRG')
  })

  test('an exactly typed airport code still wins over its metro', () => {
    expect(codes('sha').slice(0, 2)).toEqual(['SHA', 'PVG'])
    expect(codes('hou').slice(0, 2)).toEqual(['HOU', 'IAH'])
    expect(codes('jfk')[0]).toBe('JFK')
  })

  test('direct municipality matches are unaffected', () => {
    expect(codes('newark')[0]).toBe('EWR')
    expect(codes('narita')[0]).toBe('NRT')
  })

  test('typing "london" puts all six LON airports above London, Ontario', () => {
    const top = searchAirports('london').slice(0, 6)
    expect(top.every((a) => a.country === 'United Kingdom')).toBe(true)
  })

  test('fuzzy matching reaches metro members too', () => {
    const result = codes('new yrok')
    expect(result).toContain('JFK')
    expect(result).toContain('EWR')
  })

  test('separator-only queries return nothing', () => {
    expect(searchAirports('-')).toEqual([])
    expect(searchAirports('...')).toEqual([])
  })

  test('every metro references real dataset airports', () => {
    // Listed but currently without scheduled service in airports.json; a data
    // refresh that restores one should fail here so it gets removed.
    const notInDataset = new Set(['PLU', 'KBP', 'IEV'])
    for (const metro of metros) {
      for (const code of metro.airports) {
        expect(code).toMatch(/^[A-Z]{3}$/)
        if (!notInDataset.has(code)) {
          expect(findAirport(code), `${metro.name}: ${code}`).toBeDefined()
        }
      }
    }
  })
})
