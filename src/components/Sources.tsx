interface Source {
  anchor: string
  kicker: string
  title: string
  url: string
}

const SOURCES: Source[] = [
  {
    anchor: 'myclimate',
    kicker: 'Emissions model',
    title: 'myclimate flight calculator methodology (2018 parameters, archived)',
    url: 'https://web.archive.org/web/20200812003135/https://www.myclimate.org/fileadmin/user_upload/myclimate_-_home/01_Information/01_About_myclimate/09_Calculation_principles/Documents/myclimate-flight-calculator-documentation_EN.pdf',
  },
  {
    anchor: 'seaice',
    kicker: 'Arctic sea ice',
    title: 'Notz & Stroeve (2016): ~3 m² of September sea ice lost per tonne of CO₂',
    url: 'https://www.science.org/doi/10.1126/science.aag2345',
  },
  {
    anchor: 'seaice-guardian',
    kicker: 'Arctic sea ice, explained',
    title: 'The Guardian on the sea-ice figure and what it means',
    url: 'https://www.theguardian.com/environment/2016/nov/03/your-carbon-footprint-destroys-30-square-metres-of-arctic-sea-ice-a-year',
  },
  {
    anchor: 'budgets',
    kicker: 'Paris-aligned budgets',
    title: '1.5-Degree Lifestyles report (Aalto University / IGES): per-person targets',
    url: 'https://www.aalto.fi/en/department-of-design/15-degrees-lifestyles',
  },
  {
    anchor: 'cars',
    kicker: 'Driving footprints',
    title: 'US EPA: greenhouse gas emissions from a typical passenger vehicle',
    url: 'https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle',
  },
  {
    anchor: 'diets',
    kicker: 'Diet footprints',
    title: 'Scarborough et al. (2014): dietary emissions of meat-eaters, vegetarians and vegans',
    url: 'https://link.springer.com/article/10.1007/s10584-014-1169-1',
  },
  {
    anchor: 'items',
    kicker: 'Everyday item footprints',
    title: 'Berners-Lee, “How Bad Are Bananas?” — footprints of bottles, bags, straws',
    url: 'https://en.wikipedia.org/wiki/How_Bad_Are_Bananas%3F',
  },
  {
    anchor: 'ai-openai',
    kicker: 'AI query energy',
    title: 'OpenAI / Sam Altman (2025): the average ChatGPT query uses ≈0.34 Wh',
    url: 'https://blog.samaltman.com/the-gentle-singularity',
  },
  {
    anchor: 'ai-google',
    kicker: 'AI query emissions',
    title: 'Google (2025): a median Gemini text prompt measures 0.24 Wh, 0.03 g CO₂e',
    url: 'https://cloud.google.com/blog/products/infrastructure/measuring-the-environmental-impact-of-ai-inference',
  },
  {
    anchor: 'damages',
    kicker: 'Carbon fee benchmark',
    title: 'US EPA (2023): social cost of CO₂, $190/t central — the fee level damages imply',
    url: 'https://www.epa.gov/environmental-economics/scghg',
  },
  {
    anchor: 'why-ice',
    kicker: 'Why sea ice matters',
    title: 'NSIDC: quick facts on Arctic sea ice',
    url: 'https://nsidc.org/learn/parts-cryosphere/sea-ice',
  },
  {
    anchor: 'albedo',
    kicker: 'Albedo feedback',
    title: 'NASA Earth Observatory: the Arctic is absorbing more sunlight',
    url: 'https://earthobservatory.nasa.gov/images/84930/the-arctic-is-absorbing-more-sunlight',
  },
  {
    anchor: 'credit-trf',
    kicker: 'Original site credit',
    title: 'Thomson Reuters Foundation (2019, via Euronews): Shame Plane and its creator',
    url: 'https://www.euronews.com/2019/08/08/flight-shame-website-spells-out-emissions-toll-on-global-climate',
  },
  {
    anchor: 'credit-fastco',
    kicker: 'Original site credit',
    title: 'Fast Company (2019): the designer behind Shame Plane',
    url: 'https://www.fastcompany.com/90378092/this-site-will-show-you-exactly-how-ashamed-you-should-be-of-flying',
  },
  {
    anchor: 'airports',
    kicker: 'Airport data',
    title: 'OurAirports open data (public domain)',
    url: 'https://ourairports.com/data/',
  },
]

export function Sources() {
  return (
    <section className="section" id="sources">
      <h2>Sources &amp; method</h2>
      <p className="about-copy">
        Flight Receipt is an independent revival of{' '}
        <a href="https://web.archive.org/web/2020/https://shameplane.com/">Shame Plane</a>{' '}
        (2019–2024), the small site that made this calculation famous. Reporting at the time — the{' '}
        <a href="https://www.euronews.com/2019/08/08/flight-shame-website-spells-out-emissions-toll-on-global-climate">
          Thomson Reuters Foundation
        </a>{' '}
        and{' '}
        <a href="https://www.fastcompany.com/90378092/this-site-will-show-you-exactly-how-ashamed-you-should-be-of-flying">
          Fast Company
        </a>{' '}
        — credits Stockholm web and typeface designer <strong>Victor Muller</strong>, who built it
        as a personal project about his own flying; the site signed off with a link to his studio
        page,{' '}
        <a href="https://web.archive.org/web/20210127130235/https://grafikprogram.com/">
          Grafik + Program
        </a>
        . This version keeps his data and sources, fixes two calculation bugs, and retires the
        shame: it’s a bill, not a verdict. No affiliation, no funding, nothing for sale.
      </p>
      <div className="sources-grid">
        {SOURCES.map((s) => (
          <a
            className="source-card"
            key={s.anchor}
            id={`src-${s.anchor}`}
            href={s.url}
            target="_blank"
            rel="noreferrer"
          >
            <span className="src-kicker">{s.kicker}</span>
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
            for non-CO₂ warming at altitude and fuel pre-production.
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
            precise physical prediction.
          </li>
          <li>
            Travel allowance: the 1.5-Degree Lifestyles targets leave roughly 0.425 tCO₂e per
            person per year for all mobility. “Travel allowance used” divides this flight by that
            number.
          </li>
          <li>
            The comparison chart uses absolute activity footprints, never savings against an
            assumed baseline. Per unit: gas car ≈0.40 kg/mi and a typical 11,500-mile year (EPA);
            EV ≈0.11 kg/mi on the average US grid (fueleconomy.gov); meals from Scarborough et
            al. 2014 daily diet footprints at 3 meals/day — average (medium meat) ≈1.9 kg,
            vegetarian ≈1.3 kg, vegan ≈1 kg per meal; food waste ≈0.34 kg per meal (FAO-based);
            central A/C ≈1.1 kg/hour (≈3 kWh at ≈0.37 kg/kWh); half-liter bottle ≈110 g and straw
            ≈1.5 g (Berners-Lee). All order-of-magnitude by design.
          </li>
          <li>
            AI queries: OpenAI puts the average ChatGPT query at ≈0.34 Wh — ≈0.13 g CO₂e at the
            US grid average, the figure used here. Google’s measured median for a Gemini text
            prompt is lower still (0.24 Wh, 0.03 g CO₂e market-based). Either way, a year of
            heavy chatbot use is invisible next to a flight.
          </li>
          <li>
            The carbon-fee line prices this flight’s CO₂e at the US EPA’s central social cost of
            carbon, $190 per tonne (2020 dollars, 2% discount rate) — roughly what an effective
            carbon fee would add to the fare. No such fee is charged on airfare today.
          </li>
        </ul>
      </details>
    </section>
  )
}
