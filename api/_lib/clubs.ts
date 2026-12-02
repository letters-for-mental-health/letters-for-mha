// Shared sheet-sync lib: clubs (sync-clubs), people (sync-people) and image sniffing.
// Used by api/**, scripts/sync-*.mjs and scripts/*.test.mjs.
// Keep this file free of relative imports and non-erasable TS (enums, namespaces):
// Node imports it directly via native type stripping, Vercel compiles it.
import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { readFile } from 'node:fs/promises'

/** RFC 4180-ish: quoted fields, "" escapes, commas/newlines inside quotes, CRLF. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = []
  let row: string[] = []
  let field = ''
  let quoted = false
  const src = text.replace(/^﻿/, '')
  for (let i = 0; i < src.length; i++) {
    const c = src[i]
    if (quoted) {
      if (c === '"' && src[i + 1] === '"') { field += '"'; i++ }
      else if (c === '"') quoted = false
      else field += c
    } else if (c === '"') quoted = true
    else if (c === ',') { row.push(field); field = '' }
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && src[i + 1] === '\n') i++
      row.push(field); rows.push(row); row = []; field = ''
    } else field += c
  }
  if (field !== '' || row.length) { row.push(field); rows.push(row) }
  return rows.filter((r) => r.some((f) => f.trim() !== ''))
}

export type ClubRow = {
  sheet_key: string
  name: string
  school: string | null
  city: string | null
  state: string | null
  lat: number | null
  lng: number | null
  member_count: number
  active: boolean
  /** Form sheet: the "Where is your organization based?" answer as typed. Null for the simple sheet. */
  location_raw: string | null
}

export const slug = (s: string) =>
  s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const normHeader = (h: string) => h.trim().toLowerCase().replace(/[\s-]+/g, '_')
/** Blank = active; no/n/false/0/inactive = hidden. */
const isActive = (v: string) => !['no', 'n', 'false', '0', 'inactive'].includes(v.trim().toLowerCase())
const ALIASES: Record<string, string> = { club: 'club_name', name: 'club_name', member_count: 'members', latitude: 'lat', longitude: 'lng', lon: 'lng' }

function num(v: string | undefined): number | null {
  if (v == null || v.trim() === '') return null
  const n = Number(v.replace(/,/g, ''))
  return Number.isFinite(n) ? n : null
}

/** Maps CSV rows (first row = headers) to clubs. Rows missing club_name or school are skipped. */
export function rowsToClubs(rows: string[][]): { clubs: ClubRow[]; skipped: number } {
  const [header, ...body] = rows
  if (!header) return { clubs: [], skipped: 0 }
  const keys = header.map((h) => ALIASES[normHeader(h)] ?? normHeader(h))
  const byKey = new Map<string, ClubRow>()
  let skipped = 0
  for (const r of body) {
    const get = (k: string) => (r[keys.indexOf(k)] ?? '').trim()
    const name = get('club_name')
    const school = get('school')
    if (!name || !school) { skipped++; continue }
    const lat = num(get('lat'))
    const lng = num(get('lng'))
    const validCoords = lat != null && lng != null && Math.abs(lat) <= 90 && Math.abs(lng) <= 180
    byKey.set(slug(`${school} ${name}`), {
      sheet_key: slug(`${school} ${name}`),
      name,
      school,
      city: get('city'),
      state: get('state').toUpperCase().slice(0, 2),
      lat: validCoords ? lat : null,
      lng: validCoords ? lng : null,
      member_count: Math.max(0, Math.round(num(get('members')) ?? 0)),
      active: isActive(get('active')),
      location_raw: null,
    })
  }
  return { clubs: [...byKey.values()], skipped }
}

export function adminClient(): SupabaseClient {
  const url = process.env.SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set')
  return createClient(url, key, { auth: { persistSession: false } })
}

// ---------------------------------------------------------------------------
// Club sign-up form sheet (Google Form responses) -> clubs.
// PRIVACY: the form also collects the student's name, email and role. Only the
// Timestamp, Organization name, members and location columns are ever read.
// ---------------------------------------------------------------------------

/** `country` is absent for US places. A non-US place has `state: null` and a country, so it can never add a US state to the distinct-state count. */
export type Place = { school: string | null; city: string | null; state: string | null; lat: number | null; lng: number | null; country?: string }
export type LocationSource = 'sheet' | 'alias' | 'cache' | 'geocode' | 'unresolved'
/** `country` is for the dry run and tests only: nlmha_clubs has no country column, so syncClubs never writes it (the typed answer stays in location_raw). */
export type ResolvedClub = ClubRow & { source: LocationSource; country: string | null }
export type Geocoder = (text: string) => Promise<Place | null>

const place = (school: string | null, city: string | null, state: string, lat: number, lng: number): Place => ({ school, city, state, lat, lng })
const abroad = (school: string | null, city: string | null, country: string, lat: number, lng: number): Place => ({ school, city, state: null, lat, lng, country })

/**
 * LOCATION ALIASES. Edit here when a club shows up as "unresolved" in the sync
 * output (see lmha-ops site/docs/club-data.md). `match` entries are lowercase words/phrases;
 * punctuation in the sheet is ignored. First matching entry wins, so put more
 * specific entries first. The club's location answer is tried first, then its
 * organization name ("DHS Care and Connect" -> Dublin High School).
 * ponytail: plain substring-of-words match, no context. "Foothill High School,
 * Henderson NV" would land in Pleasanton. Fine while nearly every club is local;
 * if that changes, require the alias to match the whole answer or add the city.
 */
export const LOCATION_ALIASES: { match: string[]; place: Place }[] = [
  // Outside the US: state stays null (never a US state), country is carried on the place. City centers unless a school is named; school-level pins are approximate.
  { match: ['mount royal university', 'calgary'], place: abroad('Mount Royal University', 'Calgary', 'Canada', 51.011, -114.133) },
  { match: ['university of northern philippines', 'vigan city', 'vigan'], place: abroad('University of Northern Philippines', 'Vigan City', 'Philippines', 17.5747, 120.3869) },
  { match: ['san mateo rizal'], place: abroad(null, 'San Mateo', 'Philippines', 14.6969, 121.1225) },
  { match: ['cebu normal university'], place: abroad('Cebu Normal University', 'Cebu City', 'Philippines', 10.3157, 123.8854) },
  { match: ['iloilo city', 'iloilo'], place: abroad(null, 'Iloilo City', 'Philippines', 10.7202, 122.5621) },
  { match: ['university of the east ramon magsaysay', 'uerm'], place: abroad('University of the East Ramon Magsaysay', 'Quezon City', 'Philippines', 14.676, 121.0437) },
  // Too vague to pin: stays off the map and out of the state count (the geocoder used to put it in the US Virgin Islands).
  { match: ['western united states'], place: { school: null, city: null, state: null, lat: null, lng: null, country: 'US' } },
  { match: ['foothill high school', 'foothill highschool', 'foothill high', 'foothill', 'fhs'], place: place('Foothill High School', 'Pleasanton', 'CA', 37.6719, -121.9172) },
  { match: ['dublin high school', 'dublin highschool', 'dublin high', 'dhs'], place: place('Dublin High School', 'Dublin', 'CA', 37.7208, -121.9239) },
  { match: ['wells middle school', 'wells middle'], place: place('Wells Middle School', 'Dublin', 'CA', 37.7114, -121.9195) },
  { match: ['hart middle school', 'hart middle', 'hart'], place: place('Hart Middle School', 'Pleasanton', 'CA', 37.6855, -121.8966) },
  { match: ['long island'], place: place(null, 'Long Island', 'NY', 40.8515, -73.0994) },
]

/** A bare state name or code ("California", "CA, USA") -> state only, pinned at the state's center. */
const STATES: Record<string, [string, number, number]> = {
  AL: ['Alabama', 32.8, -86.8], AK: ['Alaska', 64.2, -149.5], AZ: ['Arizona', 34.3, -111.7], AR: ['Arkansas', 34.9, -92.4],
  CA: ['California', 37.2, -119.5], CO: ['Colorado', 39.0, -105.5], CT: ['Connecticut', 41.6, -72.7], DE: ['Delaware', 39.0, -75.5],
  DC: ['District of Columbia', 38.9, -77.03], FL: ['Florida', 28.6, -82.4], GA: ['Georgia', 32.7, -83.4], HI: ['Hawaii', 20.8, -156.3],
  ID: ['Idaho', 44.4, -114.6], IL: ['Illinois', 40.0, -89.2], IN: ['Indiana', 39.9, -86.3], IA: ['Iowa', 42.1, -93.5],
  KS: ['Kansas', 38.5, -98.4], KY: ['Kentucky', 37.5, -85.3], LA: ['Louisiana', 31.1, -92.0], ME: ['Maine', 45.4, -69.2],
  MD: ['Maryland', 39.0, -76.8], MA: ['Massachusetts', 42.3, -71.8], MI: ['Michigan', 44.3, -85.4], MN: ['Minnesota', 46.3, -94.3],
  MS: ['Mississippi', 32.7, -89.7], MO: ['Missouri', 38.4, -92.5], MT: ['Montana', 47.0, -109.6], NE: ['Nebraska', 41.5, -99.8],
  NV: ['Nevada', 39.3, -116.6], NH: ['New Hampshire', 43.7, -71.6], NJ: ['New Jersey', 40.2, -74.7], NM: ['New Mexico', 34.4, -106.1],
  NY: ['New York', 42.9, -75.5], NC: ['North Carolina', 35.6, -79.4], ND: ['North Dakota', 47.5, -100.5], OH: ['Ohio', 40.3, -82.8],
  OK: ['Oklahoma', 35.6, -97.5], OR: ['Oregon', 43.9, -120.6], PA: ['Pennsylvania', 40.9, -77.8], RI: ['Rhode Island', 41.7, -71.5],
  SC: ['South Carolina', 33.9, -80.9], SD: ['South Dakota', 44.4, -100.2], TN: ['Tennessee', 35.9, -86.4], TX: ['Texas', 31.5, -99.3],
  UT: ['Utah', 39.3, -111.7], VT: ['Vermont', 44.1, -72.7], VA: ['Virginia', 37.5, -78.9], WA: ['Washington', 47.4, -120.5],
  WV: ['West Virginia', 38.6, -80.6], WI: ['Wisconsin', 44.6, -89.9], WY: ['Wyoming', 43.0, -107.6],
}

/** Bare country answers ("India", "Philippines") -> country only, pinned at the country's center. Also lets us refuse to send any answer that names a country to the US-only geocoder. */
const COUNTRIES: Record<string, [string, number, number]> = {
  philippines: ['Philippines', 12.88, 121.77], india: ['India', 22.35, 78.67], canada: ['Canada', 56.1, -106.3], kenya: ['Kenya', 0.02, 37.91],
  malaysia: ['Malaysia', 4.2, 102.0], singapore: ['Singapore', 1.35, 103.82], england: ['England', 52.4, -1.5], scotland: ['Scotland', 56.5, -4.2],
  wales: ['Wales', 52.3, -3.7], 'northern ireland': ['Northern Ireland', 54.6, -6.7], 'united kingdom': ['United Kingdom', 54.0, -2.5], uk: ['United Kingdom', 54.0, -2.5],
}

const words = (s: string) => ` ${s.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim()} `

/** Alias table first, then a bare state. Null when nothing matches. */
export function matchAlias(text: string): Place | null {
  const t = words(text)
  for (const a of LOCATION_ALIASES) if (a.match.some((m) => t.includes(` ${m} `))) return a.place
  const bare = t.replace(/ (united states of america|united states|usa|us) $/, ' ').trim()
  for (const [code, [name, lat, lng]] of Object.entries(STATES)) {
    if (bare === code.toLowerCase() || bare === name.toLowerCase()) return place(null, null, code, lat, lng)
  }
  return null
}

/** The whole answer is a country (not a US state). Tried after aliases, so a club's own alias beats a bare country. */
export function matchCountry(text: string): Place | null {
  const c = COUNTRIES[words(text).trim()]
  return c ? { school: null, city: null, state: null, lat: c[1], lng: c[2], country: c[0] } : null
}

/** The answer names a non-US country somewhere ("Calgary, Canada"). Such answers must never reach the US-only geocoder. */
export const mentionsAbroad = (text: string) => { const t = words(text); return Object.keys(COUNTRIES).some((k) => t.includes(` ${k} `)) }

/** First whole number in a free-text answer: "~200" -> 200, "1,204" -> 1204, "" -> 0. */
export function parseMembers(v: string): number {
  const m = v.replace(/(\d),(?=\d)/g, '$1').match(/\d+/)
  return m ? Number(m[0]) : 0
}

export const isFormSheet = (header: string[]) => header.some((h) => /organization name/i.test(h))

type FormEntry = { name: string; members: number; location: string; ts: number }

/** Form rows -> entries. Reads ONLY timestamp, organization name, members and location (never name/email/role). */
export function formRowsToEntries(rows: string[][]): { entries: FormEntry[]; skipped: number } {
  const [header = [], ...body] = rows
  const col = (re: RegExp) => header.findIndex((h) => re.test(h))
  const iName = col(/organization name/i)
  const iMembers = col(/how many members/i)
  const iLoc = col(/where is .* based/i)
  const iTs = col(/^\s*timestamp\s*$/i)
  const cell = (r: string[], i: number) => (i < 0 ? '' : (r[i] ?? '').trim())
  const entries: FormEntry[] = []
  let skipped = 0
  for (const r of body) {
    const name = cell(r, iName).replace(/\s+/g, ' ')
    if (!name) { skipped++; continue }
    entries.push({ name, members: parseMembers(cell(r, iMembers)), location: cell(r, iLoc), ts: Date.parse(cell(r, iTs)) || 0 })
  }
  return { entries, skipped }
}

export const geoCacheKey = (name: string, locationRaw: string) => `${name}\n${locationRaw}`

/**
 * Resolve each entry's location: alias table (location, then org name) -> cache
 * (same org + same location text already geocoded) -> geocoder -> unresolved.
 * Same org twice: one club per slug(org + city or raw location), latest timestamp wins.
 */
export async function resolveFormClubs(entries: FormEntry[], geocode: Geocoder, cache = new Map<string, Place>()): Promise<ResolvedClub[]> {
  const geocoded = new Map<string, Place | null>() // one lookup per distinct answer per run
  const latest = new Map<string, { ts: number; club: ResolvedClub }>()
  for (const e of entries) {
    let source: LocationSource = 'alias'
    let p = matchAlias(e.location) ?? matchAlias(e.name) ?? matchCountry(e.location)
    if (!p && (p = cache.get(geoCacheKey(e.name, e.location)) ?? null)) source = 'cache'
    // Skip answers with no real word in them ("1", "") rather than geocoding noise.
    if (!p && !mentionsAbroad(e.location) && /[a-z]{3}/i.test(e.location)) {
      const q = words(e.location).trim()
      if (!geocoded.has(q)) geocoded.set(q, await geocode(e.location))
      if ((p = geocoded.get(q) ?? null)) source = 'geocode'
    }
    if (!p) {
      source = 'unresolved'
      console.warn(`sync-clubs: unresolved location for "${e.name}" (location: "${e.location}"). Add an alias in api/_lib/clubs.ts.`)
    }
    // School is in the key so two same-name clubs in one city (MedLife at Foothill and MedLife in Pleasanton) stay two clubs.
    const sheet_key = slug(`${e.name} ${p?.school ?? ''} ${p?.city ?? e.location}`) || slug(e.name)
    const prev = latest.get(sheet_key)
    if (prev && prev.ts > e.ts) continue
    latest.set(sheet_key, {
      ts: e.ts,
      club: {
        sheet_key, name: e.name, school: p?.school ?? null, city: p?.city ?? null, state: p?.state ?? null,
        lat: p?.lat ?? null, lng: p?.lng ?? null, member_count: e.members, active: true, location_raw: e.location, source,
        country: p ? (p.country ?? 'US') : null,
      },
    })
  }
  return [...latest.values()].map((v) => v.club)
}

/** Words that say nothing about where a place is. */
const GENERIC = new Set(['high', 'school', 'highschool', 'university', 'college', 'academy', 'united', 'states', 'america', 'based', 'club', 'area'])

const NOMINATIM_UA = 'LMHA club map (https://ilmha.org; hello@ilmha.org)'

/** OpenStreetMap Nominatim, US only, at most 1 request/second, 10 s timeout. Errors -> null. */
export function nominatimGeocoder(): Geocoder {
  let last = 0
  return async (text) => {
    const wait = last + 1000 - Date.now()
    if (wait > 0) await new Promise((r) => setTimeout(r, wait))
    last = Date.now()
    const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=us&limit=1&addressdetails=1&q=${encodeURIComponent(`${text}, USA`)}`
    try {
      const res = await fetch(url, { headers: { 'User-Agent': NOMINATIM_UA }, signal: AbortSignal.timeout(10_000) })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      const [hit] = (await res.json()) as { lat: string; lon: string; display_name?: string; address?: Record<string, string> }[]
      if (!hit) return null
      // Nominatim always returns its closest US guess ("Iloilo City" -> Chicago). Keep the hit only if it shares a place word with the answer.
      const shown = words(hit.display_name ?? '')
      const want = words(text).trim().split(' ').filter((t) => t.length >= 4 && !GENERIC.has(t))
      if (want.length && !want.some((t) => shown.includes(` ${t} `))) {
        console.warn(`sync-clubs: geocoding "${text}" ignored: the US match does not mention it`)
        return null
      }
      const a = hit.address ?? {}
      const state = /^US-([A-Z]{2})$/.exec(a['ISO3166-2-lvl4'] ?? '')?.[1] ?? null
      const lat = Number(hit.lat)
      const lng = Number(hit.lon)
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null
      return { school: null, city: a.city ?? a.town ?? a.village ?? a.hamlet ?? null, state, lat, lng }
    } catch (e) {
      console.warn(`sync-clubs: geocoding "${text}" failed: ${e instanceof Error ? e.message : String(e)}`)
      return null
    }
  }
}

/** CSV text -> clubs, for either sheet shape (form responses, or the simple club_name/school/... sheet). */
export async function sheetToClubs(csv: string, geocode: Geocoder, cache?: Map<string, Place>): Promise<{ clubs: ResolvedClub[]; skipped: number }> {
  const rows = parseCsv(csv)
  if (rows[0] && isFormSheet(rows[0])) {
    const { entries, skipped } = formRowsToEntries(rows)
    return { clubs: await resolveFormClubs(entries, geocode, cache), skipped }
  }
  const { clubs, skipped } = rowsToClubs(rows)
  return { clubs: clubs.map((c) => ({ ...c, source: 'sheet' as const, country: null })), skipped }
}

export async function fetchSheet(csvUrl: string): Promise<string> {
  // `file:<path>` is a CSV on this machine (scripts only: `npm run sync:clubs -- --file clubs.csv`). The response sheets are private,
  // so an update builds a CSV with only the columns the sync reads instead of using a public link.
  if (csvUrl.startsWith('file:')) return readFile(csvUrl.slice(5), 'utf8')
  const res = await fetch(csvUrl, { redirect: 'follow', signal: AbortSignal.timeout(20_000) })
  if (!res.ok) throw new Error(`Sheet fetch failed: ${res.status}`)
  // A sheet that is no longer shared by link answers 200 with a Google sign-in web page, which would parse as "no rows".
  if ((res.headers.get('content-type') ?? '').includes('text/html')) throw new Error('Sheet link returned a web page, not CSV: link sharing may be off or the link changed')
  return res.text()
}

/** Fetch the sheet, resolve locations, upsert every club, deactivate clubs no longer in the sheet. */
export async function syncClubs(csvUrl: string, db: SupabaseClient) {
  const csv = await fetchSheet(csvUrl)

  // Clubs whose location answer hasn't changed keep their stored coordinates (no geocoding).
  const { data: known, error: e0 } = await db
    .from('nlmha_clubs')
    .select('name, location_raw, school, city, state, lat, lng')
    .not('location_raw', 'is', null)
    .not('lat', 'is', null)
  if (e0) throw e0
  const cache = new Map((known ?? []).map((k) => [geoCacheKey(k.name, k.location_raw), { school: k.school, city: k.city, state: k.state, lat: k.lat, lng: k.lng } as Place]))

  const { clubs, skipped } = await sheetToClubs(csv, nominatimGeocoder(), cache)
  // Guard: an empty or broken sheet must never wipe the map.
  if (clubs.length === 0) throw new Error('Sheet has no usable rows; nothing changed')

  const now = new Date().toISOString()
  const { error } = await db
    .from('nlmha_clubs')
    .upsert(clubs.map(({ source: _source, country: _country, ...c }) => ({ ...c, updated_at: now })), { onConflict: 'sheet_key' })
  if (error) throw error

  // sheet_key is a slug ([a-z0-9-]) so it is safe inside a PostgREST in() list.
  const { data: gone, error: e2 } = await db
    .from('nlmha_clubs')
    .update({ active: false, updated_at: now })
    .eq('active', true)
    .not('sheet_key', 'in', `(${clubs.map((c) => c.sheet_key).join(',')})`)
    .select('sheet_key')
  if (e2) throw e2

  return { upserted: clubs.length, skipped, deactivated: gone?.length ?? 0, unresolved: clubs.filter((c) => c.source === 'unresolved').map((c) => c.name) }
}

/** JPEG, PNG or WebP by magic bytes; null for anything else. */
export function sniffImage(b: Uint8Array): { ext: string; type: string } | null {
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { ext: 'jpg', type: 'image/jpeg' }
  if ([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a].every((v, i) => b[i] === v)) return { ext: 'png', type: 'image/png' }
  const ascii = (from: number, to: number) => String.fromCharCode(...b.subarray(from, to))
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return { ext: 'webp', type: 'image/webp' }
  return null
}

// ---------------------------------------------------------------------------
// People: directors sheet (+ optional coordinators sheet) -> nlmha_people.
// Co-founders stay in src/content/team.ts.
// ---------------------------------------------------------------------------

export type PersonRole = 'executive' | 'director' | 'coordinator'

export type PersonRow = {
  sheet_key: string
  name: string
  role: PersonRole
  title: string
  focus: string[]
  region: string
  bio: string | null
  /** School only, never the grade/year (a minor's name + grade is too identifying). */
  school: string | null
  /** Photo link as written in the sheet; null for coordinators or blank. */
  photo: string | null
  sort_order: number
  active: boolean
}

const PEOPLE_ALIASES: Record<string, string> = {
  full_name: 'name', position: 'title', job_title: 'title', focus_area: 'focus', focus_areas: 'focus',
  photo_url: 'photo', image: 'photo', picture: 'photo', sort_order: 'order', sort: 'order',
}

/** executive|director|coordinator, loosely ("Executives", "Exec", "Coordinator"). Blank or unknown = director. */
export function parseRole(v: string): PersonRole {
  const r = v.trim().toLowerCase()
  if (r.startsWith('exec')) return 'executive'
  if (r.startsWith('coord')) return 'coordinator'
  return 'director'
}

export const splitFocus = (v: string) => v.split(/[,;]/).map((s) => s.trim()).filter(Boolean)

/**
 * "Dublin, 12" / "IMU University, Year 3" -> school only. Drops a trailing grade/year so only the school is public.
 * ponytail: trailing-token regex; an answer like "12th grade at Dublin" keeps its grade. Tighten if it shows up.
 */
export const schoolOnly = (v: string) =>
  v.replace(/[\s,;/(-]*\b(class\s+of\s+|(grade|year)\s*)?(\d{1,4}(st|nd|rd|th)?|freshman|sophomore|junior|senior)\b(\s*(grade|year))?\)?[\s.]*$/i, '').trim() || null

/** Google Drive share links -> direct download link; anything else unchanged. */
export function photoDownloadUrl(u: string): string {
  const m = u.match(/drive\.google\.com\/file\/d\/([\w-]+)/) ?? u.match(/drive\.google\.com\/(?:open|uc)\?(?:[^#]*&)?id=([\w-]+)/)
  return m ? `https://drive.google.com/uc?export=download&id=${m[1]}` : u.trim()
}

/** Simple sheet (name, role, title, ...): CSV rows (first row = headers) -> people. Rows without a name are skipped. */
export function rowsToPeople(rows: string[][], defaultRole: PersonRole = 'director'): { people: PersonRow[]; skipped: number } {
  const [header, ...body] = rows
  if (!header) return { people: [], skipped: 0 }
  const keys = header.map((h) => PEOPLE_ALIASES[normHeader(h)] ?? normHeader(h))
  const byKey = new Map<string, PersonRow>()
  let skipped = 0
  body.forEach((r, i) => {
    const get = (k: string) => (r[keys.indexOf(k)] ?? '').trim()
    const name = get('name')
    if (!name) { skipped++; return }
    const role = get('role') ? parseRole(get('role')) : defaultRole
    const sheet_key = slug(`${name} ${role}`)
    byKey.set(sheet_key, {
      sheet_key,
      name,
      role,
      title: get('title'),
      focus: splitFocus(get('focus')),
      region: get('region'),
      bio: get('bio'),
      school: schoolOnly(get('school')),
      photo: role === 'coordinator' ? null : get('photo') || null,
      sort_order: Math.round(num(get('order')) ?? i + 1), // blank = sheet row order
      active: isActive(get('active')),
    })
  })
  return { people: [...byKey.values()], skipped }
}

/** Google Form response sheets start with a Timestamp column; the simple sheet doesn't. */
export const isPeopleFormSheet = (header: string[]) => header.some((h) => /^\s*timestamp\s*$/i.test(h))

/**
 * Director/coordinator sign-up form -> people. Reads ONLY timestamp, full name, school, region and photo.
 * PRIVACY: the appointer, coordinator contacts, phone, email and tracker-link columns are never read.
 * Same person twice: latest timestamp wins.
 */
export function formRowsToPeople(rows: string[][], role: PersonRole): { people: PersonRow[]; skipped: number } {
  const [header = [], ...body] = rows
  const col = (re: RegExp) => header.findIndex((h) => re.test(h) && !/appoint/i.test(h))
  const iTs = col(/^\s*timestamp\s*$/i)
  const iName = col(/full name/i)
  const iSchool = col(/^\s*school/i)
  const iRegion = col(/what region/i)
  const iPhoto = col(/^\s*photo/i)
  const cell = (r: string[], i: number) => (i < 0 ? '' : (r[i] ?? '').trim())
  const latest = new Map<string, { ts: number; person: PersonRow }>()
  let skipped = 0
  body.forEach((r, i) => {
    const name = cell(r, iName).replace(/\s+/g, ' ')
    if (!name) { skipped++; return }
    const ts = Date.parse(cell(r, iTs)) || 0
    const sheet_key = slug(`${name} ${role}`)
    const prev = latest.get(sheet_key)
    if (prev && prev.ts > ts) return
    latest.set(sheet_key, {
      ts,
      person: {
        sheet_key,
        name,
        role,
        title: role === 'director' ? 'Director of Outreach' : '',
        focus: [],
        region: cell(r, iRegion),
        bio: null,
        school: schoolOnly(cell(r, iSchool)),
        photo: role === 'coordinator' ? null : cell(r, iPhoto) || null,
        sort_order: i + 1,
        active: true,
      },
    })
  })
  return { people: [...latest.values()].map((v) => v.person), skipped }
}

/** Either sheet shape -> people. `role` is the form's role, and the simple sheet's default when `role` is blank. */
export function sheetToPeople(csv: string, role: PersonRole): { people: PersonRow[]; skipped: number } {
  const rows = parseCsv(csv)
  return rows[0] && isPeopleFormSheet(rows[0]) ? formRowsToPeople(rows, role) : rowsToPeople(rows, role)
}

const PHOTO_BUCKET = 'nlmha-team-photos'
const MAX_PHOTO_BYTES = 5 * 1024 * 1024
const NOT_PUBLIC = 'photo not public (share the Drive folder: Anyone with the link, Viewer)'

/** Download a sheet photo link (Drive share link or direct https URL): 10 s, 5 MB, JPEG/PNG/WebP only. */
export async function fetchPhoto(link: string): Promise<{ bytes: Uint8Array; ext: string; type: string }> {
  const url = new URL(photoDownloadUrl(link))
  if (url.protocol !== 'https:') throw new Error('photo link must be https')
  const res = await fetch(url, { redirect: 'follow', signal: AbortSignal.timeout(10_000) })
  if (res.status === 401 || res.status === 403) throw new Error(NOT_PUBLIC)
  if (!res.ok || !res.body) throw new Error(`photo fetch failed: ${res.status}`)
  if (Number(res.headers.get('content-length') ?? 0) > MAX_PHOTO_BYTES) throw new Error('photo over 5 MB')
  const chunks: Uint8Array[] = []
  let total = 0
  for await (const chunk of res.body) {
    total += chunk.length
    if (total > MAX_PHOTO_BYTES) throw new Error('photo over 5 MB')
    chunks.push(chunk)
  }
  const bytes = new Uint8Array(total)
  let off = 0
  for (const c of chunks) { bytes.set(c, off); off += c.length }
  const kind = sniffImage(bytes)
  // A private Drive file comes back as an HTML sign-in page.
  if (!kind) throw new Error((res.headers.get('content-type') ?? '').includes('html') ? NOT_PUBLIC : 'not a JPEG/PNG/WebP')
  return { bytes, ...kind }
}

const ALL_ROLES: PersonRole[] = ['executive', 'director', 'coordinator']

/**
 * Fetch each sheet, refresh changed photos, upsert everyone, deactivate people no longer listed.
 * `sheets`: the main team sheet (role 'director') and optionally the coordinators sheet (role 'coordinator').
 * A sheet that comes back empty changes nothing for the roles it covers.
 */
export async function syncPeople(sheets: { url: string; role: PersonRole }[], db: SupabaseClient) {
  const byKey = new Map<string, PersonRow>()
  const covered = new Set<PersonRole>() // roles whose sheet returned rows, so absences mean "removed"
  let skipped = 0
  for (const s of sheets) {
    const r = sheetToPeople(await fetchSheet(s.url), s.role)
    skipped += r.skipped
    for (const p of r.people) byKey.set(p.sheet_key, p)
    // The main sheet may list every role (simple format); the coordinators sheet covers only coordinators.
    if (r.people.length) for (const role of s.role === 'coordinator' ? ['coordinator' as const] : ALL_ROLES) covered.add(role)
  }
  const people = [...byKey.values()]
  // Guard: an empty or broken sheet must never wipe the team.
  if (people.length === 0) throw new Error('Sheet has no usable rows; nothing changed')

  const { data: existing, error: e0 } = await db.from('nlmha_people').select('sheet_key, photo_path, photo_source_url')
  if (e0) throw e0
  const prev = new Map((existing ?? []).map((p) => [p.sheet_key as string, p]))

  const now = new Date().toISOString()
  const photoErrors: string[] = []
  let photosUpdated = 0
  // ponytail: every photo download runs in parallel; fine for dozens of people, batch past ~100.
  const rows = await Promise.all(people.map(async ({ photo, ...p }) => {
    const old = prev.get(p.sheet_key)
    let photo_path: string | null = old?.photo_path ?? null
    let photo_source_url: string | null = old?.photo_source_url ?? null
    if (!photo) {
      photo_path = photo_source_url = null // photo removed from the sheet, or a coordinator
    } else if (photo !== photo_source_url) {
      try {
        const img = await fetchPhoto(photo)
        const path = `${p.sheet_key}.${img.ext}`
        const up = await db.storage.from(PHOTO_BUCKET).upload(path, img.bytes, { contentType: img.type, upsert: true })
        if (up.error) throw up.error
        photo_path = path
        photo_source_url = photo // recorded only on success, so a failed photo retries next run
        photosUpdated++
      } catch (e) {
        // No names or links in logs: the site shows initials, which is enough to spot who's missing.
        const msg = `${p.role} photo skipped: ${e instanceof Error ? e.message : String(e)}`
        console.warn(`sync-people: ${msg}`)
        photoErrors.push(msg)
      }
    }
    return { ...p, photo_path, photo_source_url, updated_at: now }
  }))

  const { error } = await db.from('nlmha_people').upsert(rows, { onConflict: 'sheet_key' })
  if (error) throw error

  // sheet_key is a slug ([a-z0-9-]) and roles are fixed words, so both are safe inside a PostgREST in() list.
  const { data: gone, error: e2 } = await db
    .from('nlmha_people')
    .update({ active: false, updated_at: now })
    .eq('active', true)
    .in('role', [...covered])
    .not('sheet_key', 'in', `(${people.map((p) => p.sheet_key).join(',')})`)
    .select('sheet_key')
  if (e2) throw e2

  return { upserted: people.length, skipped, deactivated: gone?.length ?? 0, photosUpdated, photoErrors }
}

/** The team sheets configured in env: PEOPLE_SHEET_CSV_URL (required), COORDINATORS_SHEET_CSV_URL (optional). */
export function peopleSheetsFromEnv(): { url: string; role: PersonRole }[] {
  const main = process.env.PEOPLE_SHEET_CSV_URL
  if (!main) throw new Error('PEOPLE_SHEET_CSV_URL not set')
  const coord = process.env.COORDINATORS_SHEET_CSV_URL
  return [{ url: main, role: 'director' }, ...(coord ? [{ url: coord, role: 'coordinator' as const }] : [])]
}
