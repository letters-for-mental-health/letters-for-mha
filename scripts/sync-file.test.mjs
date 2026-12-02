// node scripts/sync-file.test.mjs
// The sync can read a CSV file (`file:<path>`), because the response sheets are private and have no public link.
import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fetchSheet, sheetToClubs } from '../api/_lib/clubs.ts'

const dir = mkdtempSync(join(tmpdir(), 'sync-file-'))
try {
  const path = join(dir, 'clubs.csv')
  writeFileSync(path, 'Timestamp,Organization name,Approximately how many members does your organization have?,Where is your organization based?\n11/6/2026 7:49:44,Test Club,30,Florida\n')
  const csv = await fetchSheet(`file:${path}`)
  assert.ok(csv.includes('Test Club'))
  const geocode = async () => { throw new Error('a bare state must not reach the geocoder') }
  const { clubs } = await sheetToClubs(csv, geocode)
  assert.equal(clubs.length, 1)
  assert.equal(clubs[0].state, 'FL')
  assert.equal(clubs[0].member_count, 30)
  await assert.rejects(fetchSheet(`file:${join(dir, 'missing.csv')}`), /ENOENT/)
} finally {
  rmSync(dir, { recursive: true, force: true })
}
console.log('sync from file ok')
