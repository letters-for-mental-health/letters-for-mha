// node scripts/campaigns.test.mjs
// public/campaigns.json parsing: bad input never crashes or invents numbers, and only https links survive.
import assert from 'node:assert/strict'
import { parseCampaigns, liveCampaigns, groupSupporters, safeUrl, todayISO } from '../src/lib/campaigns.ts'

const base = { number: 1, title: 'Counselors', launched: '2026-10-01' }

// Malformed or empty files give [].
for (const bad of [null, undefined, 'oops', 42, [], {}, { campaigns: 'x' }, { campaigns: null }]) {
  assert.deepEqual(parseCampaigns(bad), [], `bad file ${JSON.stringify(bad)}`)
}
assert.throws(() => JSON.parse('{"campaigns": ['), 'malformed JSON throws before parsing; the hook catches it')

// Missing required fields drop the entry; missing optional fields get honest empties, never fallback numbers.
assert.deepEqual(parseCampaigns({ campaigns: [{ title: 'x', launched: '2026-10-01' }, { number: 2, launched: '2026-10-01' }, { number: 3, title: 'x' }, { number: 0, title: 'x', launched: '2026-10-01' }, { number: 1.5, title: 'x', launched: '2026-10-01' }, 'str', null] }), [])
const [c] = parseCampaigns({ campaigns: [base] })
assert.equal(c.letters_written, null)
assert.equal(c.supporter_count, null)
assert.equal(c.purpose, '')
assert.equal(c.cta_url, '')
assert.deepEqual(c.supporters, [])
assert.equal(parseCampaigns({ campaigns: [{ ...base, letters_written: -3, supporter_count: '12' }] })[0].letters_written, null)
assert.equal(parseCampaigns({ campaigns: [{ ...base, supporter_count: '12' }] })[0].supporter_count, null)
assert.equal(parseCampaigns({ campaigns: [{ ...base, letters_written: 0 }] })[0].letters_written, 0)

// Only https cta_url survives.
for (const u of ['javascript:alert(1)', ' JavaScript:alert(1)', 'data:text/html,hi', 'http://x.org', '/write', '//evil.com', 'https://', 42]) {
  assert.equal(safeUrl(u), '', `rejects ${u}`)
}
assert.equal(safeUrl('https://forms.gle/abc'), 'https://forms.gle/abc')
assert.equal(parseCampaigns({ campaigns: [{ ...base, cta_url: 'javascript:alert(1)' }] })[0].cta_url, '')

// HTML in names stays a plain string (React renders it as text); unknown types become "other"; nameless supporters drop.
const html = '<img src=x onerror=alert(1)>'
const [s] = parseCampaigns({ campaigns: [{ ...base, supporters: [{ name: html, type: 'Club', detail: '<b>hi</b>' }, { name: 'A', type: 'wizard' }, { type: 'club' }, 'x'] }] })
assert.equal(s.supporters[0].name, html)
assert.equal(s.supporters[0].detail, '<b>hi</b>')
assert.equal(s.supporters[0].type, 'club')
assert.equal(s.supporters[1].type, 'other')
assert.equal(s.supporters[1].detail, '')
assert.equal(s.supporters.length, 2)
assert.deepEqual(groupSupporters(s.supporters).map((g) => g.label), ['Clubs', 'Other'])
assert.deepEqual(groupSupporters([]), [])

// Newest live: future launches hidden; newest launch date first, then higher number; duplicate numbers keep the first.
const list = parseCampaigns({
  campaigns: [
    { ...base, number: 1, launched: '2026-09-01' },
    { ...base, number: 2, launched: '2026-10-20' },
    { ...base, number: 3, launched: '2026-10-20' },
    { ...base, number: 4, launched: '2026-12-01' },
    { ...base, number: 2, title: 'dupe', launched: '2026-01-01' },
  ],
})
assert.deepEqual(list.map((x) => x.number), [4, 3, 2, 1])
assert.equal(list.find((x) => x.number === 2).title, 'Counselors')
assert.deepEqual(liveCampaigns(list, '2026-10-26').map((x) => x.number), [3, 2, 1])
assert.equal(liveCampaigns(list, '2026-08-01').length, 0)

console.log('campaigns ok')

// Same instant, same answer for every visitor: Pacific date, independent of the machine's timezone
assert.equal(todayISO(new Date('2026-10-27T07:30:00Z')), '2026-10-27') // 00:30 PDT
assert.equal(todayISO(new Date('2026-10-27T06:59:00Z')), '2026-10-26') // 23:59 PDT
console.log('campaigns timezone ok')
