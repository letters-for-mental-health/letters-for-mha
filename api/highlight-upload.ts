import { adminClient, sniffImage } from './_lib/clubs.js'

// Vercel rejects request bodies over 4.5 MB before they reach us; the upload page
// downsizes photos client-side, so this cap is the contract, not the bottleneck.
const MAX_BYTES = 5 * 1024 * 1024
const BUCKET = 'nlmha-club-photos'

const bad = (status: number, error: string) => Response.json({ error }, { status })
const tokenOk = (t: string | null): t is string => !!t && /^[A-Za-z0-9_-]{20,64}$/.test(t)

/** GET ?token=… → which club the link is for, so the page can greet them. */
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get('token')
  if (!tokenOk(token)) return bad(404, 'Link not found')
  const { data, error } = await adminClient()
    .from('nlmha_highlights')
    .select('week_of, token_expires_at, photo_path, nlmha_clubs(name, school)')
    .eq('upload_token', token)
    .maybeSingle()
  if (error) return bad(500, 'Lookup failed')
  if (!data) return bad(404, 'Link not found')
  if (Date.parse(data.token_expires_at) <= Date.now()) return bad(410, 'Link expired or already used')
  const club = data.nlmha_clubs as unknown as { name: string; school: string } | null
  return Response.json({ week_of: data.week_of, club: club?.name, school: club?.school })
}

/** POST raw image bytes, header x-upload-token. One upload per token. */
export async function POST(req: Request) {
  const token = req.headers.get('x-upload-token')
  if (!tokenOk(token)) return bad(401, 'Missing or malformed token')
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BYTES) return bad(413, 'Photo must be 5 MB or smaller')

  const bytes = new Uint8Array(await req.arrayBuffer())
  if (bytes.length === 0) return bad(400, 'No file received')
  if (bytes.length > MAX_BYTES) return bad(413, 'Photo must be 5 MB or smaller')
  const kind = sniffImage(bytes)
  if (!kind) return bad(415, 'Use a JPEG, PNG or WebP photo')

  const db = adminClient()
  // Claim the token atomically: expiring it now means a second upload can't race this one.
  const nowIso = new Date().toISOString()
  const { data: row, error } = await db
    .from('nlmha_highlights')
    .update({ token_expires_at: nowIso })
    .eq('upload_token', token)
    .gt('token_expires_at', nowIso)
    .select('id, club_id, week_of')
    .maybeSingle()
  if (error) return bad(500, 'Lookup failed')
  if (!row) return bad(410, 'Link expired or already used')

  const path = `${row.week_of}/${row.club_id}.${kind.ext}`
  const up = await db.storage.from(BUCKET).upload(path, bytes, { contentType: kind.type, upsert: true })
  const saved = up.error ? up : await db.from('nlmha_highlights').update({ photo_path: path }).eq('id', row.id)
  if (saved.error) {
    // Give the link back a short window so they can retry.
    await db.from('nlmha_highlights')
      .update({ token_expires_at: new Date(Date.now() + 3_600_000).toISOString() })
      .eq('id', row.id)
    console.error('highlight-upload failed', saved.error)
    return bad(500, 'Upload failed, try again')
  }
  return Response.json({ ok: true, photo_path: path })
}
