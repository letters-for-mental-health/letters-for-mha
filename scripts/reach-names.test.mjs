// node scripts/reach-names.test.mjs
// Every place in public/reach.json must land on the About page maps: a shape or a dot.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { matchCountry, matchState, COUNTRY_ALIASES, COUNTRY_MARKERS, countConfirmedCountries } from '../src/features/reach/names.ts'

const json = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), 'utf8'))
const reach = json('../public/reach.json')
const world = json('../node_modules/world-atlas/countries-110m.json')
const us = json('../node_modules/us-atlas/states-albers-10m.json')
const countries = new Set(world.objects.countries.geometries.map((g) => g.properties.name))
const states = new Set(us.objects.states.geometries.map((g) => g.properties.name))

for (const k of ['states_confirmed', 'states_talking', 'countries_confirmed', 'countries_talking']) {
  assert.ok(Array.isArray(reach[k]), `${k} is a list`)
}
assert.match(reach.updated, /^\d{4}-\d{2}-\d{2}$/)

// US territories the Albers atlas can't draw: they appear in the name list under the map (and in the States count) only.
const LIST_ONLY = new Set(['US Virgin Islands', 'Puerto Rico', 'Guam', 'American Samoa', 'Northern Mariana Islands'])
for (const s of [...reach.states_confirmed, ...reach.states_talking]) {
  assert.ok(LIST_ONLY.has(s.trim()) || states.has(matchState(s)), `state "${s}" has no us-atlas shape: add it to STATE_ALIASES`)
}
for (const c of [...reach.countries_confirmed, ...reach.countries_talking]) {
  assert.ok(matchCountry(c, countries), `country "${c}" has no world-atlas shape or marker: add it to COUNTRY_ALIASES or COUNTRY_MARKERS`)
}

// Alias and marker tables themselves stay valid.
for (const [from, to] of Object.entries(COUNTRY_ALIASES)) assert.ok(countries.has(to), `alias "${from}" points at "${to}", which isn't in world-atlas`)
assert.deepEqual(matchCountry('Hong Kong', countries), { marker: COUNTRY_MARKERS['Hong Kong'] })
assert.deepEqual(matchCountry('UK', countries), { shape: 'United Kingdom' })
assert.deepEqual(matchCountry(' Kenya ', countries), { shape: 'Kenya' })
assert.equal(matchCountry('Atlantis', countries), null)
assert.equal(matchState('Washington DC'), 'District of Columbia')
// Countries stat: the US counts once when any US state is confirmed.
assert.equal(countConfirmedCountries(['Malaysia'], ['Texas']), 2)
assert.equal(countConfirmedCountries(['Malaysia'], []), 1)
assert.equal(countConfirmedCountries(['Malaysia', 'USA'], ['Texas']), 2)
assert.equal(countConfirmedCountries(['United States'], []), 1)
assert.equal(countConfirmedCountries([], []), 0)
console.log(`reach names ok (${reach.states_confirmed.length + reach.states_talking.length} states, ${reach.countries_confirmed.length + reach.countries_talking.length} countries)`)
