// Name matching between public/reach.json and the atlases. Pure data, no imports, so
// scripts/reach-names.test.mjs can load it straight from Node.

/** reach.json country name -> world-atlas (Natural Earth 110m) `properties.name`. Only names that differ. */
export const COUNTRY_ALIASES: Record<string, string> = {
  'United States': 'United States of America',
  USA: 'United States of America',
  'United States of America': 'United States of America',
  UK: 'United Kingdom',
  'Great Britain': 'United Kingdom',
  England: 'United Kingdom',
  Scotland: 'United Kingdom',
  Wales: 'United Kingdom',
  'Northern Ireland': 'United Kingdom',
  'State of Palestine': 'Palestine',
  'Palestinian Territories': 'Palestine',
  'West Bank': 'Palestine',
  Gaza: 'Palestine',
  'Republic of China': 'Taiwan',
  "People's Republic of China": 'China',
  PRC: 'China',
  'United Republic of Tanzania': 'Tanzania',
  'Republic of Ireland': 'Ireland',
  Holland: 'Netherlands',
  'The Netherlands': 'Netherlands',
  'South Korea': 'South Korea',
  Korea: 'South Korea',
  'Republic of Korea': 'South Korea',
  'Viet Nam': 'Vietnam',
  'Russian Federation': 'Russia',
  Türkiye: 'Turkey',
  Turkiye: 'Turkey',
  'Czech Republic': 'Czechia',
  'North Macedonia': 'Macedonia',
  Eswatini: 'eSwatini',
  Swaziland: 'eSwatini',
  'Ivory Coast': "Côte d'Ivoire",
  "Cote d'Ivoire": "Côte d'Ivoire",
  'Democratic Republic of the Congo': 'Dem. Rep. Congo',
  DRC: 'Dem. Rep. Congo',
  'Republic of the Congo': 'Congo',
  'Central African Republic': 'Central African Rep.',
  'South Sudan': 'S. Sudan',
  'Bosnia and Herzegovina': 'Bosnia and Herz.',
  'Dominican Republic': 'Dominican Rep.',
  'Equatorial Guinea': 'Eq. Guinea',
  'Solomon Islands': 'Solomon Is.',
  Burma: 'Myanmar',
  UAE: 'United Arab Emirates',
  'East Timor': 'Timor-Leste',
  'The Bahamas': 'Bahamas',
  'The Gambia': 'Gambia',
  'Western Sahara': 'W. Sahara',
};

/** Places missing from the 110m atlas (or too small to see on it) get a dot at [lng, lat]. */
export const COUNTRY_MARKERS: Record<string, [number, number]> = {
  'Hong Kong': [114.17, 22.32],
  Singapore: [103.82, 1.35],
  Macau: [113.54, 22.2],
  Bahrain: [50.56, 26.07],
  Malta: [14.38, 35.94],
  Mauritius: [57.55, -20.35],
  Maldives: [73.22, 3.2],
  Barbados: [-59.54, 13.19],
  Andorra: [1.52, 42.51],
  Monaco: [7.42, 43.74],
  Liechtenstein: [9.55, 47.17],
  'San Marino': [12.46, 43.94],
  Seychelles: [55.45, -4.68],
  'Saint Lucia': [-60.98, 13.91],
  Grenada: [-61.68, 12.12],
  Tonga: [-175.2, -21.18],
  Samoa: [-172.1, -13.76],
};

/** reach.json state name -> us-atlas `properties.name`. Only names that differ. */
export const STATE_ALIASES: Record<string, string> = {
  'Washington DC': 'District of Columbia',
  'Washington, DC': 'District of Columbia',
  'Washington D.C.': 'District of Columbia',
  DC: 'District of Columbia',
};

export type CountryMatch = { shape: string } | { marker: [number, number] } | null;

/** A reach.json country as an atlas shape name, a dot marker, or null when we can't place it. */
export function matchCountry(name: string, atlasNames: Set<string>): CountryMatch {
  const n = name.trim();
  const alias = COUNTRY_ALIASES[n] ?? n;
  if (COUNTRY_MARKERS[n]) return { marker: COUNTRY_MARKERS[n] };
  if (atlasNames.has(alias)) return { shape: alias };
  return null;
}

export const matchState = (name: string) => STATE_ALIASES[name.trim()] ?? name.trim();

/** Countries stat: confirmed non-US countries, plus the US once any US state is confirmed (never counted twice). */
export function countConfirmedCountries(countries: string[], states: string[]): number {
  const isUS = (c: string) => COUNTRY_ALIASES[c.trim()] === 'United States of America';
  return countries.filter((c) => !isUS(c)).length + (states.length > 0 || countries.some(isUS) ? 1 : 0);
}
