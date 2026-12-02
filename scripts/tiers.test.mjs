// node scripts/tiers.test.mjs
import assert from 'node:assert/strict'
import { cleanRegion, normalizeRegion, placeLabel, tierOf, TIER_ORDER } from '../src/features/team/region.ts'

const tier = (raw) => tierOf(normalizeRegion(raw))

for (const r of ['SoCal', 'NorCal', 'Norcal', 'East Coast', 'Bay Area']) assert.equal(tier(r), 'region', r)
for (const r of ['Utah', 'North Carolina', 'Minnesota', 'New York', 'New Jersey', 'NJ', 'ca']) assert.equal(tier(r), 'state', r)
for (const r of ['San Ramon', 'Pleasanton', 'Dublin', 'Director of East Dublin']) assert.equal(tier(r), 'city', r)
for (const r of ['Canada', 'Kenya', 'kenya']) assert.equal(tier(r), 'country', r)
// Victoria is an Australian state (Georgia Cutajar), never a city, and shows with its country.
for (const r of ['Victoria', 'victoria', 'Victoria, Australia', 'Victoria (Australia)', 'Director of Victoria']) assert.equal(tier(r), 'state', r)
for (const r of ['victoria', 'Victoria, Australia', 'Victoria (Australia)']) assert.equal(placeLabel(normalizeRegion(r)), 'Victoria, Australia', r)
assert.equal(tier('Victoria, Canada'), 'city')
assert.equal(placeLabel('Utah'), 'Utah')
assert.equal(placeLabel('Director of East Dublin'), 'East Dublin')
assert.equal(tierOf(''), undefined)
assert.equal(cleanRegion(normalizeRegion('Director of East Dublin')), 'East Dublin')
assert.deepEqual(TIER_ORDER, ['city', 'region', 'state', 'country'])
console.log('tiers ok')
