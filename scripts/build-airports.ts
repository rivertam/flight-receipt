// Builds src/data/airports.json from the public-domain OurAirports dataset.
// Usage: bun run scripts/build-airports.ts [path/to/airports.csv] [path/to/countries.csv]
// Without args, downloads fresh CSVs from davidmegginson.github.io/ourairports-data.

const AIRPORTS_URL = 'https://davidmegginson.github.io/ourairports-data/airports.csv'
const COUNTRIES_URL = 'https://davidmegginson.github.io/ourairports-data/countries.csv'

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

const [airportsArg, countriesArg] = Bun.argv.slice(2)
const airportsCsv = await load(AIRPORTS_URL, airportsArg)
const countriesCsv = await load(COUNTRIES_URL, countriesArg)

const countryName = new Map(countriesCsv ? parseCsv(countriesCsv).map((c) => [c.code, c.name]) : [])

const sizeRank: Record<string, number> = { large_airport: 0, medium_airport: 1, small_airport: 2 }

const airports = parseCsv(airportsCsv)
  .filter(
    (a) =>
      a.scheduled_service === 'yes' &&
      a.iata_code?.length === 3 &&
      a.type in sizeRank &&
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
    rank: sizeRank[a.type],
  }))
  .sort((a, b) => a.rank - b.rank || a.city.localeCompare(b.city))

const seen = new Set<string>()
const deduped = airports.filter((a) => (seen.has(a.iata) ? false : (seen.add(a.iata), true)))

const outPath = new URL('../src/data/airports.json', import.meta.url).pathname
await Bun.write(outPath, JSON.stringify(deduped))
console.log(`Wrote ${deduped.length} airports to ${outPath}`)
