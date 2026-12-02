// node scripts/people.test.mjs
import assert from 'node:assert/strict'
import { parseCsv, parseRole, photoDownloadUrl, rowsToPeople, schoolOnly, sheetToPeople, sniffImage, splitFocus } from '../api/_lib/clubs.ts'

import { normalizeRegion } from '../src/features/team/region.ts'

// Role defaulting
assert.equal(parseRole(''), 'director')
assert.equal(parseRole('Advisor'), 'director')
assert.equal(parseRole(' Executives '), 'executive')
assert.equal(parseRole('Coordinator'), 'coordinator')

// Focus splitting
assert.deepEqual(splitFocus('Outreach, Policy;Design ;; '), ['Outreach', 'Policy', 'Design'])
assert.deepEqual(splitFocus(''), [])

// Drive links
const drive = 'https://drive.google.com/uc?export=download&id=1AbC-d_9'
assert.equal(photoDownloadUrl('https://drive.google.com/file/d/1AbC-d_9/view?usp=sharing'), drive)
assert.equal(photoDownloadUrl('https://drive.google.com/open?id=1AbC-d_9'), drive)
assert.equal(photoDownloadUrl('https://drive.google.com/uc?export=view&id=1AbC-d_9'), drive)
assert.equal(photoDownloadUrl(' https://example.org/me.jpg '), 'https://example.org/me.jpg')

// Sheet mapping
const csv = [
  'Name,Role,Title,Focus,Region,Bio,Photo,Order,Active',
  'Ana Ruiz,,"Director, Outreach","Outreach; Policy",West,,https://drive.google.com/open?id=x1,,',
  'Bo Chen,Executive,CTO,,,Builds things.,,1,yes',
  'Cy Diaz,coordinator,,,,,https://example.org/cy.png,,',
  ',director,No Name,,,,,,',
  'Old Timer,director,,,,,,,no',
].join('\n')
const { people, skipped } = rowsToPeople(parseCsv(csv))
assert.equal(skipped, 1)
const [ana, bo, cy, old] = people
assert.equal(ana.role, 'director')
assert.equal(ana.sheet_key, 'ana-ruiz-director')
assert.deepEqual(ana.focus, ['Outreach', 'Policy'])
assert.equal(ana.sort_order, 1) // blank order = sheet row
assert.equal(ana.photo, 'https://drive.google.com/open?id=x1')
assert.equal(bo.role, 'executive')
assert.equal(bo.sort_order, 1)
assert.equal(cy.photo, null) // coordinators never get photos
assert.equal(old.active, false)

// sheet_key stability: same person, different column order / case / spacing / other fields
const again = rowsToPeople(parseCsv('ROLE, full name ,Region\nDIRECTOR,  Ana Ruiz ,South')).people[0]
assert.equal(again.sheet_key, ana.sheet_key)
assert.equal(rowsToPeople(parseCsv('name\nAná Ruiz')).people[0].sheet_key, 'ana-ruiz-director')

// Magic bytes
assert.equal(sniffImage(new Uint8Array([0xff, 0xd8, 0xff, 0xe0]))?.ext, 'jpg')
assert.equal(sniffImage(new TextEncoder().encode('<!DOCTYPE html>')), null)

// School without the grade/year
assert.equal(schoolOnly('Dublin, 12'), 'Dublin')
assert.equal(schoolOnly('Foothill High School, 11th'), 'Foothill High School')
assert.equal(schoolOnly('Amador Valley (Senior)'), 'Amador Valley')
assert.equal(schoolOnly('Dublin High - grade 10'), 'Dublin High')
assert.equal(schoolOnly('Dublin, class of 2027'), 'Dublin')
assert.equal(schoolOnly('IMU University, Year 3'), 'IMU University')
assert.equal(schoolOnly('IMU University (3rd year)'), 'IMU University')
assert.equal(schoolOnly('Year Up Academy'), 'Year Up Academy')
assert.equal(schoolOnly(''), null)

// Director sign-up form: tolerant headers, PII columns never read, latest submission wins
const PII = ['Pat Appointer', 'Coord One 555-0100 coord@example.com', '555-0199', 'dir@example.com', 'https://docs.google.com/spreadsheets/d/tracker', 'I acknowledge']
const form = [
  'Timestamp,"Full Name (First Last; as it should appear)","School, Year (ex: Dublin, 12)",What is the full name of the person who appointed you?,"What region are you the director of (city, county or state)?",Have you appointed any Coordinators?,"Coordinator names and contacts",Photo (for website),Phone,Email,Tracker spreadsheet link,Onboarding acknowledgement',
  `10/1/2026 9:00:00,Ana Ruiz,"Dublin, 12",${PII[0]},Bay Area,Yes,"${PII[1]}",https://drive.google.com/open?id=old,${PII[2]},${PII[3]},${PII[4]},${PII[5]}`,
  `10/2/2026 9:00:00,Ana  Ruiz,"Dublin High, 12",${PII[0]},East Bay,Yes,"${PII[1]}",https://drive.google.com/open?id=new,${PII[2]},${PII[3]},${PII[4]},${PII[5]}`,
  `10/2/2026 10:00:00,,"Dublin, 9",${PII[0]},X,No,,,${PII[2]},${PII[3]},,`,
].join('\n')
const dirs = sheetToPeople(form, 'director')
assert.equal(dirs.skipped, 1)
assert.equal(dirs.people.length, 1)
const [d] = dirs.people
assert.equal(d.name, 'Ana Ruiz')
assert.equal(d.sheet_key, 'ana-ruiz-director')
assert.equal(d.title, 'Director of Outreach')
assert.equal(d.school, 'Dublin High')
assert.equal(d.region, 'East Bay')
assert.equal(d.photo, 'https://drive.google.com/open?id=new')
assert.equal(d.bio, null)
assert.deepEqual(d.focus, [])
const coords = sheetToPeople(form, 'coordinator').people
assert.equal(coords[0].role, 'coordinator')
assert.equal(coords[0].photo, null) // coordinators never get photos
for (const p of [...dirs.people, ...coords]) {
  const out = JSON.stringify(p)
  for (const s of PII) assert.ok(!out.includes(s), `PII leaked: ${s}`)
  assert.ok(!out.includes(', 12'), 'grade leaked')
}

// Simple sheet as the coordinators sheet: blank role = coordinator
assert.equal(sheetToPeople('name\nCy Diaz', 'coordinator').people[0].role, 'coordinator')
assert.equal(sheetToPeople('name,role\nCy Diaz,executive', 'coordinator').people[0].role, 'executive')
// Region: one canonical form
for (const r of ['NorCal', 'Norcal', ' norcal ', 'NORCAL']) assert.equal(normalizeRegion(r), 'NorCal')
assert.equal(normalizeRegion('bay  area'), 'Bay Area')
assert.equal(normalizeRegion('east bay'), 'East Bay')
assert.equal(normalizeRegion('  '), undefined)
console.log('people ok')
