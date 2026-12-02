import { safeEqual } from '../_lib/review.js'
import { adminClient, syncClubs } from '../_lib/clubs.js'

// Run on request (no schedule since Nov 30, 2026). Needs Authorization: Bearer $CRON_SECRET.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || !safeEqual(req.headers.get('authorization') ?? '', `Bearer ${secret}`)) {
    return new Response('Unauthorized', { status: 401 })
  }
  const csvUrl = process.env.CLUBS_SHEET_CSV_URL
  if (!csvUrl) return Response.json({ error: 'CLUBS_SHEET_CSV_URL not set' }, { status: 500 })
  try {
    return Response.json(await syncClubs(csvUrl, adminClient()))
  } catch (e) {
    console.error('sync-clubs failed', e)
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 })
  }
}
