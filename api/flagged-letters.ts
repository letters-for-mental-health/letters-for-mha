import { createHash, timingSafeEqual } from 'node:crypto'
import { adminClient } from './_lib/clubs.js'

// Polled by a job on Nik's Mac that texts him when letters need review
// (lmha-ops site/docs/safeguarding.md). Counts only: never names, club names, content,
// file paths or risk terms.
const MAX_AGE_MS = 31 * 24 * 3_600_000

const bad = (status: number, error: string) => Response.json({ error }, { status })
const digest = (s: string) => createHash('sha256').update(s).digest()

/** GET ?since=<ISO> with `authorization: Bearer <ALERT_SECRET>` -> { flagged, needs_transcription, latest }. */
export async function GET(req: Request) {
  const secret = process.env.ALERT_SECRET
  if (!secret) return bad(503, 'Not configured')
  // Hashing first makes the compare constant-time regardless of length.
  if (!timingSafeEqual(digest(req.headers.get('authorization') ?? ''), digest(`Bearer ${secret}`))) {
    return bad(401, 'Unauthorized')
  }

  const raw = new URL(req.url).searchParams.get('since') ?? ''
  const t = Date.parse(raw)
  if (!/^\d{4}-\d{2}-\d{2}T/.test(raw) || Number.isNaN(t)) return bad(400, 'since must be an ISO timestamp')
  if (t > Date.now() + 300_000 || t < Date.now() - MAX_AGE_MS) return bad(400, 'since must be within the last 31 days')
  const since = new Date(t).toISOString()

  const db = adminClient()
  const rows = () => db.from('nlmha_letters').select('id', { count: 'exact', head: true }).gt('created_at', since)
  const [flagged, transcribe, latest] = await Promise.all([
    rows().eq('risk_flag', true),
    rows().eq('status', 'needs_transcription'),
    db.from('nlmha_letters').select('created_at').gt('created_at', since)
      .or('risk_flag.eq.true,status.eq.needs_transcription')
      .order('created_at', { ascending: false }).limit(1).maybeSingle(),
  ])
  const failed = flagged.error ?? transcribe.error ?? latest.error
  if (failed) {
    console.error('flagged-letters: query failed', failed.code)
    return bad(500, 'Query failed')
  }
  return Response.json(
    { flagged: flagged.count ?? 0, needs_transcription: transcribe.count ?? 0, latest: latest.data?.created_at ?? null },
    { headers: { 'cache-control': 'no-store' } },
  )
}
