import { safeEqual } from '../_lib/review.js'
import { adminClient, peopleSheetsFromEnv, syncPeople } from '../_lib/clubs.js'

// Run on request (no schedule since Nov 30, 2026). Needs Authorization: Bearer $CRON_SECRET.
// Syncs PEOPLE_SHEET_CSV_URL and, when set, COORDINATORS_SHEET_CSV_URL.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret || !safeEqual(req.headers.get('authorization') ?? '', `Bearer ${secret}`)) {
    return new Response('Unauthorized', { status: 401 })
  }
  try {
    return Response.json(await syncPeople(peopleSheetsFromEnv(), adminClient()))
  } catch (e) {
    console.error('sync-people failed', e)
    return Response.json({ error: e instanceof Error ? e.message : String(e) }, { status: 500 })
  }
}
