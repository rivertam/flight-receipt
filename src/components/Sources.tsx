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
    anchor: 'lifestyle',
    kicker: 'Year-long efforts',
    title: 'Wynes & Nicholas (2017): the climate mitigation gap',
    url: 'https://iopscience.iop.org/article/10.1088/1748-9326/aa7541',
  },
  {
    anchor: 'items',
    kicker: 'Everyday item footprints',
    title: 'Berners-Lee, “How Bad Are Bananas?” — footprints of burgers, bottles, bags',
    url: 'https://en.wikipedia.org/wiki/How_Bad_Are_Bananas%3F',
  },
  {
    anchor: 'damages',
    kicker: 'Carbon fee benchmark',
    title: 'US EPA (2023): social cost of CO₂, $190/t central — the fee level damages imply',
    url: 'https://www.epa.gov/environmental-economics/scghg',
  },
  {
    anchor: 'transport',
    kicker: 'Per-km car emissions',
    title: 'EEA: CO₂ emissions from passenger transport',
    url: 'https://www.eea.europa.eu/media/infographics/carbon-dioxide-emissions-from-passenger-transport/view',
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
            Year-long efforts use Wynes &amp; Nicholas central estimates (car-free 2.4 t/yr — the
            original site used a lower 1.33 t figure; EV swap 1.15; plant-based 0.8; cold-wash +
            line-dry 0.46; recycling 0.21). Carpooling is taken as half of a 30 km/day commute
            (EEA per-km car emissions); composting from EPA landfill-methane factors (~0.1 t/yr
            for a typical household).
          </li>
          <li>
            Everyday items, order-of-magnitude per Berners-Lee and US grid-average electricity:
            straw ≈1.5 g, plastic bag ≈10 g, half-liter bottle ≈110 g, cheeseburger ≈3 kg, hour of
            central air conditioning ≈1.1 kg (≈3 kWh at ≈0.37 kg/kWh).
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
