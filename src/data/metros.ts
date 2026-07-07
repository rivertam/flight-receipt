/**
 * Multi-airport city groupings and alternate city names for search.
 *
 * The OurAirports `municipality` field is the airport's literal town — EWR is
 * "Newark", IAD is "Dulles", NRT is "Narita" — so searching the city people
 * actually fly to would miss most of a metro area's airports. Each entry here
 * connects a city (and the names people type for it) to its airports.
 *
 * `code` is the IATA metropolitan-area code (NYC, LON, TYO…) or, for cities
 * whose main airport shares its code (BKK, IST…), that shared city code.
 * Groupings follow the IATA city codes as flight-search engines use them. A
 * member with no scheduled service in the current dataset (e.g. KBP) is
 * ignored at index time, so entries may list airports ahead of the data.
 */
export interface Metro {
  /** IATA metropolitan-area or shared city code, when one exists. */
  code?: string
  /** Primary city name; searchable for every member airport. */
  name: string
  /** Alternate names and abbreviations people type. */
  aliases?: string[]
  /** Member airports, by IATA code. */
  airports: string[]
}

export const metros: Metro[] = [
  // North America
  { code: 'NYC', name: 'New York', aliases: ['New York City'], airports: ['JFK', 'EWR', 'LGA', 'SWF'] },
  { code: 'WAS', name: 'Washington', aliases: ['Washington DC', 'DC'], airports: ['IAD', 'DCA', 'BWI'] },
  { code: 'CHI', name: 'Chicago', airports: ['ORD', 'MDW'] },
  { code: 'HOU', name: 'Houston', airports: ['IAH', 'HOU'] },
  { name: 'Los Angeles', aliases: ['LA'], airports: ['LAX', 'BUR', 'LGB', 'SNA', 'ONT'] },
  { name: 'San Francisco', aliases: ['SF', 'Bay Area'], airports: ['SFO', 'OAK', 'SJC'] },
  { code: 'YTO', name: 'Toronto', airports: ['YYZ', 'YTZ'] },
  { code: 'YMQ', name: 'Montreal', airports: ['YUL'] },
  // Latin America
  { code: 'SAO', name: 'São Paulo', airports: ['GRU', 'CGH', 'VCP'] },
  { code: 'RIO', name: 'Rio de Janeiro', airports: ['GIG', 'SDU'] },
  { code: 'BHZ', name: 'Belo Horizonte', airports: ['CNF', 'PLU'] },
  { code: 'BUE', name: 'Buenos Aires', airports: ['EZE', 'AEP'] },
  // Europe
  { code: 'LON', name: 'London', airports: ['LHR', 'LGW', 'LCY', 'STN', 'LTN', 'SEN'] },
  { code: 'PAR', name: 'Paris', airports: ['CDG', 'ORY', 'BVA'] },
  { code: 'MIL', name: 'Milan', aliases: ['Milano'], airports: ['MXP', 'LIN', 'BGY'] },
  { code: 'ROM', name: 'Rome', aliases: ['Roma'], airports: ['FCO', 'CIA'] },
  { code: 'VCE', name: 'Venice', aliases: ['Venezia'], airports: ['VCE', 'TSF'] },
  { name: 'Florence', airports: ['FLR'] }, // municipality is "Firenze"
  { name: 'Munich', aliases: ['München', 'Muenchen'], airports: ['MUC'] },
  { name: 'Cologne', aliases: ['Koeln', 'Bonn'], airports: ['CGN'] }, // municipality is "Köln"
  { name: 'Vienna', aliases: ['Wien'], airports: ['VIE'] },
  { name: 'Prague', aliases: ['Praha'], airports: ['PRG'] },
  { code: 'STO', name: 'Stockholm', airports: ['ARN', 'NYO', 'BMA', 'VST'] },
  { code: 'REK', name: 'Reykjavik', airports: ['KEF', 'RKV'] },
  { code: 'WAW', name: 'Warsaw', aliases: ['Warszawa'], airports: ['WAW', 'WMI'] },
  { code: 'BUH', name: 'Bucharest', aliases: ['Bucuresti'], airports: ['OTP', 'BBU'] },
  { code: 'MOW', name: 'Moscow', aliases: ['Moskva'], airports: ['SVO', 'DME', 'VKO', 'ZIA'] },
  { code: 'IEV', name: 'Kyiv', aliases: ['Kiev'], airports: ['KBP', 'IEV'] },
  { code: 'IST', name: 'Istanbul', airports: ['IST', 'SAW'] },
  { code: 'TCI', name: 'Tenerife', airports: ['TFN', 'TFS'] },
  // Middle East
  { code: 'DXB', name: 'Dubai', airports: ['DXB', 'DWC'] },
  { code: 'THR', name: 'Tehran', airports: ['IKA', 'THR'] },
  // Asia
  { code: 'TYO', name: 'Tokyo', airports: ['HND', 'NRT'] },
  { code: 'OSA', name: 'Osaka', airports: ['KIX', 'ITM', 'UKB'] },
  { code: 'NGO', name: 'Nagoya', airports: ['NGO', 'NKM'] },
  { code: 'SPK', name: 'Sapporo', airports: ['CTS', 'OKD'] },
  { code: 'SEL', name: 'Seoul', airports: ['ICN', 'GMP'] },
  { code: 'BJS', name: 'Beijing', aliases: ['Peking'], airports: ['PEK', 'PKX'] },
  { code: 'SHA', name: 'Shanghai', airports: ['PVG', 'SHA'] },
  { code: 'TPE', name: 'Taipei', airports: ['TPE', 'TSA'] },
  { code: 'JKT', name: 'Jakarta', airports: ['CGK', 'HLP'] },
  { code: 'BKK', name: 'Bangkok', airports: ['BKK', 'DMK'] },
  { name: 'Mumbai', aliases: ['Bombay'], airports: ['BOM'] },
  { name: 'Chennai', aliases: ['Madras'], airports: ['MAA'] },
  { name: 'Kolkata', aliases: ['Calcutta'], airports: ['CCU'] },
  { name: 'Ho Chi Minh City', aliases: ['Saigon'], airports: ['SGN'] },
  { name: 'Guangzhou', aliases: ['Canton'], airports: ['CAN'] },
  { name: 'Yangon', aliases: ['Rangoon'], airports: ['RGN'] },
  // Oceania
  { code: 'MEL', name: 'Melbourne', airports: ['MEL', 'AVV'] },
]
