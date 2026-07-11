import { ComparisonScale } from './components/ComparisonScale'
import { SiteHeadline } from './components/SiteHeadline'
import { parisYearSubject } from './lib/paris-budget'
import { HUB_DEFAULT_SCALE_KG, MEAT_PATH, PLANES_PATH } from './lib/site'

export function HubApp() {
  const subject = parisYearSubject()
  return (
    <div className="wrap">
      <header className="hub-head">
        <SiteHeadline />
        <p className="lede">
          One person’s 2030 1.5 °C year on one bar — then ordinary life, and what you’d give up to
          match it.
        </p>
        <nav className="hub-nav" aria-label="Leaf tools">
          <a href={PLANES_PATH}>How bad is a flight?</a>
          <a href={MEAT_PATH}>How bad is a burger?</a>
        </nav>
      </header>

      <ComparisonScale
        scaleKg={HUB_DEFAULT_SCALE_KG}
        subject={subject}
        title="A Paris-aligned year"
        note="stacked slices are indicative domain shares of ≈2.5 t/yr; rows compare the whole year; chips rewrite a row into a make-up story"
      />

      <footer className="site-foot">
        <p>howbad.org — one receipt at a time.</p>
      </footer>
    </div>
  )
}
