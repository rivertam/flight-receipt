import airportsJson from '../data/airports.json'

export interface Airport {
  iata: string
  name: string
  city: string
  country: string
  lat: number
  lon: number
  rank: number
}

export const airports = airportsJson as Airport[]

const byIata = new Map(airports.map((a) => [a.iata, a]))

export function findAirport(iata: string): Airport | undefined {
  return byIata.get(iata.toUpperCase())
}

function fold(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
}

interface Indexed {
  airport: Airport
  city: string
  name: string
  iata: string
}

const index: Indexed[] = airports.map((airport) => ({
  airport,
  city: fold(airport.city),
  name: fold(airport.name),
  iata: airport.iata.toLowerCase(),
}))

export function searchAirports(query: string, limit = 8): Airport[] {
  const q = fold(query.trim())
  if (q.length === 0) return []

  const scored: { airport: Airport; score: number }[] = []
  for (const entry of index) {
    let score = -1
    if (entry.iata === q) score = 0
    else if (entry.city.startsWith(q)) score = 1
    else if (entry.name.startsWith(q)) score = 2
    else if (q.length >= 3 && (entry.city.includes(q) || entry.name.includes(q))) score = 3
    if (score >= 0) scored.push({ airport: entry.airport, score })
  }

  return scored
    .sort(
      (x, y) =>
        x.score - y.score ||
        x.airport.rank - y.airport.rank ||
        x.airport.city.localeCompare(y.airport.city),
    )
    .slice(0, limit)
    .map((s) => s.airport)
}
