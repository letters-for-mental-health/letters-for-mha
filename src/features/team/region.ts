const ALIASES: Record<string, string> = { norcal: 'NorCal', socal: 'SoCal', 'bay area': 'Bay Area' };

/** One canonical spelling per region: trim, collapse spaces, known alias, else Title Case. */
export function normalizeRegion(raw: string | null | undefined): string | undefined {
  const s = (raw ?? '').trim().replace(/\s+/g, ' ');
  if (!s) return undefined;
  const k = s.toLowerCase();
  return ALIASES[k] ?? k.replace(/(^|[\s-])(\p{L})/gu, (_, sep: string, c: string) => sep + c.toUpperCase());
}

export type Tier = 'city' | 'region' | 'state' | 'country';

/** Display order of director tiers, top to bottom. Reorder this one array to flip the page. */
export const TIER_ORDER: Tier[] = ['city', 'region', 'state', 'country'];

export const TIER_NAME: Record<Tier, string> = { city: 'City', region: 'Regional', state: 'State', country: 'Country' };

const STATES = [
  'Alabama:AL', 'Alaska:AK', 'Arizona:AZ', 'Arkansas:AR', 'California:CA', 'Colorado:CO', 'Connecticut:CT', 'Delaware:DE',
  'Florida:FL', 'Georgia:GA', 'Hawaii:HI', 'Idaho:ID', 'Illinois:IL', 'Indiana:IN', 'Iowa:IA', 'Kansas:KS', 'Kentucky:KY',
  'Louisiana:LA', 'Maine:ME', 'Maryland:MD', 'Massachusetts:MA', 'Michigan:MI', 'Minnesota:MN', 'Mississippi:MS', 'Missouri:MO',
  'Montana:MT', 'Nebraska:NE', 'Nevada:NV', 'New Hampshire:NH', 'New Jersey:NJ', 'New Mexico:NM', 'New York:NY',
  'North Carolina:NC', 'North Dakota:ND', 'Ohio:OH', 'Oklahoma:OK', 'Oregon:OR', 'Pennsylvania:PA', 'Rhode Island:RI',
  'South Carolina:SC', 'South Dakota:SD', 'Tennessee:TN', 'Texas:TX', 'Utah:UT', 'Vermont:VT', 'Virginia:VA', 'Washington:WA',
  'West Virginia:WV', 'Wisconsin:WI', 'Wyoming:WY', 'District of Columbia:DC', 'Washington DC:DC',
].flatMap((s) => s.toLowerCase().split(':'));

const REGIONS = [
  'socal', 'norcal', 'bay area', 'east coast', 'west coast', 'midwest', 'south', 'southwest', 'southeast', 'northeast',
  'pacific northwest', 'new england', 'mid-atlantic', 'great lakes', 'central valley', 'central coast', 'inland empire',
  'gulf coast', 'rocky mountains', 'great plains', 'tri-state area', 'southern california', 'northern california',
];

// Every country/territory name the browser knows (Intl, ~250 ISO codes), plus common short forms.
const AZ = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const regionNames = new Intl.DisplayNames(['en'], { type: 'region', fallback: 'none' });
const COUNTRIES = new Set(
  [...AZ].flatMap((a) => [...AZ].map((b) => regionNames.of(a + b)))
    .filter((n): n is string => !!n && n !== 'United States')
    .concat(['UK', 'UAE', 'Palestine', 'South Korea', 'North Korea', 'Hong Kong', 'Macau', 'Ivory Coast', 'Czech Republic', 'Turkey', 'Russia', 'Vietnam', 'Taiwan'])
    .map((c) => c.toLowerCase()),
);

/** Drop a pasted "Director of " prefix ("Director Of East Dublin" -> "East Dublin"). */
export const cleanRegion = (r: string) => r.replace(/^director\s+of\s+/i, '').trim();

// States outside the US that directors type on their own, with the country to show beside them.
// ponytail: Australian states only (Victoria, for Georgia); add provinces here as directors sign up.
const INTL_STATES: Record<string, string> = {
  victoria: 'Australia', 'new south wales': 'Australia', queensland: 'Australia',
  'south australia': 'Australia', 'western australia': 'Australia', tasmania: 'Australia',
};

/** "victoria", "victoria, australia" or "victoria (australia)" -> "Australia"; undefined if not a known non-US state. */
function intlStateCountry(k: string): string | undefined {
  const [place, rest = ''] = k.split(/\s*[,(]\s*/, 2);
  const country = INTL_STATES[place];
  return country && (!rest || rest.replace(/\)\s*$/, '') === country.toLowerCase()) ? country : undefined;
}

/** Region as shown under a director: a non-US state gets its country ("Victoria" -> "Victoria, Australia"). */
export function placeLabel(region: string): string {
  const r = cleanRegion(region);
  const country = intlStateCountry(r.toLowerCase());
  return country ? `${r.split(/\s*[,(]/)[0]}, ${country}` : r;
}

/** Sort a normalized region into a tier: US state, known multi-state/sub-state region, non-US country, else city. */
export function tierOf(region: string | null | undefined): Tier | undefined {
  const k = cleanRegion(region ?? '').toLowerCase();
  if (!k) return undefined;
  if (STATES.includes(k) || intlStateCountry(k)) return 'state';
  if (REGIONS.includes(k)) return 'region';
  if (COUNTRIES.has(k)) return 'country';
  return 'city';
}
