import { SOURCES } from '../lib/sources'
import { Cite } from './Cite'

export function Sources() {
  return (
    <section className="section" id="sources">
      <h2>Check the math</h2>
      <p className="section-sub">
        Every small blue number on this page lands on one of the numbered cards below; click one
        and the matching card lights up. Each card links out to the primary source.
      </p>
      <p className="about-copy">
        Flight Receipt is an independent revival of{' '}
        <a href="https://web.archive.org/web/2020/https://shameplane.com/">Shame Plane</a>{' '}
        (2019–2024), the small site that made this calculation famous. Reporting at the time —
        the Thomson Reuters Foundation <Cite id="credit-trf" /> and Fast Company{' '}
        <Cite id="credit-fastco" /> — credits Stockholm web and typeface designer{' '}
        <strong>Victor Muller</strong>, who built it as a personal project about his own flying;
        the site signed off with a link to his studio page,{' '}
        <a href="https://web.archive.org/web/20210127130235/https://grafikprogram.com/">
          Grafik + Program
        </a>
        . This version keeps his data and sources, fixes two calculation bugs (an operator typo
        that silently dropped the distance-squared term, and a hard model cutoff where the
        documentation interpolates), and retires the shame: it’s a bill, not a verdict. No
        affiliation, no funding, nothing for sale.
      </p>
      <div className="sources-grid">
        {SOURCES.map((s, i) => (
          <a
            className="source-card"
            key={s.anchor}
            id={`src-${s.anchor}`}
            href={s.url}
            target="_blank"
            rel="noreferrer"
          >
            <span className="src-top">
              <span className="src-kicker">{s.kicker}</span>
              <span className="src-num">{i + 1}</span>
            </span>
            <span className="src-title">{s.title}</span>
          </a>
        ))}
      </div>
      <details className="methodology">
        <summary>How the numbers are computed</summary>
        <ul>
          <li>
            Per-passenger emissions follow the myclimate flight formula{' '}
            <code>E = (a·x² + b·x + c) / (S·PLF) · (1−CF) · CW · (EF·M + P)</code>, where{' '}
            <code>x</code> is great-circle distance plus a detour constant (50 km short-haul /
            125 km long-haul). Flights under 1,500 km use the short-haul curve, over 2,500 km the
            long-haul curve, linearly interpolated between. The result includes a ×2 multiplier
            for non-CO₂ warming at altitude and fuel pre-production. <Cite id="myclimate" />
          </li>
          <li>
            The headline is CO₂-<em>equivalent</em>, not CO₂: the ×2 multiplier for non-CO₂
            warming (contrails, NOx at altitude) sits mid-range of published estimates (≈1.7–3);
            the CO₂ alone is about half the printed figure. The sea-ice line applies a
            per-tonne-of-CO₂ coefficient to the full CO₂e figure — treating altitude effects as
            if they were CO₂ — so read it as honest scale, not lab precision. The 2018
            parameters are kept from the original site; fleets have grown somewhat more
            efficient since, so per-seat numbers likely run slightly high.
          </li>
          <li>
            Two corrections to the original Shame Plane implementation: its <code>a·x²</code> term
            was silently dropped by a JavaScript operator bug (<code>^</code> is XOR, not power),
            understating long-haul flights by roughly 10–15%, and it used a hard 2,000 km cutoff
            instead of the documented interpolation. Numbers here run slightly higher than the
            original site’s.
          </li>
          <li>
            Arctic sea ice: 3 m² of September sea-ice loss per tonne of CO₂ (Notz &amp; Stroeve,
            Science, 2016), applied to the full CO₂e figure — an illustration of scale, not a
            precise physical prediction. <Cite id="seaice" />
          </li>
          <li>
            Travel allowance: the 1.5-Degree Lifestyles targets leave roughly 0.425 tCO₂e per
            person per year for all mobility. “Travel allowance used” divides this flight by that
            number. <Cite id="budgets" />
          </li>
          <li>
            The comparison chart draws each year as a stacked bar: the slices are what a named
            cut removes (vegan vs. an average diet, EV vs. gas, compost vs. landfill), and the
            khaki floor is what no cut touches. The dashed line is this flight, and its label
            quotes the flight in that row’s own units — of each row’s candidate units, the page
            prefers whichever rounds most honestly to a friendly number, with near-ties broken
            by a seed derived from the flight, so different flights get quoted in different
            currencies; the data table lists every candidate exactly. Per unit: gas
            car ≈0.40 kg/mi and a typical
            11,500-mile year{' '}
            <Cite id="cars" />; EV ≈0.11 kg/mi on the average US grid <Cite id="ev" />; meals
            from Scarborough et al. 2014 daily diet footprints at 3 meals/day — average (medium
            meat) ≈1.9 kg, vegetarian ≈1.3 kg, vegan ≈1 kg per meal <Cite id="diets" />; food
            waste ≈0.34 kg per meal <Cite id="foodwaste" />; composting credits ≈¼ of that — the
            landfill-methane slice per EPA — since the emissions from growing the food are
            already spent <Cite id="compost" />; central A/C ≈1.1 kg/hour (≈3 kWh at
            the ≈0.37 kg/kWh grid average) <Cite id="grid" />; half-liter bottle ≈110 g and straw
            ≈1.5 g <Cite id="items" />; a 330 ml can of Diet Coke ≈150 g per the Carbon Trust’s
            lifecycle assessment with Coca-Cola <Cite id="soda" />; a quarter-pound hamburger
            ≈3.6 kg and a whole rotisserie chicken ≈6 kg, from Poore &amp; Nemecek’s per-food
            footprints <Cite id="meat" />; a gas-furnace winter ≈2 t (≈380 therms at ≈5.3 kg
            each <Cite id="heating" />), with a heat pump’s share of the same warmth as the
            floor <Cite id="heatpump" />; a new garment ≈10 kg and ≈53 of them in an average
            year <Cite id="fashion" />, a pair of jeans ≈33 kg <Cite id="jeans" />; a large
            latte ≈340 g against black coffee’s ≈21 g <Cite id="items" />; a flagship phone
            ≈70 kg, mostly manufacturing <Cite id="phone" />; streaming ≈55 g per hour{' '}
            <Cite id="streaming" />. All order-of-magnitude by design.
          </li>
          <li>
            AI queries: OpenAI puts the average ChatGPT query at ≈0.34 Wh — ≈0.13 g CO₂e at the
            US grid average, the figure used here. <Cite id="ai-openai" /> Google’s measured
            median for a Gemini text prompt is lower still (0.24 Wh, 0.03 g CO₂e market-based).{' '}
            <Cite id="ai-google" /> Both numbers are company-reported and exclude model
            training; the chart deliberately uses the higher of the two. Either way, a year of
            heavy chatbot use is invisible next to a flight.
          </li>
          <li>
            “Externalities billed separately” is the literal situation, not just a joke: a web
            of postwar aviation treaties keeps fuel for international flights effectively
            untaxed, so no carbon price reaches an international fare today.
          </li>
        </ul>
      </details>
    </section>
  )
}
