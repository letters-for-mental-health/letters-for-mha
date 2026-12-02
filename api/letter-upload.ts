import { adminClient, sniffImage } from './_lib/clubs.js'

// Must match UPLOAD, RECIPIENTS and LIMITS in src/lib/letters.ts and the
// nlmha-letter-uploads bucket (DFM repo migration 20261020000000_ilmha_uploads_safeguarding.sql).
// PRIVACY: never log names, club names or file contents.
const MAX_BYTES = 4 * 1024 * 1024
const BUCKET = 'nlmha-letter-uploads'
const RECIPIENTS = ['society', 'school_board', 'legislators', 'community', 'other']
// Satisfies the 50-5000 char content check; the reviewer transcribes the file.
const PLACEHOLDER = 'Uploaded letter. The original is in storage at file_path; transcribe it during review.'

const bad = (status: number, error: string) => Response.json({ error }, { status })

function header(req: Request, name: string): string | null {
  try {
    return decodeURIComponent(req.headers.get(name) ?? '').trim()
  } catch {
    return null
  }
}

function sniff(b: Uint8Array) {
  if (String.fromCharCode(...b.subarray(0, 5)) === '%PDF-') return { ext: 'pdf', type: 'application/pdf' }
  return sniffImage(b)
}

/** POST raw photo/PDF bytes with headers x-author (optional), x-club, x-recipient, all encodeURIComponent'ed. */
export async function POST(req: Request) {
  const author = header(req, 'x-author')
  const club = header(req, 'x-club')
  const recipient = header(req, 'x-recipient')
  if (author == null || club == null || recipient == null) return bad(400, 'Something was wrong with the form. Please try again.')
  if (author.length > 100) return bad(400, 'Your name can be at most 100 characters.')
  if (!club || club.length > 100) return bad(400, 'Please add your club or school (up to 100 characters).')
  if (!RECIPIENTS.includes(recipient)) return bad(400, 'Please pick who the letter is for.')
  if (Number(req.headers.get('content-length') ?? 0) > MAX_BYTES) return bad(413, 'File must be 4 MB or smaller')

  const bytes = new Uint8Array(await req.arrayBuffer())
  if (bytes.length === 0) return bad(400, 'No file received. Please choose a photo or PDF.')
  if (bytes.length > MAX_BYTES) return bad(413, 'File must be 4 MB or smaller')
  const kind = sniff(bytes)
  if (!kind) return bad(415, 'Use a JPEG, PNG or WebP photo, or a PDF')

  const db = adminClient()
  const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${kind.ext}`
  const up = await db.storage.from(BUCKET).upload(path, bytes, { contentType: kind.type })
  if (up.error) {
    console.error('letter-upload: storage failed', up.error.message)
    return bad(500, 'Upload failed, try again')
  }

  // Service role bypasses RLS; the safeguard trigger still sets status and the rate-limit trigger still applies.
  const { error } = await db.from('nlmha_letters').insert({
    author_name: author || 'Anonymous',
    club_name: club,
    recipient,
    content: PLACEHOLDER,
    file_path: path,
  })
  if (error) {
    await db.storage.from(BUCKET).remove([path])
    if (error.message.includes('rate_limit')) return bad(429, 'Too many letters right now, try again in an hour')
    console.error('letter-upload: insert failed', error.code)
    return bad(500, 'Upload failed, try again')
  }
  return Response.json({ ok: true })
}
