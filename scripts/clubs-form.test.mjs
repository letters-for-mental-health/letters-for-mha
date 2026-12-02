// node scripts/clubs-form.test.mjs
import assert from 'node:assert/strict'
import { resolveFormClubs, formRowsToEntries, isFormSheet, matchAlias, parseCsv, parseMembers, sheetToClubs } from '../api/_lib/clubs.ts'

// Shape detection
assert.equal(isFormSheet(['Timestamp', 'Organization name', 'Where is your organization based?']), true)
assert.equal(isFormSheet(['club_name', 'school', 'city', 'state']), false)

// Members: first whole number
assert.equal(parseMembers('30'), 30)
assert.equal(parseMembers('~200'), 200)
assert.equal(parseMembers('200+'), 200)
assert.equal(parseMembers('1,204'), 1204)
assert.equal(parseMembers(''), 0)
assert.equal(parseMembers('about forty'), 0)

// Aliases
assert.equal(matchAlias('Fhs')?.school, 'Foothill High School')
assert.equal(matchAlias('Pleasanton, CA (Foothill High School)')?.city, 'Pleasanton')
assert.equal(matchAlias('Long Island, New York')?.state, 'NY')
assert.equal(matchAlias('Wells Middle School')?.city, 'Dublin')
assert.deepEqual(matchAlias('California, United States.'), { school: null, city: null, state: 'CA', lat: 37.2, lng: -119.5 })
assert.equal(matchAlias('tx')?.state, 'TX')
assert.equal(matchAlias('Houston Texas'), null) // not a bare state: left to the geocoder
assert.equal(matchAlias('Chicago'), null)
assert.equal(matchAlias('Fhsx'), null) // whole words only

// Full pipeline, with PII in the sheet that must never reach the output
const PII = ['Jane Student', 'jane@example.com', 'Jane, president', 'Ask me anything']
const csv = [
  'Timestamp,Name (first and last),Email address,Organization name,Your name and role in the organization,Approximately how many members does your organization have?,Where is your organization based?,How will you share Letters to Society with your members?,Coalition commitment,Questions?',
  `9/29/2026 10:00:00,${PII[0]},${PII[1]},DHS Care and Connect,"${PII[2]}",~30,1,Meetings,Yes,${PII[3]}`, // org-name fallback
  `9/29/2026 11:00:00,${PII[0]},${PII[1]},Foothill DECA,"${PII[2]}",190,Foothill High School,x,Yes,`,
  `9/30/2026 11:00:00,${PII[0]},${PII[1]},Foothill DECA,"${PII[2]}",200+,FHS,x,Yes,`, // same club later: wins
  `9/30/2026 12:00:00,${PII[0]},${PII[1]},Build-A-Biz,"${PII[2]}",,Chicago,x,Yes,`,
  `9/30/2026 13:00:00,${PII[0]},${PII[1]},Mystery Club,"${PII[2]}",5,High school,x,Yes,`,
  `9/30/2026 14:00:00,${PII[0]},${PII[1]},,"${PII[2]}",5,FHS,x,Yes,`, // no org name: skipped
].join('\n')

const entries = formRowsToEntries(parseCsv(csv)).entries
assert.deepEqual(Object.keys(entries[0]).sort(), ['location', 'members', 'name', 'ts'])

const asked = []
const geocode = async (q) => { asked.push(q); return q === 'Chicago' ? { school: null, city: 'Chicago', state: 'IL', lat: 41.9, lng: -87.6 } : null }
const warn = console.warn
console.warn = () => {}
const { clubs, skipped } = await sheetToClubs(csv, geocode)
console.warn = warn

assert.equal(skipped, 1)
assert.deepEqual(asked, ['Chicago', 'High school']) // aliases never hit the network
const by = Object.fromEntries(clubs.map((c) => [c.name, c]))
assert.equal(clubs.length, 4)
assert.equal(by['DHS Care and Connect'].city, 'Dublin')
assert.equal(by['DHS Care and Connect'].source, 'alias')
assert.equal(by['DHS Care and Connect'].member_count, 30)
assert.equal(by['Foothill DECA'].member_count, 200) // latest timestamp wins
assert.equal(by['Foothill DECA'].sheet_key, 'foothill-deca-foothill-high-school-pleasanton')
assert.equal(by['Build-A-Biz'].source, 'geocode')
assert.equal(by['Build-A-Biz'].member_count, 0) // blank members = 0
assert.equal(by['Mystery Club'].source, 'unresolved')
assert.equal(by['Mystery Club'].state, null)
assert.equal(by['Mystery Club'].location_raw, 'High school')

// Cache: unchanged org + location skips the geocoder
asked.length = 0
const cache = new Map([['Build-A-Biz\nChicago', { school: null, city: 'Chicago', state: 'IL', lat: 1, lng: 2 }]])
const cached = (await sheetToClubs(csv.split('\n').slice(0, 1).concat(csv.split('\n')[4]).join('\n'), geocode, cache)).clubs[0]
assert.equal(cached.source, 'cache')
assert.deepEqual(asked, [])

// PII never appears in any output object
const out = JSON.stringify(clubs)
for (const p of PII) assert.ok(!out.includes(p), `PII leaked: ${p}`)
for (const c of clubs) assert.deepEqual(Object.keys(c).sort(), ['active', 'city', 'country', 'lat', 'lng', 'location_raw', 'member_count', 'name', 'school', 'sheet_key', 'source', 'state'])

// The simple sheet still works through the same entry point
const simple = await sheetToClubs('club_name,school,state\nLetters Club,Lincoln High,tx', geocode)
assert.equal(simple.clubs[0].source, 'sheet')
assert.equal(simple.clubs[0].state, 'TX')
console.log('clubs form ok')

// Same club name in one city, one with a school: two clubs, not one (MedLife at Foothill vs MedLife in Pleasanton)
{
  const pleasanton = { school: null, city: 'Pleasanton', state: 'CA', lat: 1, lng: 2 }
  const two = await resolveFormClubs([{ name: 'MedLife', location: 'Pleasanton', members: 30, ts: 1 }, { name: 'MedLife', location: 'Foothill', members: 20, ts: 2 }], async () => pleasanton)
  assert.equal(two.length, 2)
}

// --- Clubs outside the US (Nov 27): right country and city, never a US state, never the US-only geocoder ---
{
  const { matchCountry, mentionsAbroad, nominatimGeocoder, syncClubs } = await import('../api/_lib/clubs.ts')
  const seen = []
  const never = async (q) => { seen.push(q); return { school: null, city: 'Chicago', state: 'IL', lat: 41.9, lng: -87.6 } }
  const hdr = 'Timestamp,Organization name,Approximately how many members does your organization have?,Where is your organization based?'
  const abroadCsv = [
    hdr,
    '11/19/2026 18:00:17,Psychology Student Society,10,"Mount Royal University, Calgary, Alberta, Canada"',
    '11/23/2026 23:09:26,Asian Medical Student Association - University of the East Ramon Magsaysay,200,Philippines',
    '11/24/2026 1:05:41,AMSA-UNP,12,University of Northern Philippines - Vigan City, Ilocos Sur',
    '11/24/2026 4:02:04,PSYnapse,92,Iloilo City',
    '11/25/2026 0:17:54,SMMC Psychology Society,70,"San Mateo, Rizal"',
    '11/25/2026 19:37:53,CNU I-Mind Psychology Society,400,Cebu Normal University',
    '11/27/2026 5:09:54,AMSA-DASIG,99,Philippines',
    '10/29/2026 13:16:27,DearFutureMe India,6,India',
    '10/29/2026 13:38:07,Some Club,5,"Nairobi, Kenya"',
    '10/29/2026 13:40:07,Dear Future Me,1000,Western United States',
    '10/29/2026 13:41:07,Plain Club,5,Texas',
  ].join('\n').replace('Vigan City, Ilocos Sur', '"Vigan City, Ilocos Sur"')
  const staleCache = new Map([['DearFutureMe India\nIndia', { school: null, city: 'West Wheatfield Township', state: 'PA', lat: 40.4, lng: -79.1 }]])
  const w0 = console.warn
  console.warn = () => {}
  const { clubs: ab } = await sheetToClubs(abroadCsv, never, staleCache)
  console.warn = w0
  const a = Object.fromEntries(ab.map((c) => [c.name, c]))
  assert.deepEqual(seen, []) // no answer naming a country, and no alias hit, reached the geocoder
  assert.equal(ab.length, 11)
  for (const [name, city, country] of [
    ['Psychology Student Society', 'Calgary', 'Canada'],
    ['Asian Medical Student Association - University of the East Ramon Magsaysay', 'Quezon City', 'Philippines'],
    ['AMSA-UNP', 'Vigan City', 'Philippines'],
    ['PSYnapse', 'Iloilo City', 'Philippines'],
    ['SMMC Psychology Society', 'San Mateo', 'Philippines'],
    ['CNU I-Mind Psychology Society', 'Cebu City', 'Philippines'],
  ]) {
    assert.equal(a[name].city, city, name)
    assert.equal(a[name].country, country, name)
    assert.equal(a[name].state, null, name)
    assert.equal(a[name].source, 'alias', name)
    assert.ok(a[name].lat != null && a[name].lng != null, name)
  }
  assert.ok(a['PSYnapse'].lat < 12 && a['PSYnapse'].lng > 120) // Philippines, not Chicago
  // Bare country: country-level pin, no city. India beats a stale cached Pennsylvania guess.
  assert.deepEqual([a['AMSA-DASIG'].city, a['AMSA-DASIG'].state, a['AMSA-DASIG'].country], [null, null, 'Philippines'])
  assert.deepEqual([a['DearFutureMe India'].city, a['DearFutureMe India'].state, a['DearFutureMe India'].country], [null, null, 'India'])
  // Unknown city in a known country: unresolved, never a US guess
  assert.equal(a['Some Club'].source, 'unresolved')
  assert.equal(a['Some Club'].state, null)
  // Too vague to pin: no dot, no state
  assert.deepEqual([a['Dear Future Me'].state, a['Dear Future Me'].lat], [null, null])
  // Distinct US states in this set: only Texas
  assert.deepEqual([...new Set(ab.map((c) => c.state).filter(Boolean))], ['TX'])
  assert.equal(matchCountry('Philippines')?.country, 'Philippines')
  assert.equal(matchCountry('Indiana'), null)
  assert.equal(mentionsAbroad('Calgary, Canada'), true)
  assert.equal(mentionsAbroad('Indiana'), false)
  assert.equal(mentionsAbroad('Dublin, CA'), false)

  // Geocoder guard: a US guess that does not mention the answer is dropped ("Iloilo City" used to become Chicago)
  const realFetch = globalThis.fetch
  const hit = (display_name) => new Response(JSON.stringify([{ lat: '41.9', lon: '-87.6', display_name, address: { city: 'Chicago', 'ISO3166-2-lvl4': 'US-IL' } }]))
  const warn2 = console.warn
  console.warn = () => {}
  try {
    globalThis.fetch = async () => hit('Chicago, Cook County, Illinois, United States')
    assert.equal(await nominatimGeocoder()('Iloilo Town'), null)
    globalThis.fetch = async () => hit('Chicago, Cook County, Illinois, United States')
    assert.equal((await nominatimGeocoder()('Chicago'))?.state, 'IL')
  } finally {
    globalThis.fetch = realFetch
    console.warn = warn2
  }

  // The database has no country column: syncClubs must write neither country nor source
  const { createServer } = await import('node:http')
  const srv = createServer((_, res) => res.end(abroadCsv)).listen(0, '127.0.0.1')
  await new Promise((r) => srv.once('listening', r))
  const upserts = []
  const builder = { select: () => builder, not: () => builder, eq: () => builder, update: () => builder, upsert: (rows) => { upserts.push(...rows); return Promise.resolve({ error: null }) }, then: (ok) => ok({ data: [], error: null }) }
  const warn3 = console.warn
  console.warn = () => {}
  try {
    await syncClubs(`http://127.0.0.1:${srv.address().port}/x.csv`, { from: () => builder })
  } finally {
    console.warn = warn3
    srv.close()
  }
  assert.equal(upserts.length, 11)
  for (const row of upserts) assert.deepEqual(Object.keys(row).sort(), ['active', 'city', 'lat', 'lng', 'location_raw', 'member_count', 'name', 'school', 'sheet_key', 'state', 'updated_at'])
  // A link that now answers with a sign-in page must fail loudly, not look like an empty sheet
  const html = createServer((_, res) => { res.setHeader('content-type', 'text/html; charset=utf-8'); res.end('<html>Sign in</html>') }).listen(0, '127.0.0.1')
  await new Promise((r) => html.once('listening', r))
  const { fetchSheet } = await import('../api/_lib/clubs.ts')
  await assert.rejects(fetchSheet(`http://127.0.0.1:${html.address().port}/x`), /web page, not CSV/)
  html.close()
  console.log('clubs abroad ok')
}
