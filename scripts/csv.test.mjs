// node scripts/csv.test.mjs
import assert from 'node:assert/strict'
import { parseCsv, rowsToClubs, slug } from '../api/_lib/clubs.ts'

assert.deepEqual(parseCsv('a,b\r\n"x, y","say ""hi"""\n'), [['a', 'b'], ['x, y', 'say "hi"']])
assert.deepEqual(parseCsv('a\n"line1\nline2"\n\n'), [['a'], ['line1\nline2']])
assert.deepEqual(parseCsv('﻿a,b\n1,'), [['a', 'b'], ['1', '']])

const csv = [
  ' Club Name ,SCHOOL,City,state,Members,Lat,Lng,Active',
  'Letters Club,"Lincoln High, East",Austin,tx,"1,204",30.27,-97.74,yes',
  'Hope Club,Roosevelt HS,Fresno,CA,12,,,no',
  ',Missing Name HS,X,NY,3,,,',
  'Letters Club,"Lincoln High, East",Austin,TX,20,999,-97.74,', // dup key, bad lat: last wins
].join('\n')
const { clubs, skipped } = rowsToClubs(parseCsv(csv))
assert.equal(skipped, 1)
assert.equal(clubs.length, 2)
const [a, b] = clubs
assert.equal(a.sheet_key, 'lincoln-high-east-letters-club')
assert.equal(a.state, 'TX')
assert.equal(a.member_count, 20)
assert.equal(a.lat, null) // out-of-range lat drops both coords
assert.equal(a.active, true) // blank = active
assert.equal(b.active, false)
assert.equal(b.member_count, 12)
assert.equal(slug('Café  Club!'), 'cafe-club')
console.log('csv ok')
