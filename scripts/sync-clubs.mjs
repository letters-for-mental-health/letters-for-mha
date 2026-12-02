// Manual club refresh. Nothing runs on a schedule (the cron was removed Nov 30, 2026).
//   npm run sync:clubs -- --file clubs.csv --dry-run   preview from a local CSV: prints the resolved clubs, writes nothing (no DB access at all)
//   npm run sync:clubs -- --file clubs.csv             write it (needs SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local)
// Without --file it reads the CSV link in CLUBS_SHEET_CSV_URL (.env.local or shell), which only works while the response sheet is link-shared.
// The CSV needs only the four columns the sync reads: Timestamp, Organization name, How many members, Where is your organization based?
// Needs Node 23.6+ (imports the shared .ts module via native type stripping).
import { adminClient, fetchSheet, nominatimGeocoder, sheetToClubs, syncClubs } from '../api/_lib/clubs.ts'

try { process.loadEnvFile('.env.local') } catch { /* fall back to the shell env */ }

const fi = process.argv.indexOf('--file')
const url = fi > -1 ? `file:${process.argv[fi + 1] ?? ''}` : process.env.CLUBS_SHEET_CSV_URL
if (!url || url === 'file:') { console.error('Pass --file <clubs.csv>, or set CLUBS_SHEET_CSV_URL (.env.local or shell)'); process.exit(1) }

if (process.argv.includes('--dry-run')) {
  const { clubs, skipped } = await sheetToClubs(await fetchSheet(url), nominatimGeocoder())
  console.table(clubs.map((c) => ({ name: c.name, members: c.member_count, city: c.city, state: c.state, country: c.country, lat: c.lat, lng: c.lng, source: c.source })))
  console.log({ clubs: clubs.length, skipped, unresolved: clubs.filter((c) => c.source === 'unresolved').length, distinctStates: new Set(clubs.map((c) => c.state).filter(Boolean)).size, dryRun: true })
} else {
  console.log(await syncClubs(url, adminClient()))
}
