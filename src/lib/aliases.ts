/**
 * Path aliases that should redirect to a canonical leaf.
 * Used by the Vite dev/preview middleware and mirrored in public/_redirects.
 */
export const PATH_ALIASES: ReadonlyArray<{ from: string; to: string }> = [
  { from: '/flights', to: '/are/planes/' },
  { from: '/are/flights', to: '/are/planes/' },
  { from: '/is/a-flight', to: '/are/planes/' },
  { from: '/is/a-plane', to: '/are/planes/' },
  { from: '/are/hamburgers', to: '/is/meat/?type=hamburgers' },
]

/** Normalize path for alias lookup (strip trailing slash except root). */
export function normalizeAliasPath(pathname: string): string {
  if (pathname.length > 1 && pathname.endsWith('/')) return pathname.slice(0, -1)
  return pathname
}

/**
 * Resolve an inbound pathname (+ optional query) to a redirect Location, or null.
 * Preserves the inbound query; for hamburgers, ensures type=hamburgers.
 */
export function resolveAliasRedirect(
  pathname: string,
  search = '',
): string | null {
  const path = normalizeAliasPath(pathname)

  // /flights/* → /are/planes/*
  if (path.startsWith('/flights/')) {
    const rest = path.slice('/flights'.length)
    return appendSearch(`/are/planes${rest}`, search, null)
  }

  const alias = PATH_ALIASES.find((a) => a.from === path)
  if (!alias) return null

  return appendSearch(
    alias.to,
    search,
    path === '/are/hamburgers' ? { type: 'hamburgers' } : null,
  )
}

function appendSearch(
  destPathWithOptionalQuery: string,
  inboundSearch: string,
  forceParams: Record<string, string> | null,
): string {
  const dest = new URL(destPathWithOptionalQuery, 'http://local')
  const inbound = new URLSearchParams(
    inboundSearch.startsWith('?') ? inboundSearch.slice(1) : inboundSearch,
  )
  for (const [k, v] of inbound) {
    if (!dest.searchParams.has(k)) dest.searchParams.set(k, v)
  }
  if (forceParams) {
    for (const [k, v] of Object.entries(forceParams)) {
      dest.searchParams.set(k, v)
    }
  }
  const qs = dest.searchParams.toString()
  return qs ? `${dest.pathname}?${qs}` : dest.pathname
}
