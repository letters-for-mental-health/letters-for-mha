import { adminClient } from './_lib/clubs.js'
import { COOKIE, SESSION_MS, ipHash, lockSeconds, readCookie, safeEqual, signSession, verifySession } from './_lib/review.js'

// Private letter-review queue for the safeguarding promise (every letter read within 24 hours).
// Gate: REVIEW_PASSCODE (server only) -> signed HttpOnly cookie (REVIEW_COOKIE_SECRET).
// Tables: migration 20261107000000_nlmha_letter_review.sql in the DFM repo.
// PRIVACY: never log letter text, names, club names or notes. Flag alerts carry no letter text.
const BUCKET = 'nlmha-letter-uploads'
const SHOWN = 50
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  Response.json(body, { status, headers: { 'cache-control': 'no-store', 'x-robots-tag': 'noindex, nofollow', ...headers } })

const secrets = () => {
  const passcode = process.env.REVIEW_PASSCODE
  const cookieSecret = process.env.REVIEW_COOKIE_SECRET
  return passcode && cookieSecret ? { passcode, cookieSecret } : null
}

const authed = (req: Request, cookieSecret: string) => verifySession(cookieSecret, readCookie(req.headers.get('cookie'), COOKIE))

const sessionCookie = (value: string, maxAge: number) =>
  `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`

/** GET -> { counts, letters } for the oldest unreviewed letters. ?since=<ISO start of the viewer's day>. */
export async function GET(req: Request) {
  const s = secrets()
  if (!s) return json(503, { error: 'Not configured' })
  if (!authed(req, s.cookieSecret)) return json(401, { error: 'Locked' })

  if (new URL(req.url).searchParams.get('view') === 'picks') return picksView()

  const since = Date.parse(new URL(req.url).searchParams.get('since') ?? '')
  const sinceIso = new Date(Number.isNaN(since) || since < Date.now() - 48 * 3_600_000 ? Date.now() - 24 * 3_600_000 : since).toISOString()

  const db = adminClient()
  // ponytail: whole unreviewed set is read and filtered in memory (tens of letters); page it if the queue ever reaches thousands.
  const [letters, reviews, clubs, today, total] = await Promise.all([
    db.from('nlmha_letters').select('id,created_at,club_name,recipient,status,risk_flag,risk_terms,file_path,content')
      .is('reviewed_at', null).order('created_at', { ascending: true }).limit(500),
    db.from('nlmha_letter_reviews').select('letter_id,decision'),
    db.from('nlmha_clubs').select('name,school,state'),
    db.from('nlmha_letters').select('id', { count: 'exact', head: true }).gte('reviewed_at', sinceIso),
    // Exact lifetime count, including typed and uploaded submissions; no private rows returned.
    db.from('nlmha_letters').select('id', { count: 'exact', head: true }),
  ])
  if (letters.error || reviews.error || today.error || total.error) {
    console.error('review: query failed')
    return json(500, { error: 'Query failed' })
  }

  const decided = new Set(reviews.data.map((r) => r.letter_id))
  const pending = letters.data.filter((l) => !decided.has(l.id))
  const shown = pending.slice(0, SHOWN)

  // Best-effort state from the club list (free-text club name; no country column exists).
  const stateOf = new Map<string, string>()
  for (const c of clubs.data ?? []) {
    if (c.state) { stateOf.set(String(c.name).trim().toLowerCase(), c.state); stateOf.set(String(c.school ?? '').trim().toLowerCase(), c.state) }
  }

  const paths = shown.map((l) => l.file_path).filter((p): p is string => !!p)
  const signed = paths.length ? await db.storage.from(BUCKET).createSignedUrls(paths, 600) : { data: [] }
  const urlOf = new Map((signed.data ?? []).map((u) => [u.path, u.signedUrl]))

  return json(200, {
    counts: {
      totalSubmitted: total.count ?? 0,
      unreviewed: pending.length,
      reviewedToday: today.count ?? 0,
      flagged: reviews.data.filter((r) => r.decision === 'flagged').length,
    },
    letters: shown.map((l) => ({
      id: l.id,
      createdAt: l.created_at,
      club: l.club_name,
      state: stateOf.get(String(l.club_name).trim().toLowerCase()) ?? null,
      recipient: l.recipient,
      autoFlagged: !!l.risk_flag,
      riskTerms: l.risk_terms ?? [],
      // Uploads hold a placeholder until someone transcribes them: show the file instead.
      content: l.status === 'needs_transcription' ? null : l.content,
      fileUrl: l.file_path ? urlOf.get(l.file_path) ?? null : null,
      fileIsPdf: !!l.file_path?.toLowerCase().endsWith('.pdf'),
    })),
  })
}

/** Cleared typed letters with a "picked for Esme" flag, newest first. Server-only: never cached, never logged. */
async function picksView() {
  const db = adminClient()
  const [letters, picks, clubs] = await Promise.all([
    db.from('nlmha_letters').select('id,created_at,club_name,recipient,content')
      .not('reviewed_at', 'is', null).eq('risk_flag', false).is('file_path', null)
      .order('created_at', { ascending: false }).limit(1000),
    db.from('nlmha_letter_picks').select('letter_id').eq('picked_for', 'esme'),
    db.from('nlmha_clubs').select('name,school,state'),
  ])
  if (letters.error || picks.error) {
    console.error('review: picks query failed')
    return json(500, { error: 'Query failed' })
  }
  const picked = new Set((picks.data ?? []).map((p) => p.letter_id))
  const stateOf = new Map<string, string>()
  for (const c of clubs.data ?? []) {
    if (c.state) { stateOf.set(String(c.name).trim().toLowerCase(), c.state); stateOf.set(String(c.school ?? '').trim().toLowerCase(), c.state) }
  }
  return json(200, {
    counts: { cleared: letters.data.length, picked: picked.size },
    letters: letters.data.map((l) => ({
      id: l.id,
      createdAt: l.created_at,
      club: l.club_name,
      state: stateOf.get(String(l.club_name).trim().toLowerCase()) ?? null,
      recipient: l.recipient,
      content: l.content,
      picked: picked.has(l.id),
    })),
  })
}

/** POST JSON: { action: 'login', passcode } | { action: 'logout' } | { action: 'ok' | 'flag', id, note? } | { action: 'pick' | 'unpick', id }. */
export async function POST(req: Request) {
  const s = secrets()
  if (!s) return json(503, { error: 'Not configured' })
  // CSRF: SameSite=Strict already blocks cross-site cookies; also require a JSON body and a same-origin Origin.
  const origin = req.headers.get('origin')
  if (!req.headers.get('content-type')?.startsWith('application/json') || (origin && new URL(origin).host !== new URL(req.url).host)) {
    return json(400, { error: 'Bad request' })
  }
  let body: { action?: string; passcode?: unknown; id?: unknown; note?: unknown }
  try { body = await req.json() } catch { return json(400, { error: 'Bad request' }) }

  if (body.action === 'logout') return json(200, { ok: true }, { 'set-cookie': sessionCookie('', 0) })

  if (body.action === 'login') {
    const db = adminClient()
    const ip = (req.headers.get('x-vercel-forwarded-for') ?? req.headers.get('x-forwarded-for') ?? 'unknown').split(',')[0].trim()
    const key = ipHash(s.cookieSecret, ip)
    const row = (await db.from('nlmha_review_attempts').select('fails,locked_until').eq('ip_hash', key).maybeSingle()).data
    const wait = row?.locked_until ? Math.ceil((Date.parse(row.locked_until) - Date.now()) / 1000) : 0
    if (wait > 0) return json(429, { error: 'Too many tries', retryAfter: wait }, { 'retry-after': String(wait) })

    if (typeof body.passcode === 'string' && body.passcode.length <= 200 && safeEqual(body.passcode, s.passcode)) {
      if (row) await db.from('nlmha_review_attempts').delete().eq('ip_hash', key)
      return json(200, { ok: true }, { 'set-cookie': sessionCookie(signSession(s.cookieSecret), SESSION_MS / 1000) })
    }
    const fails = (row?.fails ?? 0) + 1
    const lock = lockSeconds(fails)
    await db.from('nlmha_review_attempts').upsert({
      ip_hash: key, fails, updated_at: new Date().toISOString(),
      locked_until: lock ? new Date(Date.now() + lock * 1000).toISOString() : null,
    })
    return json(401, { error: 'Wrong passcode', ...(lock ? { retryAfter: lock } : {}) })
  }

  if (!authed(req, s.cookieSecret)) return json(401, { error: 'Locked' })
  if ((body.action === 'pick' || body.action === 'unpick') && typeof body.id === 'string' && UUID.test(body.id)) {
    const db = adminClient()
    // Only cleared, unflagged typed letters can be picked.
    if (body.action === 'pick') {
      const ok = await db.from('nlmha_letters').select('id').eq('id', body.id).not('reviewed_at', 'is', null).eq('risk_flag', false).is('file_path', null).maybeSingle()
      if (!ok.data) return json(404, { error: 'Letter is not cleared' })
      const ins = await db.from('nlmha_letter_picks').upsert({ letter_id: body.id, picked_for: 'esme' })
      if (ins.error) { console.error('review: pick failed', ins.error.code); return json(500, { error: 'Could not save' }) }
    } else {
      const del = await db.from('nlmha_letter_picks').delete().eq('letter_id', body.id)
      if (del.error) { console.error('review: unpick failed', del.error.code); return json(500, { error: 'Could not save' }) }
    }
    return json(200, { ok: true })
  }
  if ((body.action !== 'ok' && body.action !== 'flag' && body.action !== 'esme') || typeof body.id !== 'string' || !UUID.test(body.id)) {
    return json(400, { error: 'Bad request' })
  }
  const note = typeof body.note === 'string' ? body.note.trim().slice(0, 300) : ''
  const flagged = body.action === 'flag'

  const db = adminClient()
  // The primary key makes a second decision on the same letter fail (409).
  const ins = await db.from('nlmha_letter_reviews').insert({ letter_id: body.id, decision: flagged ? 'flagged' : 'ok', note: note || null })
  if (ins.error) {
    // An 'esme' on a letter already marked OK skips the 409 and still picks it below.
    if (ins.error.code === '23505') {
      if (body.action !== 'esme') return json(409, { error: 'Already reviewed' })
    } else {
      if (ins.error.code === '23503') return json(404, { error: 'Letter not found' })
      console.error('review: insert failed', ins.error.code)
      return json(500, { error: 'Could not save' })
    }
  }

  if (flagged) {
    // Stays unreviewed in the Supabase review queue for Nik; the review row is the alert the LMHA hub shows.
    // The site has no email sender (no RESEND_API_KEY), so nothing is emailed from here.
    await db.from('nlmha_letters').update({ risk_flag: true }).eq('id', body.id)
    await db.from('nlmha_letters').update({ status: 'flagged' }).eq('id', body.id).eq('status', 'new')
  } else {
    await db.from('nlmha_letters').update({ reviewed_at: new Date().toISOString() }).eq('id', body.id).is('reviewed_at', null)
    // Docs: a flag that turns out fine goes back to 'new'.
    await db.from('nlmha_letters').update({ status: 'new' }).eq('id', body.id).eq('status', 'flagged')
  }
  if (body.action === 'esme') {
    const ok = await db.from('nlmha_letters').select('id').eq('id', body.id).not('reviewed_at', 'is', null).eq('risk_flag', false).is('file_path', null).maybeSingle()
    if (!ok.data) return json(404, { error: 'Letter is not cleared' })
    const pick = await db.from('nlmha_letter_picks').upsert({ letter_id: body.id, picked_for: 'esme' })
    if (pick.error) { console.error('review: esme pick failed', pick.error.code); return json(500, { error: 'Could not save' }) }
  }
  return json(200, { ok: true, decision: flagged ? 'flagged' : 'ok' })
}
