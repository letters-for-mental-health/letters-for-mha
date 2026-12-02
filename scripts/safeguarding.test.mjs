// node scripts/safeguarding.test.mjs
// Checks riskTerms() and that the DB trigger uses the same phrase list.
// The SQL is a vendored copy in scripts/fixtures/; canonical file is in the DFM repo. Override with MIGRATION=...
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { RISK_PHRASES, riskTerms } from '../src/lib/safeguarding.ts'

assert.deepEqual(riskTerms('Our school has no counselor and the wait list is long.'), [])
assert.deepEqual(riskTerms('Sometimes I want to die.'), ['want to die'])
assert.deepEqual(riskTerms("I DON'T want to be alive anymore"), ['dont want to be alive'])
assert.deepEqual(riskTerms('I don’t want to live like this'), ['dont want to live'])
assert.deepEqual(riskTerms('I started self-harming last year'), ['self harm*'])
assert.deepEqual(riskTerms('I felt suicidal and thought about an overdose'), ['suicid*', 'overdos*'])
assert.deepEqual(riskTerms('He keeps abusing me and I am not safe at home.'), ['not safe at home', 'abusing me'])
assert.deepEqual(riskTerms('the shortcut myself'), []) // whole words only
assert.deepEqual(riskTerms('We should end my lifeguard shift early'), [])
// Advocacy text flags on purpose: a human reviews every flag (lmha-ops site/docs/safeguarding.md).
assert.deepEqual(riskTerms('Teen suicide rates rose in our state.'), ['suicid*'])

// Phrase format the SQL relies on: lowercase letters and spaces, optional trailing *.
for (const p of RISK_PHRASES) assert.match(p, /^[a-z]+( [a-z]+)*\*?$/, p)

const path = process.env.MIGRATION ??
  new URL("./fixtures/ilmha_uploads_safeguarding.sql", import.meta.url).pathname
if (!existsSync(path)) {
  console.log(`safeguarding SQL not found at ${path}; skipping the SQL phrase check (riskTerms checks passed). Set MIGRATION=/path/to/file.sql to run it.`)
  process.exit(0)
}
const sql = readFileSync(path, 'utf8')
const block = sql.match(/phrases text\[\] := array\[([\s\S]*?)\];/)
assert.ok(block, 'phrase array not found in migration')
const inSql = [...block[1].matchAll(/'([^']*)'/g)].map((m) => m[1])
assert.deepEqual(inSql, RISK_PHRASES, 'SQL phrase list must equal RISK_PHRASES (same order)')
console.log('safeguarding ok (checked', path + ')')
