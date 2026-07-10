export interface Source {
  anchor: string
  kicker: string
  title: string
  url: string
}

/**
 * Ordered by first appearance on the page; the array index + 1 is the
 * citation number shown in superscripts and on the source cards.
 */
export const SOURCES: Source[] = [
  {
    anchor: 'myclimate',
    kicker: 'Fuel model',
    title: 'myclimate flight calculator methodology (2015 document, in force through 2018, archived): fuel per passenger, CO₂ and well-to-tank rates',
    url: 'https://web.archive.org/web/20181121123919/https://www.myclimate.org/fileadmin/user_upload/myclimate_-_home/01_Information/01_About_myclimate/09_Calculation_principles/Documents/myclimate-flight-calculator-documentation_EN.pdf',
  },
  {
    anchor: 'lee2021',
    kicker: 'Altitude effects',
    title: 'Lee et al. (2021): aviation’s non-CO₂ forcing — contrail cirrus ≈0.63× and NOx & aerosols ≈0.11× the CO₂ at GWP100 (Table 5)',
    url: 'https://www.sciencedirect.com/science/article/pii/S1352231020305689',
  },
  {
    anchor: 'defra2025',
    kicker: 'The 100-year clock',
    title: 'UK Government GHG Conversion Factors 2025 (methodology, §8.43–8.45): the ×1.7 altitude uplift on aviation CO₂, GWP100, after Lee et al.',
    url: 'https://assets.publishing.service.gov.uk/media/6846b0870392ed9b784c0187/2025-GHG-CF-methodology-paper.pdf',
  },
  {
    anchor: 'teoh2024',
    kicker: 'Contrail geography',
    title: 'Teoh et al. (2024): contrail forcing per km flown, by region (Table 2) — and the ≈2.7% of flights behind 80% of it',
    url: 'https://acp.copernicus.org/articles/24/6071/2024/',
  },
  {
    anchor: 'seaice',
    kicker: 'Arctic sea ice',
    title: 'Notz & Stroeve (2016): ~3 m² of September sea ice lost per tonne of CO₂',
    url: 'https://www.science.org/doi/10.1126/science.aag2345',
  },
  {
    anchor: 'jetfuel-density',
    kicker: 'Fuel density',
    title: 'Measurement Canada, Volume Correction Factors — Jet A/A-1 (Table 54B): standard density 800 kg/m³ at 15 °C',
    url: 'https://www.ic.gc.ca/eic/site/mc-mc.nsf/vwapj/VCF_JetA.pdf/$file/VCF_JetA.pdf',
  },
  {
    anchor: 'budgets',
    kicker: '1.5 °C, per person',
    title: '1.5-Degree Lifestyles technical report (IGES / Aalto / D-mat, 2019): per-person footprint targets; the mobility split is Annex D, Table D.1',
    url: 'https://www.iges.or.jp/en/publication_documents/pub/technicalreport/en/6719/15_Degree_Lifestyles_MainReport.pdf',
  },
  {
    anchor: 'paris',
    kicker: 'The treaty',
    title: 'UNFCCC: the Paris Agreement — “well below 2 °C,” pursuing 1.5 °C',
    url: 'https://unfccc.int/process-and-meetings/the-paris-agreement',
  },
  {
    anchor: 'parisview',
    kicker: 'What scientists expect',
    title: 'The Guardian (2024): survey of IPCC authors — only 6% expect the 1.5 °C limit to hold',
    url: 'https://www.theguardian.com/environment/article/2024/may/08/world-scientists-climate-failure-survey-global-temperature',
  },
  {
    anchor: 'consensus',
    kicker: 'The consensus',
    title: 'NASA: 97%+ of publishing climate scientists agree humans are warming the planet',
    url: 'https://science.nasa.gov/climate-change/scientific-consensus/',
  },
  {
    anchor: 'cars',
    kicker: 'Gas car footprints',
    title: 'US EPA: greenhouse gas emissions from a typical passenger vehicle',
    url: 'https://www.epa.gov/greenvehicles/greenhouse-gas-emissions-typical-passenger-vehicle',
  },
  {
    anchor: 'ev',
    kicker: 'EV footprints',
    title: 'US DOE (AFDC): emissions from electric vehicles on the U.S. grid',
    url: 'https://afdc.energy.gov/vehicles/electric-emissions',
  },
  {
    anchor: 'diets',
    kicker: 'Diet footprints',
    title: 'Scarborough et al. (2014): dietary emissions of meat-eaters, vegetarians and vegans',
    url: 'https://link.springer.com/article/10.1007/s10584-014-1169-1',
  },
  {
    anchor: 'meat',
    kicker: 'Meat footprints',
    title: 'Poore & Nemecek (2018), Science: per-food footprints — beef, poultry and the rest',
    url: 'https://www.science.org/doi/10.1126/science.aaq0216',
  },
  {
    anchor: 'heller',
    kicker: 'US burger LCA',
    title:
      'Heller & Keoleian (2018), University of Michigan CSS18-10: US quarter-pound beef patty ~3.7 kg CO2e cradle-to-distribution (Thoma et al. beef)',
    url: 'https://css.umich.edu/sites/default/files/publication/CSS18-10.pdf',
  },
  {
    anchor: 'heating',
    kicker: 'Home heating',
    title: 'US EIA: Residential Energy Consumption Survey — household natural gas use',
    url: 'https://www.eia.gov/consumption/residential/',
  },
  {
    anchor: 'heatpump',
    kicker: 'The electric swap',
    title: 'US DOE: heat pump systems — several times more efficient than combustion heat',
    url: 'https://www.energy.gov/energysaver/heat-pump-systems',
  },
  {
    anchor: 'fashion',
    kicker: 'Fast fashion',
    title: 'UNEP: putting the brakes on fast fashion — the industry’s climate share',
    url: 'https://www.unep.org/news-and-stories/story/putting-brakes-fast-fashion',
  },
  {
    anchor: 'jeans',
    kicker: 'One pair of jeans',
    title: 'Levi Strauss & Co. (2015): lifecycle assessment of the 501 — ≈33 kg CO₂e',
    url: 'https://www.levistrauss.com/wp-content/uploads/2015/03/Full-LCA-Results-Deck-FINAL.pdf',
  },
  {
    anchor: 'pirg',
    kicker: 'The 53-garment year',
    title: 'US PIRG (2024): the average American buys ≈53 new items of clothing a year',
    url: 'https://pirg.org/articles/how-many-clothes-are-too-many/',
  },
  {
    anchor: 'foodwaste',
    kicker: 'Food waste',
    title: 'FAO: Food Wastage Footprint — the climate cost of uneaten food',
    url: 'https://www.fao.org/4/i3347e/i3347e.pdf',
  },
  {
    anchor: 'compost',
    kicker: 'Composting',
    title: 'US EPA (2023): quantifying methane emissions from landfilled food waste',
    url: 'https://www.epa.gov/land-research/quantifying-methane-emissions-landfilled-food-waste',
  },
  {
    anchor: 'grid',
    kicker: 'Grid intensity',
    title: 'US EIA: CO₂ emitted per kilowatt-hour of U.S. electricity',
    url: 'https://www.eia.gov/tools/faqs/faq.php?id=74&t=11',
  },
  {
    anchor: 'items',
    kicker: 'Everyday item footprints',
    title: 'Berners-Lee, “How Bad Are Bananas? The Carbon Footprint of Everything” (rev. ed. 2020, Profile Books) — bottles, lattes, showers',
    url: 'https://profilebooks.com/work/how-bad-are-bananas/',
  },
  {
    anchor: 'straw-lca',
    kicker: 'Plastic straws',
    title: 'Lifecycle studies of disposable straws: ≈1.5 g CO₂e per polypropylene straw',
    url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC8897272/',
  },
  {
    anchor: 'soda',
    kicker: 'Soda footprints',
    title: 'Carbon Trust × Coca-Cola LCA (2009): a 330 ml can of Diet Coke ≈ 150 g CO₂e',
    url: 'https://trellis.net/article/canned-diet-coke-offers-smaller-carbon-footprint/',
  },
  {
    anchor: 'phone',
    kicker: 'One new phone',
    title: 'Apple product environmental reports: ≈70 kg CO₂e per flagship iPhone',
    url: 'https://www.apple.com/environment/',
  },
  {
    anchor: 'streaming',
    kicker: 'Streaming video',
    title: 'Carbon Trust (2021): the carbon impact of video streaming — ≈55 g CO₂e/hour',
    url: 'https://www.carbontrust.com/our-work-and-impact/guides-reports-and-tools/carbon-impact-of-video-streaming',
  },
  {
    anchor: 'ai-openai',
    kicker: 'AI query energy',
    title: 'OpenAI / Sam Altman (2025), company figure: the average ChatGPT query uses ≈0.34 Wh',
    url: 'https://blog.samaltman.com/the-gentle-singularity',
  },
  {
    anchor: 'ai-google',
    kicker: 'AI query emissions',
    title: 'Google (2025), company figure: a median Gemini text prompt measures 0.24 Wh, 0.03 g CO₂e',
    url: 'https://cloud.google.com/blog/products/infrastructure/measuring-the-environmental-impact-of-ai-inference',
  },
  {
    anchor: 'ai-agent',
    kicker: 'Agentic coding energy',
    title: 'Couch (2026): electricity use of AI coding agents — Claude per-token energy back-figured from billing rates, anchored to Epoch AI’s GPT-4o measurement',
    url: 'https://simonpcouch.com/blog/2026-01-20-cc-impact/',
  },
  {
    anchor: 'ai-epoch',
    kicker: 'The per-query anchor',
    title: 'Epoch AI (2025): how much energy does ChatGPT use? — ≈0.3 Wh per GPT-4o query, ≈1 second of one H100 at ≈1,050 W',
    url: 'https://epoch.ai/gradient-updates/how-much-energy-does-chatgpt-use',
  },
  {
    anchor: 'seaice-guardian',
    kicker: 'Arctic sea ice, explained',
    title: 'The Guardian on the sea-ice figure and what it means',
    url: 'https://www.theguardian.com/environment/2016/nov/03/your-carbon-footprint-destroys-30-square-metres-of-arctic-sea-ice-a-year',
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
    url: 'https://science.nasa.gov/earth/earth-observatory/the-arctic-is-absorbing-more-sunlight-84930',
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

export function sourceNumber(anchor: string): number {
  const index = SOURCES.findIndex((s) => s.anchor === anchor)
  if (index === -1) throw new Error(`Unknown source anchor: ${anchor}`)
  return index + 1
}
