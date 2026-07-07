// Builds src/data/airports.json from the public-domain OurAirports dataset.
// Usage: bun run scripts/build-airports.ts [path/to/airports.csv] [path/to/countries.csv] [path/to/runways.csv]
// Without args, downloads fresh CSVs from davidmegginson.github.io/ourairports-data.

const AIRPORTS_URL = 'https://davidmegginson.github.io/ourairports-data/airports.csv'
const COUNTRIES_URL = 'https://davidmegginson.github.io/ourairports-data/countries.csv'
const RUNWAYS_URL = 'https://davidmegginson.github.io/ourairports-data/runways.csv'

type Row = Record<string, string>

function parseCsv(text: string): Row[] {
  const rows: string[][] = []
  let field = ''
  let row: string[] = []
  let inQuotes = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else {
          inQuotes = false
        }
      } else {
        field += ch
      }
    } else if (ch === '"') {
      inQuotes = true
    } else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      field = ''
      if (row.length > 1 || row[0] !== '') rows.push(row)
      row = []
    } else {
      field += ch
    }
  }
  if (field !== '' || row.length > 0) {
    row.push(field)
    rows.push(row)
  }
  const header = rows[0]
  return rows.slice(1).map((r) => Object.fromEntries(header.map((h, i) => [h, r[i] ?? ''])))
}

async function load(url: string, localPath?: string): Promise<string> {
  if (localPath) return await Bun.file(localPath).text()
  const res = await fetch(url)
  if (!res.ok) throw new Error(`Failed to fetch ${url}: ${res.status}`)
  return await res.text()
}

const [airportsArg, countriesArg, runwaysArg] = Bun.argv.slice(2)
const airportsCsv = await load(AIRPORTS_URL, airportsArg)
const countriesCsv = await load(COUNTRIES_URL, countriesArg)
const runwaysCsv = await load(RUNWAYS_URL, runwaysArg)

const countryName = new Map(countriesCsv ? parseCsv(countriesCsv).map((c) => [c.code, c.name]) : [])

// Runway count and longest-runway length are the best size proxy in the
// OurAirports data (it carries no passenger-traffic numbers).
const runwayStats = new Map<string, { count: number; maxLenFt: number }>()
for (const r of parseCsv(runwaysCsv)) {
  if (r.closed === '1') continue
  const stats = runwayStats.get(r.airport_ident) ?? { count: 0, maxLenFt: 0 }
  stats.count++
  stats.maxLenFt = Math.max(stats.maxLenFt, parseInt(r.length_ft, 10) || 0)
  runwayStats.set(r.airport_ident, stats)
}

const sizeBase: Record<string, number> = { large_airport: 60, medium_airport: 25, small_airport: 0 }

// Higher = more significant airport; used only to break ties between equally
// good text matches in the client-side search.
function weight(a: Row): number {
  const rw = runwayStats.get(a.ident) ?? { count: 0, maxLenFt: 0 }
  return Math.round(
    sizeBase[a.type] + Math.min(rw.count, 6) * 4 + (Math.min(rw.maxLenFt, 14000) / 14000) * 20,
  )
}

const airports = parseCsv(airportsCsv)
  .filter(
    (a) =>
      a.scheduled_service === 'yes' &&
      a.iata_code?.length === 3 &&
      a.type in sizeBase &&
      a.latitude_deg !== '' &&
      a.longitude_deg !== '',
  )
  .map((a) => ({
    iata: a.iata_code,
    name: a.name,
    city: (a.municipality || a.name).replace(/\s*\(.*\)\s*$/, ''),
    country: countryName.get(a.iso_country) ?? a.iso_country,
    lat: Math.round(parseFloat(a.latitude_deg) * 1000) / 1000,
    lon: Math.round(parseFloat(a.longitude_deg) * 1000) / 1000,
    weight: weight(a),
  }))
  .sort((a, b) => b.weight - a.weight || a.city.localeCompare(b.city))

const seen = new Set<string>()
const deduped = airports.filter((a) => (seen.has(a.iata) ? false : (seen.add(a.iata), true)))

const outPath = new URL('../src/data/airports.json', import.meta.url).pathname
await Bun.write(outPath, JSON.stringify(deduped))
console.log(`Wrote ${deduped.length} airports to ${outPath}`)
