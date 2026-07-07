import airportsJson from '../data/airports.json'
import { metros } from '../data/metros'

export interface Airport {
  iata: string
  name: string
  city: string
  country: string
  lat: number
  lon: number
  /** Size proxy from runway data; higher = more significant airport. */
  weight: number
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
    .replace(/[^\p{L}\p{N}\s/-]/gu, '')
}

interface Indexed {
  airport: Airport
  city: string
  cityWords: string[]
  nameWords: string[]
  iata: string
  /** Folded metro names/codes this airport answers to, e.g. "nyc", "new york". */
  aliases: string[]
  aliasWordLists: string[][]
}

const index: Indexed[] = airports.map((airport) => {
  const city = fold(airport.city)
  return {
    airport,
    city,
    cityWords: city.split(/[\s/-]+/),
    nameWords: fold(airport.name).split(/[\s/-]+/),
    iata: airport.iata.toLowerCase(),
    aliases: [],
    aliasWordLists: [],
  }
})

const indexByIata = new Map(index.map((e) => [e.iata, e]))
for (const metro of metros) {
  const aliases = [metro.name, ...(metro.aliases ?? [])]
  if (metro.code) aliases.push(metro.code)
  const folded = aliases.map(fold)
  const wordLists = folded.map((a) => a.split(/[\s/-]+/))
  for (const code of metro.airports) {
    const entry = indexByIata.get(code.toLowerCase())
    if (!entry) continue // no scheduled service in the current dataset
    entry.aliases.push(...folded)
    entry.aliasWordLists.push(...wordLists)
  }
}

/** True when `word` is within one edit (insert/delete/replace/adjacent swap) of `token`. */
function withinOneEdit(token: string, word: string): boolean {
  if (Math.abs(token.length - word.length) > 1) return false
  let i = 0
  while (i < token.length && i < word.length && token[i] === word[i]) i++
  if (i === token.length && i === word.length) return true
  if (token.length === word.length) {
    if (token[i] === word[i + 1] && token[i + 1] === word[i]) {
      return token.slice(i + 2) === word.slice(i + 2)
    }
    return token.slice(i + 1) === word.slice(i + 1)
  }
  const [shorter, longer] = token.length < word.length ? [token, word] : [word, token]
  return shorter.slice(i) === longer.slice(i + 1)
}

/** Every query token must prefix-match (or, for tokens of 4+ chars, fuzzily match) a distinct word. */
function tokensMatchWords(tokens: string[], words: string[]): { exact: boolean } | null {
  const used = new Set<number>()
  let exact = true
  for (const token of tokens) {
    let found = -1
    for (let w = 0; w < words.length; w++) {
      if (!used.has(w) && words[w].startsWith(token)) {
        found = w
        break
      }
    }
    if (found < 0 && token.length >= 4) {
      for (let w = 0; w < words.length; w++) {
        if (!used.has(w) && withinOneEdit(token, words[w].slice(0, token.length))) {
          found = w
          exact = false
          break
        }
      }
    }
    if (found < 0) return null
    used.add(found)
  }
  return { exact }
}

function matchQuality(entry: Indexed, q: string, tokens: string[]): number {
  if (entry.iata === q) return 100
  let quality = 0
  // A full metro name/code ("nyc", "washington dc") beats partial-IATA and
  // plain city matches but never an exactly typed airport code.
  if (entry.aliases.includes(q)) quality = 92
  else if (entry.iata.startsWith(q)) quality = 70

  const cityMatch = tokensMatchWords(tokens, entry.cityWords)
  if (cityMatch) {
    const base = entry.city.startsWith(tokens[0]) ? 70 : 62
    quality = Math.max(quality, cityMatch.exact ? base : base - 30)
  }
  for (const words of entry.aliasWordLists) {
    const aliasMatch = tokensMatchWords(tokens, words)
    if (aliasMatch) {
      const base = words[0].startsWith(tokens[0]) ? 70 : 62
      quality = Math.max(quality, aliasMatch.exact ? base : base - 30)
    }
  }
  const nameMatch = tokensMatchWords(tokens, entry.nameWords)
  if (nameMatch) quality = Math.max(quality, nameMatch.exact ? 55 : 28)

  if (quality === 0 && q.length >= 3 && (entry.city.includes(q) || entry.nameWords.join(' ').includes(q))) {
    quality = 20
  }
  return quality
}

export function searchAirports(query: string, limit = 8): Airport[] {
  const q = fold(query.trim())
  if (q.length === 0) return []
  const tokens = q.split(/[\s/-]+/).filter(Boolean)
  if (tokens.length === 0) return []

  const scored: { airport: Airport; quality: number }[] = []
  for (const entry of index) {
    const quality = matchQuality(entry, q, tokens)
    if (quality > 0) scored.push({ airport: entry.airport, quality })
  }

  return scored
    .sort(
      (x, y) =>
        y.quality - x.quality ||
        y.airport.weight - x.airport.weight ||
        x.airport.city.localeCompare(y.airport.city),
    )
    .slice(0, limit)
    .map((s) => s.airport)
}
