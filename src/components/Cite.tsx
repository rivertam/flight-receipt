import { SOURCES, sourceNumber } from '../lib/sources'

export function Cite({ id }: { id: string }) {
  const n = sourceNumber(id)
  const title = `Source ${n}: ${SOURCES[n - 1].title}`
  return (
    <sup className="cite">
      <a href={`#src-${id}`} title={title} aria-label={title}>
        {n}
      </a>
    </sup>
  )
}
