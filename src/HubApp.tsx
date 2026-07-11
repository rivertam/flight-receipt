import { ComparisonScale } from './components/ComparisonScale'
import { SiteHeadline } from './components/SiteHeadline'
import { Sources } from './components/Sources'
import { HUB_DEFAULT_SCALE_KG, MEAT_PATH, PLANES_PATH } from './lib/site'

export function HubApp() {
  return (
    <div className="wrap">
      <header className="hub-head">
        <SiteHeadline />
        <p className="lede">
          One CO2e scale. Each row picks units that fit — so a hamburger can sit next to driving,
          meals, A/C, and ChatGPT without everything collapsing into “a year of…”.
        </p>
        <nav className="hub-nav" aria-label="Leaf tools">
          <a href={PLANES_PATH}>How bad is a flight?</a>
          <a href={MEAT_PATH}>How bad is a burger?</a>
        </nav>
      </header>

      <ComparisonScale
        scaleKg={HUB_DEFAULT_SCALE_KG}
        title="On the scale of one hamburger"
        note="default scale ≈ one US quarter-pound beef patty (~3.7 kg CO2e). Open a leaf to set the scale from a flight or an order."
      />

      <Sources />

      <footer className="site-foot">
        <p>howbad.org — one receipt at a time.</p>
      </footer>
    </div>
  )
}
