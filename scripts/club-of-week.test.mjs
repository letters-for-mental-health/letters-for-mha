// node scripts/club-of-week.test.mjs
// The hard-coded club of the week: 52 clubs, one per Pacific week from FIRST_WEEK, repeating.
import assert from 'node:assert/strict'
import { CLUB_ROTATION, FIRST_WEEK, clubOfTheWeek, weekStart } from '../src/content/clubOfTheWeek.ts'

assert.equal(CLUB_ROTATION.length, 52)
assert.equal(new Set(CLUB_ROTATION.map((c) => c.name)).size, 52, 'no club twice in the year')
for (const c of CLUB_ROTATION) assert.ok(c.name && c.city && c.state, `${c.name} needs a name, city and state`)
assert.equal(new Date(`${FIRST_WEEK}T12:00:00Z`).getUTCDay(), 1, 'FIRST_WEEK is a Monday')

// Weeks start Monday in Pacific time (PST is UTC-8 in December).
assert.equal(weekStart(new Date('2026-11-30T20:00:00Z')), '2026-11-30')
assert.equal(weekStart(new Date('2026-12-07T07:59:00Z')), '2026-11-30') // Sun Dec 6, 11:59pm PST
assert.equal(weekStart(new Date('2026-12-07T08:01:00Z')), '2026-12-07') // Mon Dec 7, 12:01am PST

assert.equal(clubOfTheWeek(new Date('2026-11-30T20:00:00Z')).name, CLUB_ROTATION[0].name)
assert.equal(clubOfTheWeek(new Date('2026-12-07T20:00:00Z')).name, CLUB_ROTATION[1].name)
assert.equal(clubOfTheWeek(new Date('2027-11-29T20:00:00Z')).name, CLUB_ROTATION[0].name) // 52 weeks later it repeats
assert.equal(clubOfTheWeek(new Date('2026-11-25T20:00:00Z')).name, CLUB_ROTATION[51].name) // before the start it wraps back
assert.equal(clubOfTheWeek(new Date('2026-12-02T20:00:00Z')).week_of, '2026-11-30')
console.log('club of the week ok (52 clubs)')
