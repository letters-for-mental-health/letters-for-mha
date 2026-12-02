// node scripts/review.test.mjs
import assert from 'node:assert/strict'
import { signSession, verifySession, readCookie, lockSeconds, safeEqual, SESSION_MS } from '../api/_lib/review.ts'

const t = signSession('s1', 1000)
assert.ok(verifySession('s1', t, 2000))
assert.ok(!verifySession('s2', t, 2000), 'wrong secret')
assert.ok(!verifySession('s1', t, 1000 + SESSION_MS + 1), 'expired')
assert.ok(!verifySession('s1', t.replace(/.$/, (c) => (c === 'a' ? 'b' : 'a')), 2000), 'tampered sig')
assert.ok(!verifySession('s1', `${1000 + SESSION_MS * 9}.${t.split('.')[1]}`, 2000), 'tampered expiry')
assert.ok(!verifySession('s1', '', 2000) && !verifySession('s1', null, 2000) && !verifySession('s1', 'x', 2000))
assert.equal(readCookie('a=1; lmha_review=abc.def; b=2', 'lmha_review'), 'abc.def')
assert.equal(readCookie(null, 'x'), null)
assert.deepEqual([0, 2, 3, 4, 5, 30].map(lockSeconds), [0, 0, 30, 60, 120, 3600])
assert.ok(safeEqual('abc', 'abc') && !safeEqual('abc', 'abcd'))
console.log('review.test ok')
