import { SOURCES, sourceNumber } from '../lib/sources'
import { useSourcesOptional } from './SourcesProvider'

export function Cite({ id }: { id: string }) {
  const n = sourceNumber(id)
  const title = `Source ${n}: ${SOURCES[n - 1].title}`
  const sources = useSourcesOptional()

  function handleClick(e: React.MouseEvent<HTMLAnchorElement>) {
    if (!sources) return
    e.preventDefault()
    window.history.replaceState(null, '', `#src-${id}`)
    sources.openSources(id)
  }

  return (
    <sup className="cite">
      <a href={`#src-${id}`} title={title} aria-label={title} onClick={handleClick}>
        {n}
      </a>
    </sup>
  )
}
