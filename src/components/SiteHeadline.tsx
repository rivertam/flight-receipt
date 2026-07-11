interface SiteHeadlineProps {
  /** Fills the blank; omit on the hub for an empty underscore slot. */
  blank?: string
}

export function SiteHeadline({ blank }: SiteHeadlineProps) {
  const filled = Boolean(blank)

  return (
    <h1 className="site-headline">
      How bad is a{' '}
      <span
        className={`headline-blank${filled ? ' headline-blank--filled' : ''}`}
        aria-label={filled ? blank : 'blank'}
      >
        {filled ? blank : <span aria-hidden="true">_____</span>}
      </span>
      ?
    </h1>
  )
}
