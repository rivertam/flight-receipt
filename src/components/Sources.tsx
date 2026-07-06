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
    kicker: 'Carbon budgets',
    title: '1.5-Degree Lifestyles report (Aalto University / IGES): per-person targets',
    url: 'https://www.aalto.fi/en/department-of-design/15-degrees-lifestyles',
  },
  {
    anchor: 'damages',
    kicker: 'Price of damages',
    title: 'US EPA (2023): social cost of carbon, $190 per tonne CO₂ (central, 2% discount rate)',
    url: 'https://www.epa.gov/environmental-economics/scghg',
  },
  {
    anchor: 'lifestyle',
    kicker: 'Lifestyle changes',
    title: 'Wynes & Nicholas (2017): the climate mitigation gap',
    url: 'https://iopscience.iop.org/article/10.1088/1748-9326/aa7541',
  },
  {
    anchor: 'diets',
    kicker: 'Diet footprints',
    title: 'BBC: the carbon footprint of different diets',
    url: 'https://www.bbc.com/news/science-environment-19496674',
  },
  {
    anchor: 'transport',
    kicker: 'Transport emissions',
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
        This is an independent project with no affiliation, no funding, and nothing for sale — no
        offsets, no upsells. It revives{' '}
        <a href="https://web.archive.org/web/2020/https://shameplane.com/">Shame Plane</a> (2019),
        built in Stockholm by Victor Müller of Grafik + Program, keeping its data and sources while
        retiring the shame: this is a bill, not a verdict. Numbers are estimates — the sources are
        here so you can check the math.
      </p>
      <div className="sources-grid">
        {SOURCES.map((s) => (
          <a className="source-card" key={s.anchor} id={`src-${s.anchor}`} href={s.url} target="_blank" rel="noreferrer">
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
            long-haul curve, and in between the two are linearly interpolated. The result includes
            a ×2 multiplier for non-CO₂ warming effects at altitude and fuel pre-production.
          </li>
          <li>
            Two corrections to the original Shame Plane implementation: its <code>a·x²</code> term
            was silently dropped by a JavaScript operator bug (<code>^</code> is XOR, not power),
            which understated long-haul flights by roughly 10–15%, and it used a hard 2,000 km
            cutoff instead of the documented interpolation. Numbers here are therefore slightly
            higher than the original site showed.
          </li>
          <li>
            Arctic sea ice: 3 m² of September sea-ice loss per tonne of CO₂ (Notz &amp; Stroeve,
            Science, 2016). Applied to the full CO₂e figure, so treat it as an illustration of
            scale, not a precise physical prediction.
          </li>
          <li>
            Travel allowance: the 1.5-Degree Lifestyles targets allot roughly 0.425 tCO₂e per
            person per year for all car and air travel. “Years used” divides this flight by that
            allowance.
          </li>
          <li>
            Climate damages: the US EPA’s central social cost of carbon, $190 per tonne (2020
            dollars, 2% discount rate), applied to the full CO₂e including non-CO₂ effects — a
            round-number estimate of harm priced into no ticket.
          </li>
        </ul>
      </details>
    </section>
  )
}
